import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { ChurchService } from '../../core/services/church.service';
import { UiService } from '../../core/services/ui.service';
import { filterSchedules } from '../../data/query';
import { MINISTRY_KEYS, type MinistryKey, type Schedule } from '../../data/types';
import { formatDate } from '../../lib/format';
import { usePageTitle } from '../../core/page-title';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { FilterBarComponent, SelectConfig } from '../../components/church/filter-bar.component';
import { ScheduleRowComponent } from '../../components/church/schedule-row.component';
import { EmptyStateComponent } from '../../components/ui/empty-state.component';

@Component({
  selector: 'app-schedules-page',
  standalone: true,
  imports: [TranslocoModule, PageHeaderComponent, FilterBarComponent, ScheduleRowComponent, EmptyStateComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('schedulesAdmin.title')" [subtitle]="t('schedulesAdmin.subtitle')" />

      <div class="mb-5">
        <app-filter-bar
          [search]="true"
          [searchValue]="church.scheduleFilters().query ?? ''"
          [searchPlaceholder]="t('schedulesAdmin.searchPlaceholder')"
          [selects]="selects()"
          [resettable]="true"
          (searchChange)="church.setScheduleFilters({ query: $event })"
          (selectChange)="onSelect($event)"
          (reset)="church.resetScheduleFilters()"
        />
      </div>

      @if (grouped().length === 0) {
        <app-empty-state icon="list" [title]="t('schedulesAdmin.emptyTitle')" [description]="t('schedulesAdmin.emptyDesc')" />
      } @else {
        <div class="space-y-6">
          @for (group of grouped(); track group[0]) {
            <div>
              <h3 class="mb-3 flex items-center gap-2 text-sm font-semibold text-heading">
                <span class="inline-block h-2 w-2 rounded-full bg-brand-500"></span>
                {{ date(group[0] + 'T00:00:00') }}
                <span class="text-muted">· {{ group[1][0].eventTitle }}</span>
              </h3>
              <div class="space-y-3">
                @for (s of group[1]; track s.id) {
                  <app-schedule-row [schedule]="s" (toggle)="onToggle(s, t)" />
                }
              </div>
            </div>
          }
        </div>
      }
    </ng-container>
  `,
})
export class SchedulesPageComponent {
  church = inject(ChurchService);
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);
  private lang = signal(this.transloco.getActiveLang());

  readonly filtered = computed(() => filterSchedules(this.church.schedules(), this.church.scheduleFilters()));

  // Group by ISO date so volunteers appear per service date.
  readonly grouped = computed<[string, Schedule[]][]>(() => {
    const map = new Map<string, Schedule[]>();
    this.filtered().forEach((s) => {
      const key = s.date.slice(0, 10);
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(s);
    });
    return Array.from(map.entries());
  });

  readonly selects = computed<SelectConfig[]>(() => {
    this.lang();
    const t = (k: string) => this.transloco.translate(k);
    const f = this.church.scheduleFilters();
    return [
      {
        value: f.ministry ?? '',
        placeholder: t('schedulesAdmin.allMinistries'),
        options: MINISTRY_KEYS.map((k) => ({ value: k, label: t('ministries.' + k) })),
      },
    ];
  });

  constructor() {
    usePageTitle('schedulesAdmin.title');
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }

  date(v: string) {
    return formatDate(v, this.lang());
  }

  onSelect(e: { index: number; value: string }) {
    this.church.setScheduleFilters({ ministry: e.value as MinistryKey | '' });
  }

  onToggle(s: Schedule, t: (k: string) => string) {
    this.church.toggleScheduleConfirmed(s.id);
    this.ui.notify(t(s.confirmed ? 'schedulesAdmin.markedPending' : 'schedulesAdmin.markedConfirmed'), 'info');
  }
}
