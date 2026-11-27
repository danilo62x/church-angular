import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import type { ApexOptions } from 'apexcharts';
import { AuthService } from '../../core/services/auth.service';
import { ChurchService } from '../../core/services/church.service';
import { PERIOD_SERIES } from '../../data/mock';
import { computeMetrics, offeringsByType, upcomingEvents, birthdaysThisMonth } from '../../data/query';
import { OFFERING_META } from '../../data/types';
import { formatCurrency, formatCompact, formatDayMonth } from '../../lib/format';
import { usePageTitle } from '../../core/page-title';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { KpiCardComponent } from '../../components/church/kpi-card.component';
import { ApexChartComponent } from '../../components/ui/apex-chart.component';
import { EventRowComponent } from '../../components/church/event-row.component';
import { AvatarComponent } from '../../components/ui/avatar.component';

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [RouterLink, TranslocoModule, PageHeaderComponent, KpiCardComponent, ApexChartComponent, EventRowComponent, AvatarComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('dashboard.title')" [subtitle]="t('dashboard.welcome', { name: auth.user()?.name ?? '' })" />

      <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <app-kpi-card [title]="t('dashboard.kpis.activeMembers')" [value]="metrics().activeMembers" icon="users" accent="brand" trend="up" trendValue="3%" />
        <app-kpi-card [title]="t('dashboard.kpis.visitors')" [value]="metrics().visitorsThisMonth" icon="heart" accent="warning" trend="up" trendValue="5%" />
        <app-kpi-card [title]="t('dashboard.kpis.avgAttendance')" [value]="metrics().avgAttendance" icon="church" accent="info" trend="up" trendValue="2%" />
        <app-kpi-card [title]="t('dashboard.kpis.monthOfferings')" [value]="money(metrics().monthOfferings)" icon="hand-heart" accent="success" trend="up" trendValue="8%" />
      </div>

      <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div class="surface-card rounded-2xl border p-5 xl:col-span-2">
          <h3 class="text-base font-semibold text-heading">{{ t('dashboard.attendanceTitle') }}</h3>
          <div class="mt-4">
            <app-apex-chart type="area" [height]="300" [series]="attendanceSeries(t)" [options]="attendanceOptions()" />
          </div>
        </div>

        <div class="surface-card rounded-2xl border p-5">
          <h3 class="text-base font-semibold text-heading">{{ t('dashboard.offeringsByTypeTitle') }}</h3>
          <div class="mt-4">
            <app-apex-chart type="donut" [height]="300" [series]="offeringSeries()" [options]="offeringOptions()" />
          </div>
        </div>
      </div>

      <div class="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div class="surface-card rounded-2xl border p-5 xl:col-span-2">
          <div class="flex items-center justify-between">
            <h3 class="text-base font-semibold text-heading">{{ t('dashboard.upcomingEvents') }}</h3>
            <a routerLink="/app/eventos" class="text-sm font-medium text-brand-600 hover:text-brand-700">{{ t('common.viewAll') }}</a>
          </div>
          <div class="mt-2 divide-y divide-themed">
            @for (e of upcoming(); track e.id) {
              <app-event-row [event]="e" />
            }
          </div>
        </div>

        <div class="surface-card rounded-2xl border p-5">
          <div class="flex items-center justify-between">
            <h3 class="text-base font-semibold text-heading">{{ t('dashboard.birthdays') }}</h3>
            <span class="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-600 dark:bg-brand-500/15">{{ metrics().birthdays }}</span>
          </div>
          <div class="mt-2 divide-y divide-themed">
            @for (b of birthdays(); track b.id) {
              <div class="flex items-center gap-3 py-3">
                <app-avatar [src]="b.photo" [name]="b.name" size="sm" />
                <p class="min-w-0 flex-1 truncate text-sm font-medium text-heading">{{ b.name }}</p>
                <span class="inline-flex items-center gap-1 text-xs text-muted">
                  <span aria-hidden="true">🎂</span> {{ dayMonth(b.birthday) }}
                </span>
              </div>
            }
            @if (birthdays().length === 0) {
              <p class="py-6 text-center text-sm text-muted">{{ t('dashboard.noBirthdays') }}</p>
            }
          </div>
        </div>
      </div>
    </ng-container>
  `,
})
export class DashboardPageComponent {
  auth = inject(AuthService);
  private church = inject(ChurchService);
  private transloco = inject(TranslocoService);
  private lang = signal(this.transloco.getActiveLang());

  readonly metrics = computed(() =>
    computeMetrics(this.church.members(), this.church.events(), this.church.offerings(), this.church.cellGroups())
  );
  readonly offeringData = computed(() => offeringsByType(this.church.offerings()));
  readonly upcoming = computed(() => upcomingEvents(this.church.events(), 5));
  readonly birthdays = computed(() => birthdaysThisMonth(this.church.members()).slice(0, 6));
  readonly offeringSeries = computed(() => this.offeringData().map((o) => o.amount));

  readonly attendanceOptions = computed<ApexOptions>(() => {
    const lang = this.lang();
    return {
      chart: { type: 'area' },
      xaxis: { categories: PERIOD_SERIES.categories },
      yaxis: { labels: { formatter: (v: number) => formatCompact(v, lang) } },
      fill: { type: 'gradient', gradient: { opacityFrom: 0.4, opacityTo: 0.05 } },
      colors: ['#465fff'],
    };
  });

  readonly offeringOptions = computed<ApexOptions>(() => {
    const lang = this.lang();
    const t = (k: string) => this.transloco.translate(k);
    const data = this.offeringData();
    return {
      labels: data.map((o) => t('offeringType.' + o.type)),
      colors: data.map((o) => OFFERING_META[o.type].color),
      legend: { position: 'bottom' },
      plotOptions: { pie: { donut: { size: '68%' } } },
      tooltip: { y: { formatter: (v: number) => formatCurrency(v, lang) } },
    };
  });

  constructor() {
    usePageTitle('dashboard.title');
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }

  attendanceSeries(t: (k: string) => string): ApexOptions['series'] {
    return [{ name: t('dashboard.attendance'), data: PERIOD_SERIES.attendance }];
  }

  money(v: number) {
    return formatCurrency(v, this.lang());
  }
  dayMonth(v: string) {
    return formatDayMonth(v, this.lang());
  }
}
