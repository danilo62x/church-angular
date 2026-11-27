import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, TemplateRef, ViewChild, computed, inject, signal } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import type { Member } from '../../data/types';
import { formatDate } from '../../lib/format';
import { DataTableComponent, DataColumn } from '../ui/data-table.component';
import { AvatarComponent } from '../ui/avatar.component';
import { IconComponent } from '../ui/icon-base.component';
import { StatusPillComponent } from './status-pill.component';
import { MinistryBadgeComponent } from './ministry-badge.component';

/** Members data table (TanStack) — avatar, status, ministry, cell, since. */
@Component({
  selector: 'app-member-table',
  standalone: true,
  imports: [TranslocoModule, DataTableComponent, AvatarComponent, IconComponent, StatusPillComponent, MinistryBadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-data-table [columns]="columns()" [data]="members" [pageSize]="10" [searchable]="false" />

      <ng-template #nameCell let-m>
        <div class="flex items-center gap-3">
          <app-avatar [src]="m.photo" [name]="m.name" size="sm" />
          <div>
            <span class="font-medium text-heading">{{ m.name }}</span>
            <p class="text-xs text-muted">{{ m.phone }}</p>
          </div>
        </div>
      </ng-template>
      <ng-template #statusCell let-m><app-status-pill [status]="m.status" /></ng-template>
      <ng-template #ministryCell let-m>
        @if (m.ministry) { <app-ministry-badge [ministry]="m.ministry" /> } @else { <span class="text-muted">—</span> }
      </ng-template>
      <ng-template #cellCell let-m><span class="text-muted">{{ cellNameOf(m.cellGroupId) }}</span></ng-template>
      <ng-template #sinceCell let-m><span class="text-muted">{{ date(m.since) }}</span></ng-template>
      <ng-template #actionsCell let-m>
        <button
          type="button"
          (click)="select.emit(m)"
          class="flex h-8 w-8 items-center justify-center rounded-lg border border-themed text-muted hover:text-brand-500"
          [attr.aria-label]="t('common.view')"
        >
          <app-icon name="eye" [size]="15" />
        </button>
      </ng-template>
    </ng-container>
  `,
})
export class MemberTableComponent {
  @Input({ required: true }) members: Member[] = [];
  @Input({ required: true }) cellNameOf!: (id: number | null) => string;
  @Output() select = new EventEmitter<Member>();

  private transloco = inject(TranslocoService);
  private lang = signal(this.transloco.getActiveLang());

  @ViewChild('nameCell', { static: true }) nameCell!: TemplateRef<{ $implicit: Member }>;
  @ViewChild('statusCell', { static: true }) statusCell!: TemplateRef<{ $implicit: Member }>;
  @ViewChild('ministryCell', { static: true }) ministryCell!: TemplateRef<{ $implicit: Member }>;
  @ViewChild('cellCell', { static: true }) cellCell!: TemplateRef<{ $implicit: Member }>;
  @ViewChild('sinceCell', { static: true }) sinceCell!: TemplateRef<{ $implicit: Member }>;
  @ViewChild('actionsCell', { static: true }) actionsCell!: TemplateRef<{ $implicit: Member }>;

  readonly columns = computed<DataColumn<Member>[]>(() => {
    this.lang();
    const t = (k: string) => this.transloco.translate(k);
    return [
      { key: 'name', header: t('membersAdmin.columns.name'), cell: this.nameCell },
      { key: 'status', header: t('membersAdmin.columns.status'), cell: this.statusCell },
      { key: 'ministry', header: t('membersAdmin.columns.ministry'), cell: this.ministryCell },
      { key: 'cellGroupId', header: t('membersAdmin.columns.cell'), cell: this.cellCell },
      { key: 'since', header: t('membersAdmin.columns.since'), cell: this.sinceCell },
      { key: 'actions', header: '', sortable: false, accessor: () => '', cell: this.actionsCell },
    ];
  });

  constructor() {
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }

  date(v: string) {
    return formatDate(v, this.lang());
  }
}
