import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { ChurchService } from '../../core/services/church.service';
import { upcomingEvents } from '../../data/query';
import { EVENT_META, EVENT_TYPES, type ChurchEvent, type EventType } from '../../data/types';
import { formatDate, formatTime } from '../../lib/format';
import { usePageTitle } from '../../core/page-title';
import { EventCardComponent } from '../../components/church/event-card.component';
import { ModalComponent } from '../../components/ui/modal.component';
import { EmptyStateComponent } from '../../components/ui/empty-state.component';
import { IconComponent } from '../../components/ui/icon-base.component';

@Component({
  selector: 'app-events-public-page',
  standalone: true,
  imports: [TranslocoModule, EventCardComponent, ModalComponent, EmptyStateComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8" *transloco="let t">
      <div class="text-center">
        <span class="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-600 dark:bg-brand-500/15">
          <app-icon name="calendar" [size]="14" />
          {{ t('eventsPublic.badge') }}
        </span>
        <h1 class="mt-4 text-3xl font-bold text-heading sm:text-4xl">{{ t('eventsPublic.title') }}</h1>
        <p class="mx-auto mt-3 max-w-2xl text-muted">{{ t('eventsPublic.subtitle') }}</p>
      </div>

      <div class="mt-8 flex flex-wrap justify-center gap-2">
        <button
          type="button"
          (click)="type.set('')"
          [class]="
            'rounded-lg border px-4 py-2 text-sm font-medium transition ' +
            (type() === '' ? 'border-brand-500 bg-brand-500 text-white' : 'border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800')
          "
        >
          {{ t('eventsPublic.all') }}
        </button>
        @for (tp of eventTypes; track tp) {
          <button
            type="button"
            (click)="type.set(tp)"
            [class]="
              'rounded-lg border px-4 py-2 text-sm font-medium transition ' +
              (type() === tp ? 'border-brand-500 bg-brand-500 text-white' : 'border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800')
            "
          >
            {{ t('eventType.' + tp) }}
          </button>
        }
      </div>

      <div class="mt-8 grid gap-5">
        @if (list().length === 0) {
          <app-empty-state icon="calendar" [title]="t('eventsPublic.emptyTitle')" [description]="t('eventsPublic.emptyDesc')" />
        } @else {
          @for (e of list(); track e.id) {
            <app-event-card [event]="e" (clicked)="selected.set(e)" />
          }
        }
      </div>

      <app-modal [open]="selected() !== null" (closed)="selected.set(null)" [title]="selected()?.title" size="lg">
        @if (selected(); as s) {
          <div class="space-y-5">
            <span class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium" [style.backgroundColor]="metaColor(s) + '1a'" [style.color]="metaColor(s)">
              <app-icon [name]="metaIcon(s)" [size]="12" />
              {{ t('eventType.' + s.type) }}
            </span>
            <p class="text-sm text-body">{{ s.description }}</p>
            <dl class="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div class="flex items-center gap-3 rounded-xl border border-themed p-3">
                <app-icon name="calendar" [size]="18" class="text-brand-500" />
                <div>
                  <dt class="text-xs text-muted">{{ t('eventsPublic.date') }}</dt>
                  <dd class="text-sm font-medium text-heading">{{ date(s.date) }} · {{ time(s.date) }}</dd>
                </div>
              </div>
              <div class="flex items-center gap-3 rounded-xl border border-themed p-3">
                <app-icon name="map-pin" [size]="18" class="text-brand-500" />
                <div>
                  <dt class="text-xs text-muted">{{ t('eventsPublic.location') }}</dt>
                  <dd class="text-sm font-medium text-heading">{{ s.location }}</dd>
                </div>
              </div>
              <div class="flex items-center gap-3 rounded-xl border border-themed p-3">
                <app-icon name="users" [size]="18" class="text-brand-500" />
                <div>
                  <dt class="text-xs text-muted">{{ t('eventsPublic.capacity') }}</dt>
                  <dd class="text-sm font-medium text-heading">{{ s.capacity }}</dd>
                </div>
              </div>
            </dl>
          </div>
        }
      </app-modal>
    </div>
  `,
})
export class EventsPageComponent {
  private church = inject(ChurchService);
  private transloco = inject(TranslocoService);
  private lang = signal(this.transloco.getActiveLang());

  readonly eventTypes = EVENT_TYPES;
  readonly type = signal<EventType | ''>('');
  readonly selected = signal<ChurchEvent | null>(null);

  readonly list = computed(() => {
    const up = upcomingEvents(this.church.events());
    const tp = this.type();
    return tp ? up.filter((e) => e.type === tp) : up;
  });

  constructor() {
    usePageTitle('eventsPublic.title');
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }

  metaColor(e: ChurchEvent) {
    return EVENT_META[e.type].color;
  }
  metaIcon(e: ChurchEvent) {
    return EVENT_META[e.type].icon;
  }
  date(v: string) {
    return formatDate(v, this.lang());
  }
  time(v: string) {
    return formatTime(v, this.lang());
  }
}
