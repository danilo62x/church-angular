import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { MINISTRY_META, type MinistryKey } from '../../data/types';
import { IconComponent } from '../ui/icon-base.component';

/** Colored ministry tag with its icon. */
@Component({
  selector: 'app-ministry-badge',
  standalone: true,
  imports: [TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      *transloco="let t"
      class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium"
      [style.backgroundColor]="meta.color + '1a'"
      [style.color]="meta.color"
    >
      <app-icon [name]="meta.icon" [size]="12" [strokeWidth]="2.2" />
      {{ t('ministries.' + ministry) }}
    </span>
  `,
})
export class MinistryBadgeComponent {
  @Input({ required: true }) ministry!: MinistryKey;

  get meta() {
    return MINISTRY_META[this.ministry];
  }
}
