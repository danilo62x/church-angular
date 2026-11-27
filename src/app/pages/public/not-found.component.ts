import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule } from '@jsverse/transloco';
import { setLiteralTitle } from '../../core/page-title';
import { IconComponent } from '../../components/ui/icon-base.component';
import { BrandMarkComponent } from '../../components/layout/brand-mark.component';

@Component({
  selector: 'app-not-found-page',
  standalone: true,
  imports: [RouterLink, TranslocoModule, IconComponent, BrandMarkComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex min-h-screen flex-col items-center justify-center px-4 text-center" style="background-color: var(--tx-body-bg)" *transloco="let t">
      <app-brand-mark [size]="56" [iconSize]="28" />
      <p class="mt-8 text-7xl font-bold text-brand-500">404</p>
      <h1 class="mt-4 text-2xl font-bold text-heading">{{ t('notFound.title') }}</h1>
      <p class="mt-2 max-w-md text-sm text-muted">{{ t('notFound.desc') }}</p>
      <div class="mt-8 flex gap-3">
        <a routerLink="/" class="inline-flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600">
          <app-icon name="home" [size]="16" />
          {{ t('notFound.home') }}
        </a>
        <a routerLink="/eventos" class="inline-flex h-11 items-center gap-2 rounded-lg border border-themed px-5 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800">
          {{ t('nav.events') }}
        </a>
      </div>
    </div>
  `,
})
export class NotFoundPageComponent {
  constructor() {
    setLiteralTitle('404');
  }
}
