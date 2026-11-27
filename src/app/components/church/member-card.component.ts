import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import type { Member } from '../../data/types';
import { AvatarComponent } from '../ui/avatar.component';
import { IconComponent } from '../ui/icon-base.component';
import { StatusPillComponent } from './status-pill.component';
import { MinistryBadgeComponent } from './ministry-badge.component';

/** Member summary card with avatar, status and ministry. */
@Component({
  selector: 'app-member-card',
  standalone: true,
  imports: [TranslocoModule, AvatarComponent, IconComponent, StatusPillComponent, MinistryBadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      *transloco="let t"
      type="button"
      (click)="clicked.emit()"
      class="surface-card flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition hover:shadow-theme-md"
    >
      <app-avatar [src]="member.photo" [name]="member.name" size="lg" />
      <div class="min-w-0 flex-1">
        <p class="truncate font-semibold text-heading">{{ member.name }}</p>
        <p class="truncate text-sm text-muted">{{ member.email }}</p>
        <div class="mt-2 flex flex-wrap items-center gap-2">
          <app-status-pill [status]="member.status" />
          @if (member.ministry) { <app-ministry-badge [ministry]="member.ministry" /> }
        </div>
      </div>
      <span class="shrink-0 text-muted">
        <app-icon name="chevron-right" [size]="18" [attr.aria-label]="t('common.view')" />
      </span>
    </button>
  `,
})
export class MemberCardComponent {
  @Input({ required: true }) member!: Member;
  @Output() clicked = new EventEmitter<void>();
}
