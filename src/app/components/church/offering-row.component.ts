import { ChangeDetectionStrategy, Component, Input, inject, signal } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { OFFERING_META, type Offering } from '../../data/types';
import { formatDate } from '../../lib/format';
import { AvatarComponent } from '../ui/avatar.component';
import { AmountTextComponent } from './amount-text.component';

/** Compact offering list row (dashboard + finance summary). */
@Component({
  selector: 'app-offering-row',
  standalone: true,
  imports: [TranslocoModule, AvatarComponent, AmountTextComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex items-center gap-3 py-3" *transloco="let t">
      <app-avatar [name]="offering.memberName" size="sm" />
      <div class="min-w-0 flex-1">
        <p class="truncate text-sm font-medium text-heading">{{ offering.memberName }}</p>
        <p class="flex items-center gap-1.5 text-xs text-muted">
          <span class="inline-block h-2 w-2 rounded-full" [style.backgroundColor]="color"></span>
          {{ t('offeringType.' + offering.type) }} · {{ t('payment.' + offering.method) }}
        </p>
      </div>
      <div class="flex flex-col items-end gap-0.5">
        <app-amount-text [value]="offering.amount" class="text-sm font-semibold text-heading" />
        <span class="text-[11px] text-muted">{{ date(offering.date) }}</span>
      </div>
    </div>
  `,
})
export class OfferingRowComponent {
  @Input({ required: true }) offering!: Offering;

  private transloco = inject(TranslocoService);
  private lang = signal(this.transloco.getActiveLang());

  constructor() {
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }

  get color() {
    return OFFERING_META[this.offering.type].color;
  }
  date(v: string) {
    return formatDate(v, this.lang());
  }
}
