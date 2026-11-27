import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, inject, signal } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { EVENT_META, type ChurchEvent } from '../../data/types';
import { formatDate, formatTime } from '../../lib/format';
import { IconComponent } from '../ui/icon-base.component';

/** Public agenda event card. */
@Component({
  selector: 'app-event-card',
  standalone: true,
  imports: [TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      *transloco="let t"
      type="button"
      (click)="clicked.emit()"
      class="surface-card group flex w-full flex-col overflow-hidden rounded-2xl border text-left transition hover:shadow-theme-md"
    >
      <div class="flex items-center gap-4 p-5">
        <div class="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-xl text-white" [style.backgroundColor]="meta.color">
          <app-icon [name]="meta.icon" [size]="24" />
        </div>
        <div class="min-w-0 flex-1">
          <span class="inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium" [style.backgroundColor]="meta.color + '1a'" [style.color]="meta.color">
            {{ t('eventType.' + event.type) }}
          </span>
          <h3 class="mt-1 truncate font-semibold text-heading">{{ event.title }}</h3>
          <div class="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
            <span class="inline-flex items-center gap-1">
              <app-icon name="calendar" [size]="13" /> {{ date(event.date) }} · {{ time(event.date) }}
            </span>
            <span class="inline-flex items-center gap-1">
              <app-icon name="map-pin" [size]="13" /> {{ event.location }}
            </span>
          </div>
        </div>
        <app-icon name="chevron-right" [size]="18" class="shrink-0 text-muted transition group-hover:text-brand-500" />
      </div>
    </button>
  `,
})
export class EventCardComponent {
  @Input({ required: true }) event!: ChurchEvent;
  @Output() clicked = new EventEmitter<void>();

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
