import { ChangeDetectionStrategy, Component, Input, inject, signal } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { EVENT_META, type ChurchEvent } from '../../data/types';
import { formatDate, formatTime } from '../../lib/format';
import { IconComponent } from '../ui/icon-base.component';

/** Compact event list row (used in agenda + dashboard upcoming list). */
@Component({
  selector: 'app-event-row',
  standalone: true,
  imports: [TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex items-center gap-3 py-3" *transloco="let t">
      <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg" [style.backgroundColor]="meta.color + '1a'" [style.color]="meta.color">
        <app-icon [name]="meta.icon" [size]="18" />
      </span>
      <div class="min-w-0 flex-1">
        <p class="truncate text-sm font-medium text-heading">{{ event.title }}</p>
        <p class="truncate text-xs text-muted">
          {{ date(event.date) }} · {{ time(event.date) }} · {{ event.location }}
        </p>
      </div>
      @if (hasAction) {
        <ng-content />
      } @else {
        <span class="shrink-0 text-xs text-muted">{{ t('eventType.' + event.type) }}</span>
      }
    </div>
  `,
})
export class EventRowComponent {
  @Input({ required: true }) event!: ChurchEvent;
  @Input() hasAction = false;

  private transloco = inject(TranslocoService);
  private lang = signal(this.transloco.getActiveLang());

  constructor() {
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }

  get meta() {
    return EVENT_META[this.event.type];
  }
  date(v: string) {
    return formatDate(v, this.lang());
  }
  time(v: string) {
    return formatTime(v, this.lang());
  }
}
