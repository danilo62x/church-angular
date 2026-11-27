import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import type { CellGroup } from '../../data/types';
import { IconComponent } from '../ui/icon-base.component';

/** Public/app cell group card — leader, weekly meeting and region. */
@Component({
  selector: 'app-cell-group-card',
  standalone: true,
  imports: [TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      *transloco="let t"
      type="button"
      (click)="clicked.emit()"
      class="surface-card flex w-full flex-col rounded-2xl border p-5 text-left transition hover:shadow-theme-md"
    >
      <div class="flex items-start justify-between gap-3">
        <div>
          <h3 class="font-semibold text-heading">{{ cell.name }}</h3>
          <p class="mt-0.5 text-sm text-muted">{{ t('cells.leadBy', { name: cell.leader }) }}</p>
        </div>
        <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
          <app-icon name="home" [size]="20" />
        </span>
      </div>
      <dl class="mt-4 space-y-2 text-sm">
        <div class="flex items-center gap-2 text-muted">
          <app-icon name="calendar" [size]="15" />
          <span>{{ t('weekDays.' + cell.day) }} · {{ cell.time }}</span>
        </div>
        <div class="flex items-center gap-2 text-muted">
          <app-icon name="map-pin" [size]="15" />
          <span class="truncate">{{ cell.address }}</span>
        </div>
      </dl>
      <div class="mt-4 flex items-center justify-between border-t border-themed pt-3 text-xs">
        <span class="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-2.5 py-1 font-medium text-gray-700 dark:bg-gray-800 dark:text-gray-300">
          <app-icon name="map-pin" [size]="12" /> {{ cell.region }}
        </span>
        <span class="text-muted">{{ t('cells.membersCount', { count: cell.memberCount }) }}</span>
      </div>
    </button>
  `,
})
export class CellGroupCardComponent {
  @Input({ required: true }) cell!: CellGroup;
  @Output() clicked = new EventEmitter<void>();
}
