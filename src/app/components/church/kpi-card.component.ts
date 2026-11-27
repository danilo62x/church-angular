import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { StatsCardComponent } from '../ui/stats-card.component';

type Accent = 'brand' | 'success' | 'warning' | 'error' | 'info';

/** Dashboard KPI tile — thin wrapper over the shared StatsCard. */
@Component({
  selector: 'app-kpi-card',
  standalone: true,
  imports: [StatsCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-stats-card
      [title]="title"
      [value]="value"
      [icon]="icon"
      [accent]="accent"
      [trend]="trend"
      [trendValue]="trendValue"
    />
  `,
})
export class KpiCardComponent {
  @Input() title = '';
  @Input() value: string | number = '';
  @Input() icon = '';
  @Input() accent: Accent = 'brand';
  @Input() trend?: 'up' | 'down';
  @Input() trendValue?: string;
}
