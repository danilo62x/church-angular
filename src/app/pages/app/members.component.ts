import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { ChurchService } from '../../core/services/church.service';
import { UiService } from '../../core/services/ui.service';
import { filterMembers } from '../../data/query';
import { MEMBER_STATUSES, MINISTRY_KEYS, type Member, type MemberStatus, type MinistryKey } from '../../data/types';
import { formatDate } from '../../lib/format';
import { usePageTitle } from '../../core/page-title';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { FilterBarComponent, SelectConfig } from '../../components/church/filter-bar.component';
import { MemberTableComponent } from '../../components/church/member-table.component';
import { StatusPillComponent } from '../../components/church/status-pill.component';
import { MinistryBadgeComponent } from '../../components/church/ministry-badge.component';
import { DrawerComponent } from '../../components/ui/drawer.component';
import { ModalComponent } from '../../components/ui/modal.component';
import { FormFieldComponent } from '../../components/ui/form-field.component';
import { AvatarComponent } from '../../components/ui/avatar.component';
import { BadgeComponent } from '../../components/ui/badge.component';
import { IconComponent } from '../../components/ui/icon-base.component';

@Component({
  selector: 'app-members-page',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslocoModule,
    PageHeaderComponent,
    FilterBarComponent,
    MemberTableComponent,
    StatusPillComponent,
    MinistryBadgeComponent,
    DrawerComponent,
    ModalComponent,
    FormFieldComponent,
    AvatarComponent,
    BadgeComponent,
    IconComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('membersAdmin.title')" [subtitle]="t('membersAdmin.subtitle')" [hasAction]="true">
        <button type="button" (click)="creating.set(true)" class="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600">
          <app-icon name="plus" [size]="16" /> {{ t('membersAdmin.new') }}
        </button>
      </app-page-header>

      <div class="mb-5">
        <app-filter-bar
          [search]="true"
          [searchValue]="church.memberFilters().query ?? ''"
          [searchPlaceholder]="t('membersAdmin.searchPlaceholder')"
          [selects]="selects()"
          [resettable]="true"
          (searchChange)="church.setMemberFilters({ query: $event })"
          (selectChange)="onSelect($event)"
          (reset)="church.resetMemberFilters()"
        />
      </div>

      <app-member-table [members]="filtered()" [cellNameOf]="cellNameOf" (select)="selected.set($event)" />

      <!-- Member detail drawer -->
      <app-drawer [open]="selected() !== null" (closed)="selected.set(null)" [title]="t('membersAdmin.detailTitle')">
        @if (selected(); as s) {
          <div class="space-y-5">
            <div class="flex items-center gap-4">
              <app-avatar [src]="s.photo" [name]="s.name" size="xl" />
              <div>
                <p class="text-lg font-semibold text-heading">{{ s.name }}</p>
                <div class="mt-1 flex flex-wrap items-center gap-2">
                  <app-status-pill [status]="s.status" />
                  @if (s.ministry) { <app-ministry-badge [ministry]="s.ministry" /> }
                </div>
              </div>
            </div>
            <dl class="space-y-3 text-sm">
              <div class="flex items-center justify-between border-b border-themed pb-3">
                <dt class="text-muted">{{ t('membersAdmin.fields.email') }}</dt><dd class="font-medium text-heading">{{ s.email }}</dd>
              </div>
              <div class="flex items-center justify-between border-b border-themed pb-3">
                <dt class="text-muted">{{ t('membersAdmin.fields.phone') }}</dt><dd class="font-medium text-heading">{{ s.phone }}</dd>
              </div>
              <div class="flex items-center justify-between border-b border-themed pb-3">
                <dt class="text-muted">{{ t('membersAdmin.fields.cell') }}</dt><dd class="font-medium text-heading">{{ cellNameOf(s.cellGroupId) }}</dd>
              </div>
              <div class="flex items-center justify-between border-b border-themed pb-3">
                <dt class="text-muted">{{ t('membersAdmin.fields.baptized') }}</dt><dd class="font-medium text-heading">{{ s.baptized ? t('common.yes') : t('common.no') }}</dd>
              </div>
              <div class="flex items-center justify-between border-b border-themed pb-3">
                <dt class="text-muted">{{ t('membersAdmin.fields.since') }}</dt><dd class="font-medium text-heading">{{ date(s.since) }}</dd>
              </div>
              <div class="flex items-center justify-between border-b border-themed pb-3">
                <dt class="text-muted">{{ t('membersAdmin.fields.birthday') }}</dt><dd class="font-medium text-heading">{{ date(s.birthday) }}</dd>
              </div>
            </dl>
            @if (s.baptized) {
              <app-badge color="success" icon="check">{{ t('membersAdmin.fields.isBaptized') }}</app-badge>
            }
          </div>
        }
      </app-drawer>

      <!-- New member modal -->
      <app-modal [open]="creating()" (closed)="creating.set(false)" [title]="t('membersAdmin.new')" size="lg">
        <form [formGroup]="form" (ngSubmit)="save(t)" class="space-y-4">
          <app-form-field [control]="ctrl('name')" name="name" [label]="t('membersAdmin.form.name')" placeholder="Nome completo" [errorText]="t('common.required')" />
          <div class="grid gap-4 sm:grid-cols-2">
            <app-form-field [control]="ctrl('email')" name="email" type="email" [label]="t('membersAdmin.form.email')" placeholder="email@email.com" [errorText]="t('membersAdmin.form.emailInvalid')" />
            <app-form-field [control]="ctrl('phone')" name="phone" [label]="t('membersAdmin.form.phone')" placeholder="(11) 90000-0000" [errorText]="t('common.required')" />
          </div>
          <div class="grid gap-4 sm:grid-cols-3">
            <app-form-field [control]="ctrl('status')" name="status" control-type="select" [label]="t('membersAdmin.form.status')">
              @for (s of statuses; track s) { <option [value]="s">{{ t('memberStatus.' + s) }}</option> }
            </app-form-field>
            <app-form-field [control]="ctrl('ministry')" name="ministry" control-type="select" [label]="t('membersAdmin.form.ministry')">
              <option value="">{{ t('membersAdmin.form.noMinistry') }}</option>
              @for (k of ministries; track k) { <option [value]="k">{{ t('ministries.' + k) }}</option> }
            </app-form-field>
            <app-form-field [control]="ctrl('cellGroupId')" name="cellGroupId" control-type="select" [label]="t('membersAdmin.form.cell')">
              <option value="">{{ t('membersAdmin.form.noCell') }}</option>
              @for (c of church.cellGroups(); track c.id) { <option [value]="c.id">{{ c.name }}</option> }
            </app-form-field>
          </div>
          <div class="flex justify-end gap-2 pt-2">
            <button type="button" (click)="creating.set(false)" class="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800">
              {{ t('common.cancel') }}
            </button>
            <button type="submit" class="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-600">
              {{ t('common.save') }}
            </button>
          </div>
        </form>
      </app-modal>
    </ng-container>
  `,
})
export class MembersPageComponent {
  church = inject(ChurchService);
  private ui = inject(UiService);
  private fb = inject(FormBuilder);
  private transloco = inject(TranslocoService);
  private lang = signal(this.transloco.getActiveLang());

  readonly statuses = MEMBER_STATUSES;
  readonly ministries = MINISTRY_KEYS;
  readonly selected = signal<Member | null>(null);
  readonly creating = signal(false);

  readonly filtered = computed(() => filterMembers(this.church.members(), this.church.memberFilters()));

  readonly cellNameOf = (id: number | null) => this.church.cellGroups().find((c) => c.id === id)?.name ?? '—';

  readonly form: FormGroup = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required]],
    status: ['visitante'],
    ministry: [''],
    cellGroupId: [''],
  });

  readonly selects = computed<SelectConfig[]>(() => {
    this.lang();
    const t = (k: string) => this.transloco.translate(k);
    const f = this.church.memberFilters();
    return [
      {
        value: f.status ?? '',
        placeholder: t('membersAdmin.allStatuses'),
        options: MEMBER_STATUSES.map((s) => ({ value: s, label: t('memberStatus.' + s) })),
      },
      {
        value: f.ministry ?? '',
        placeholder: t('membersAdmin.allMinistries'),
        options: MINISTRY_KEYS.map((k) => ({ value: k, label: t('ministries.' + k) })),
      },
      {
        value: f.cellGroupId != null ? String(f.cellGroupId) : '',
        placeholder: t('membersAdmin.allCells'),
        options: this.church.cellGroups().map((c) => ({ value: String(c.id), label: c.name })),
      },
    ];
  });

  constructor() {
    usePageTitle('membersAdmin.title');
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }

  ctrl(name: string): FormControl {
    return this.form.get(name) as FormControl;
  }
  date(v: string) {
    return formatDate(v, this.lang());
  }

  onSelect(e: { index: number; value: string }) {
    if (e.index === 0) this.church.setMemberFilters({ status: e.value as MemberStatus | '' });
    else if (e.index === 1) this.church.setMemberFilters({ ministry: e.value as MinistryKey | '' });
    else this.church.setMemberFilters({ cellGroupId: e.value ? Number(e.value) : null });
  }

  save(t: (k: string) => string) {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.value;
    this.church.addMember({
      name: v.name,
      email: v.email,
      phone: v.phone,
      photo: `https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&q=70&auto=format`,
      status: v.status,
      ministry: (v.ministry || null) as MinistryKey | null,
      cellGroupId: v.cellGroupId ? Number(v.cellGroupId) : null,
      baptized: false,
      since: new Date().toISOString().slice(0, 10),
      birthday: new Date().toISOString().slice(0, 10),
    });
    this.ui.notifySuccess(t('membersAdmin.created'));
    this.form.reset({ name: '', email: '', phone: '', status: 'visitante', ministry: '', cellGroupId: '' });
    this.creating.set(false);
  }
}
