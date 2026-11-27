import { ChangeDetectionStrategy, Component, Input, inject, signal } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { formatCurrency } from '../../lib/format';

/** Locale-aware currency value for offerings / totals. */
@Component({
  selector: 'app-amount-text',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span [class]="class || 'font-semibold text-heading'">{{ formatted() }}</span>`,
})
export class AmountTextComponent {
  @Input({ required: true }) value!: number;
  @Input() class = '';

  private transloco = inject(TranslocoService);
  private lang = signal(this.transloco.getActiveLang());

  constructor() {
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }

  formatted() {
    return formatCurrency(this.value, this.lang());
  }
}
