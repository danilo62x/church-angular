import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { BadgeComponent } from '../ui/badge.component';
import type { MemberStatus } from '../../data/types';

const COLOR: Record<MemberStatus, 'brand' | 'success' | 'warning'> = {
  membro: 'brand',
  congregado: 'success',
  visitante: 'warning',
};

@Component({
  selector: 'app-status-pill',
  standalone: true,
  imports: [TranslocoModule, BadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-badge *transloco="let t" [color]="color()" [dot]="true">{{ t('memberStatus.' + status) }}</app-badge>
  `,
})
export class StatusPillComponent {
  @Input({ required: true }) status!: MemberStatus;

  color() {
    return COLOR[this.status];
  }
}
