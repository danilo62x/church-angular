import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule } from '@jsverse/transloco';
import { IconComponent } from '../ui/icon-base.component';
import { BrandMarkComponent } from './brand-mark.component';

@Component({
  selector: 'app-public-footer',
  standalone: true,
  imports: [RouterLink, TranslocoModule, IconComponent, BrandMarkComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <footer class="border-t border-themed surface-card" *transloco="let t">
      <div class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div class="flex flex-col items-start justify-between gap-8 lg:flex-row">
          <div class="max-w-sm">
            <a routerLink="/" class="flex items-center gap-2.5">
              <app-brand-mark />
              <span class="text-lg font-bold text-heading">{{ t('brand') }}</span>
            </a>
            <p class="mt-4 text-sm text-muted">{{ t('footer.tagline') }}</p>
            <a routerLink="/contato" class="mt-5 inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600">
              <app-icon name="heart" [size]="16" [strokeWidth]="2.2" />
              {{ t('common.visitUs') }}
            </a>
          </div>
          <div class="grid grid-cols-2 gap-x-12 gap-y-2 text-sm sm:grid-cols-3">
            <a routerLink="/eventos" class="text-muted transition hover:text-brand-600">{{ t('nav.events') }}</a>
            <a routerLink="/celulas" class="text-muted transition hover:text-brand-600">{{ t('nav.cells') }}</a>
            <a routerLink="/sobre" class="text-muted transition hover:text-brand-600">{{ t('nav.about') }}</a>
            <a routerLink="/contato" class="text-muted transition hover:text-brand-600">{{ t('nav.contact') }}</a>
            <a routerLink="/login" class="text-muted transition hover:text-brand-600">{{ t('nav.login') }}</a>
            <a href="#" class="text-muted transition hover:text-brand-600">{{ t('footer.privacy') }}</a>
          </div>
        </div>
        <div class="mt-10 flex flex-col items-center justify-between gap-4 border-t border-themed pt-6 sm:flex-row">
          <p class="text-xs text-muted">© {{ year }} {{ t('brand') }}. {{ t('footer.rights') }}</p>
          <div class="flex items-center gap-3">
            @for (icon of socials; track icon) {
              <a [href]="'#'" [attr.aria-label]="icon" class="flex h-9 w-9 items-center justify-center rounded-full border border-themed text-muted transition hover:text-brand-500">
                <app-icon [name]="icon" [size]="16" />
              </a>
            }
          </div>
        </div>
      </div>
    </footer>
  `,
})
export class PublicFooterComponent {
  year = new Date().getFullYear();
  socials = ['globe', 'mail', 'phone'];
}
