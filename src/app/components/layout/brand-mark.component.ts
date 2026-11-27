import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { IconComponent } from '../ui/icon-base.component';

/** The church logo glyph (brand cross). */
@Component({
  selector: 'app-brand-mark',
  standalone: true,
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      class="flex items-center justify-center rounded-xl bg-brand-500 text-white shadow-theme-sm"
      [style.width.px]="size"
      [style.height.px]="size"
    >
      <app-icon name="church" [size]="iconSize" [strokeWidth]="2" />
    </span>
  `,
})
export class BrandMarkComponent {
  @Input() size = 36;
  @Input() iconSize = 18;
}
