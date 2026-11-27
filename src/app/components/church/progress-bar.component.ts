import { ChangeDetectionStrategy, Component, Input, computed, signal } from '@angular/core';

type Color = 'brand' | 'success' | 'warning';

const FILL: Record<Color, string> = {
  brand: 'bg-brand-500',
  success: 'bg-success-500',
  warning: 'bg-warning-500',
};

/** Generic 0..100 progress bar (budget / project completion). */
@Component({
  selector: 'app-progress-bar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div [class]="'w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800 ' + (height === 'sm' ? 'h-1.5' : 'h-2')">
      <div [class]="'h-full rounded-full transition-all ' + fillClass()" [style.width.%]="pct()"></div>
    </div>
  `,
})
export class ProgressBarComponent {
  @Input() set value(v: number) {
    this._value.set(v);
  }
  private _value = signal(0);
  @Input() set color(v: Color) {
    this._color.set(v);
  }
  private _color = signal<Color>('brand');
  @Input() height: 'sm' | 'md' = 'md';

  readonly pct = computed(() => Math.min(100, Math.max(0, this._value())));
  readonly fillClass = computed(() => FILL[this._color()]);
}
