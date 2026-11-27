import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, inject, signal } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import type { Schedule } from '../../data/types';
import { formatDate, formatTime } from '../../lib/format';
import { AvatarComponent } from '../ui/avatar.component';
import { BadgeComponent } from '../ui/badge.component';
import { MinistryBadgeComponent } from './ministry-badge.component';

/** Volunteer schedule (escala) row. */
@Component({
  selector: 'app-schedule-row',
  standalone: true,
  imports: [TranslocoModule, AvatarComponent, BadgeComponent, MinistryBadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="surface-card flex flex-wrap items-center gap-3 rounded-xl border p-4" *transloco="let t">
      <app-avatar [name]="schedule.volunteerName" size="sm" />
      <div class="min-w-0 flex-1">
        <p class="truncate text-sm font-medium text-heading">{{ schedule.volunteerName }}</p>
        <p class="truncate text-xs text-muted">{{ schedule.role }}</p>
      </div>
      <app-ministry-badge [ministry]="schedule.ministry" />
      <div class="text-right">
        <p class="text-sm font-medium text-heading">{{ schedule.eventTitle }}</p>
        <p class="text-xs text-muted">
          {{ date(schedule.date) }} · {{ time(schedule.date) }}
        </p>
      </div>
      <button type="button" (click)="toggle.emit()" [attr.aria-label]="t('schedulesAdmin.toggle')">
        <app-badge [color]="schedule.confirmed ? 'success' : 'warning'" [dot]="true">
          {{ t(schedule.confirmed ? 'schedulesAdmin.confirmed' : 'schedulesAdmin.pending') }}
        </app-badge>
      </button>
    </div>
  `,
})
export class ScheduleRowComponent {
  @Input({ required: true }) schedule!: Schedule;
  @Output() toggle = new EventEmitter<void>();

  private transloco = inject(TranslocoService);
  private lang = signal(this.transloco.getActiveLang());

  constructor() {
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }

  date(v: string) {
    return formatDate(v, this.lang());
  }
  time(v: string) {
    return formatTime(v, this.lang());
  }
}
