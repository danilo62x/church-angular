import { ChangeDetectionStrategy, Component, EventEmitter, HostListener, Input, Output } from '@angular/core';
import { IconComponent } from './icon-base.component';

/** Slide-in side panel (used for donor detail / donation detail). */
@Component({
  selector: 'app-drawer',
  standalone: true,
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (open) {
      <div class="fixed inset-0 z-[80]" [attr.aria-hidden]="!open">
        <div class="absolute inset-0 bg-gray-900/50 transition-opacity" (click)="closed.emit()"></div>
        <aside
          [class]="
            'surface-card absolute top-0 flex h-full w-full ' + width + ' flex-col shadow-theme-xl transition-transform duration-300 ' +
            (side === 'right' ? 'right-0 border-l' : 'left-0 border-r')
          "
          role="dialog"
          [attr.aria-label]="title"
        >
          <header class="flex items-center justify-between border-b border-themed px-5 py-4">
            <h2 class="text-base font-semibold text-heading">{{ title }}</h2>
            <button
              type="button"
              (click)="closed.emit()"
              class="flex h-9 w-9 items-center justify-center rounded-full text-muted hover:text-heading"
              aria-label="Fechar"
            >
              <app-icon name="x" [size]="20" />
            </button>
          </header>
          <div class="flex-1 overflow-y-auto px-5 py-5"><ng-content /></div>
          @if (hasFooter) {
            <footer class="border-t border-themed px-5 py-4"><ng-content select="[drawerFooter]" /></footer>
          }
        </aside>
      </div>
    }
  `,
})
export class DrawerComponent {
  @Input() open = false;
  @Input() title?: string;
  @Input() side: 'left' | 'right' = 'right';
  @Input() width = 'max-w-md';
  @Input() hasFooter = false;
  @Output() closed = new EventEmitter<void>();

  @HostListener('document:keydown.escape')
  onEsc() {
    if (this.open) this.closed.emit();
  }
}
