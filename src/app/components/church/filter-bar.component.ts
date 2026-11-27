import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoModule } from '@jsverse/transloco';
import { IconComponent } from '../ui/icon-base.component';

export interface SelectConfig {
  value: string;
  placeholder: string;
  options: { value: string; label: string }[];
}

/** Reusable search + select filter row. */
@Component({
  selector: 'app-filter-bar',
  standalone: true,
  imports: [FormsModule, TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-wrap items-center gap-3" *transloco="let t">
      @if (search) {
        <div class="relative min-w-[200px] flex-1">
          <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted">
            <app-icon name="search" [size]="16" />
          </span>
          <input
            [ngModel]="searchValue"
            (ngModelChange)="searchChange.emit($event)"
            [placeholder]="searchPlaceholder || t('common.search')"
            class="focus-ring h-10 w-full rounded-lg border border-themed bg-transparent pl-9 pr-3 text-sm text-body"
          />
        </div>
      }
      @for (s of selects; track $index; let i = $index) {
        <select
          [ngModel]="s.value"
          (ngModelChange)="selectChange.emit({ index: i, value: $event })"
          class="focus-ring h-10 rounded-lg border border-themed bg-transparent px-3 text-sm text-body"
        >
          <option value="">{{ s.placeholder }}</option>
          @for (o of s.options; track o.value) {
            <option [value]="o.value">{{ o.label }}</option>
          }
        </select>
      }
      <ng-content />
      @if (resettable) {
        <button
          type="button"
          (click)="reset.emit()"
          class="focus-ring inline-flex h-10 items-center gap-1.5 rounded-lg border border-themed px-3 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
        >
          <app-icon name="refresh-cw" [size]="15" />
          {{ t('common.clear') }}
        </button>
      }
    </div>
  `,
})
export class FilterBarComponent {
  @Input() search = false;
  @Input() searchValue = '';
  @Input() searchPlaceholder = '';
  @Input() selects: SelectConfig[] = [];
  @Input() resettable = false;

  @Output() searchChange = new EventEmitter<string>();
  @Output() selectChange = new EventEmitter<{ index: number; value: string }>();
  @Output() reset = new EventEmitter<void>();
}
