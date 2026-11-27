import { ChangeDetectionStrategy, Component, TemplateRef, ViewChild, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { ChurchService } from '../../core/services/church.service';
import { UiService } from '../../core/services/ui.service';
import { EVENT_META, type ChurchEvent } from '../../data/types';
import { formatDate, formatTime } from '../../lib/format';
import { usePageTitle } from '../../core/page-title';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { DataTableComponent, DataColumn } from '../../components/ui/data-table.component';
import { ModalComponent } from '../../components/ui/modal.component';
import { IconComponent } from '../../components/ui/icon-base.component';

@Component({
  selector: 'app-events-admin-page',
  standalone: true,
  imports: [FormsModule, TranslocoModule, PageHeaderComponent, DataTableComponent, ModalComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('eventsAdmin.title')" [subtitle]="t('eventsAdmin.subtitle')" />

      <app-data-table [columns]="columns()" [data]="ordered()" [pageSize]="10" />

      <app-modal
        [open]="attEvent() !== null"
        (closed)="attEvent.set(null)"
        [title]="t('eventsAdmin.registerTitle')"
        [subtitle]="attEvent()?.title"
        [hasFooter]="true"
      >
        <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('eventsAdmin.attendanceLabel') }}</label>
        <input
          type="number"
          min="0"
          [(ngModel)]="count"
          placeholder="0"
          class="focus-ring h-11 w-full rounded-lg border border-themed bg-transparent px-3.5 text-sm text-body"
        />
        @if (attEvent(); as e) {
          <p class="mt-2 text-xs text-muted">{{ t('eventsAdmin.capacityHint', { capacity: e.capacity }) }}</p>
        }

        <ng-container modalFooter>
          <button type="button" (click)="attEvent.set(null)" class="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800">
            {{ t('common.cancel') }}
          </button>
          <button type="button" (click)="saveAttendance(t)" class="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-600">
            {{ t('common.save') }}
          </button>
        </ng-container>
      </app-modal>

      <ng-template #titleCell let-e>
        <div class="flex items-center gap-3">
          <span class="flex h-9 w-9 items-center justify-center rounded-lg" [style.backgroundColor]="meta(e).color + '1a'" [style.color]="meta(e).color">
            <app-icon [name]="meta(e).icon" [size]="16" />
          </span>
          <span class="font-medium text-heading">{{ e.title }}</span>
        </div>
      </ng-template>
      <ng-template #typeCell let-e>
        <span class="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium" [style.backgroundColor]="meta(e).color + '1a'" [style.color]="meta(e).color">
          {{ t('eventType.' + e.type) }}
        </span>
      </ng-template>
      <ng-template #dateCell let-e><span class="text-muted">{{ date(e.date) }} · {{ time(e.date) }}</span></ng-template>
      <ng-template #locationCell let-e><span class="text-muted">{{ e.location }}</span></ng-template>
      <ng-template #attendanceCell let-e>
        @if (e.attendance > 0) { <span class="font-semibold text-heading">{{ e.attendance }}</span> } @else { <span class="text-muted">—</span> }
      </ng-template>
      <ng-template #actionsCell let-e>
        <button
          type="button"
          (click)="openRegister(e)"
          class="inline-flex h-8 items-center gap-1.5 rounded-lg border border-themed px-2.5 text-xs font-medium text-muted hover:text-brand-500"
        >
          <app-icon name="users" [size]="14" /> {{ t('eventsAdmin.register') }}
        </button>
      </ng-template>
    </ng-container>
  `,
})
export class EventsAdminPageComponent {
  private church = inject(ChurchService);
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);
  private lang = signal(this.transloco.getActiveLang());

  readonly attEvent = signal<ChurchEvent | null>(null);
  count = '';

  readonly ordered = computed(() => [...this.church.events()].sort((a, b) => +new Date(b.date) - +new Date(a.date)));

  @ViewChild('titleCell', { static: true }) titleCell!: TemplateRef<{ $implicit: ChurchEvent }>;
  @ViewChild('typeCell', { static: true }) typeCell!: TemplateRef<{ $implicit: ChurchEvent }>;
  @ViewChild('dateCell', { static: true }) dateCell!: TemplateRef<{ $implicit: ChurchEvent }>;
  @ViewChild('locationCell', { static: true }) locationCell!: TemplateRef<{ $implicit: ChurchEvent }>;
  @ViewChild('attendanceCell', { static: true }) attendanceCell!: TemplateRef<{ $implicit: ChurchEvent }>;
  @ViewChild('actionsCell', { static: true }) actionsCell!: TemplateRef<{ $implicit: ChurchEvent }>;

  readonly columns = computed<DataColumn<ChurchEvent>[]>(() => {
    this.lang();
    const t = (k: string) => this.transloco.translate(k);
    return [
      { key: 'title', header: t('eventsAdmin.columns.title'), cell: this.titleCell },
      { key: 'type', header: t('eventsAdmin.columns.type'), cell: this.typeCell },
      { key: 'date', header: t('eventsAdmin.columns.date'), cell: this.dateCell },
      { key: 'location', header: t('eventsAdmin.columns.location'), cell: this.locationCell },
      { key: 'attendance', header: t('eventsAdmin.columns.attendance'), cell: this.attendanceCell },
      { key: 'actions', header: '', sortable: false, accessor: () => '', cell: this.actionsCell },
    ];
  });

  constructor() {
    usePageTitle('eventsAdmin.title');
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }

  meta(e: ChurchEvent) {
    return EVENT_META[e.type];
  }
  date(v: string) {
    return formatDate(v, this.lang());
  }
  time(v: string) {
    return formatTime(v, this.lang());
  }

  openRegister(e: ChurchEvent) {
    this.attEvent.set(e);
    this.count = e.attendance ? String(e.attendance) : '';
  }

  saveAttendance(t: (k: string) => string) {
    const e = this.attEvent();
    if (e) this.church.registerAttendance(e.id, Number(this.count) || 0);
    this.ui.notifySuccess(t('eventsAdmin.attendanceSaved'));
    this.attEvent.set(null);
  }
}
