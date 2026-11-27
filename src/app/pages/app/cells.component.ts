import { ChangeDetectionStrategy, Component, TemplateRef, ViewChild, computed, inject, signal } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { ChurchService } from '../../core/services/church.service';
import { membersOfCell } from '../../data/query';
import type { CellGroup } from '../../data/types';
import { usePageTitle } from '../../core/page-title';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { DataTableComponent, DataColumn } from '../../components/ui/data-table.component';
import { DrawerComponent } from '../../components/ui/drawer.component';
import { AvatarComponent } from '../../components/ui/avatar.component';
import { IconComponent } from '../../components/ui/icon-base.component';
import { StatusPillComponent } from '../../components/church/status-pill.component';

@Component({
  selector: 'app-cells-admin-page',
  standalone: true,
  imports: [TranslocoModule, PageHeaderComponent, DataTableComponent, DrawerComponent, AvatarComponent, IconComponent, StatusPillComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('cellsAdmin.title')" [subtitle]="t('cellsAdmin.subtitle')" />

      <app-data-table [columns]="columns()" [data]="church.cellGroups()" [pageSize]="10" />

      <app-drawer [open]="selected() !== null" (closed)="selected.set(null)" [title]="selected()?.name">
        @if (selected(); as s) {
          <div class="space-y-5">
            <dl class="space-y-3 text-sm">
              <div class="flex items-center justify-between border-b border-themed pb-3">
                <dt class="text-muted">{{ t('cells.leader') }}</dt><dd class="font-medium text-heading">{{ s.leader }}</dd>
              </div>
              <div class="flex items-center justify-between border-b border-themed pb-3">
                <dt class="text-muted">{{ t('cells.meeting') }}</dt><dd class="font-medium text-heading">{{ t('weekDays.' + s.day) }} · {{ s.time }}</dd>
              </div>
              <div class="flex items-center justify-between border-b border-themed pb-3">
                <dt class="text-muted">{{ t('cells.region') }}</dt><dd class="font-medium text-heading">{{ s.region }}</dd>
              </div>
              <div class="flex items-center justify-between border-b border-themed pb-3">
                <dt class="text-muted">{{ t('cells.address') }}</dt><dd class="font-medium text-heading">{{ s.address }}</dd>
              </div>
            </dl>
            <div>
              <h4 class="mb-2 text-sm font-semibold text-heading">{{ t('cellsAdmin.membersTitle') }}</h4>
              @if (cellMembers().length === 0) {
                <p class="text-sm text-muted">{{ t('cellsAdmin.noMembers') }}</p>
              } @else {
                <ul class="divide-y divide-themed">
                  @for (m of cellMembers(); track m.id) {
                    <li class="flex items-center gap-3 py-2.5">
                      <app-avatar [src]="m.photo" [name]="m.name" size="sm" />
                      <span class="flex-1 truncate text-sm font-medium text-heading">{{ m.name }}</span>
                      <app-status-pill [status]="m.status" />
                    </li>
                  }
                </ul>
              }
            </div>
          </div>
        }
      </app-drawer>

      <ng-template #nameCell let-c><span class="font-medium text-heading">{{ c.name }}</span></ng-template>
      <ng-template #leaderCell let-c><span class="text-muted">{{ c.leader }}</span></ng-template>
      <ng-template #meetingCell let-c><span class="text-muted">{{ t('weekDays.' + c.day) }} · {{ c.time }}</span></ng-template>
      <ng-template #regionCell let-c><span class="text-muted">{{ c.region }}</span></ng-template>
      <ng-template #membersCell let-c><span class="font-semibold text-heading">{{ c.memberCount }}</span></ng-template>
      <ng-template #actionsCell let-c>
        <button type="button" (click)="selected.set(c)" class="flex h-8 w-8 items-center justify-center rounded-lg border border-themed text-muted hover:text-brand-500" [attr.aria-label]="t('common.view')">
          <app-icon name="eye" [size]="15" />
        </button>
      </ng-template>
    </ng-container>
  `,
})
export class CellsAdminPageComponent {
  church = inject(ChurchService);
  private transloco = inject(TranslocoService);
  private lang = signal(this.transloco.getActiveLang());

  readonly selected = signal<CellGroup | null>(null);
  readonly cellMembers = computed(() => {
    const s = this.selected();
    return s ? membersOfCell(this.church.members(), s.id) : [];
  });

  @ViewChild('nameCell', { static: true }) nameCell!: TemplateRef<{ $implicit: CellGroup }>;
  @ViewChild('leaderCell', { static: true }) leaderCell!: TemplateRef<{ $implicit: CellGroup }>;
  @ViewChild('meetingCell', { static: true }) meetingCell!: TemplateRef<{ $implicit: CellGroup }>;
  @ViewChild('regionCell', { static: true }) regionCell!: TemplateRef<{ $implicit: CellGroup }>;
  @ViewChild('membersCell', { static: true }) membersCell!: TemplateRef<{ $implicit: CellGroup }>;
  @ViewChild('actionsCell', { static: true }) actionsCell!: TemplateRef<{ $implicit: CellGroup }>;

  readonly columns = computed<DataColumn<CellGroup>[]>(() => {
    this.lang();
    const t = (k: string) => this.transloco.translate(k);
    return [
      { key: 'name', header: t('cellsAdmin.columns.name'), cell: this.nameCell },
      { key: 'leader', header: t('cellsAdmin.columns.leader'), cell: this.leaderCell },
      { key: 'day', header: t('cellsAdmin.columns.meeting'), cell: this.meetingCell },
      { key: 'region', header: t('cellsAdmin.columns.region'), cell: this.regionCell },
      { key: 'memberCount', header: t('cellsAdmin.columns.members'), cell: this.membersCell },
      { key: 'actions', header: '', sortable: false, accessor: () => '', cell: this.actionsCell },
    ];
  });

  constructor() {
    usePageTitle('cellsAdmin.title');
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }
}
