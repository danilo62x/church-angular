import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule } from '@jsverse/transloco';
import { usePageTitle } from '../../core/page-title';
import { IconComponent } from '../../components/ui/icon-base.component';
import { AvatarComponent } from '../../components/ui/avatar.component';

const VALUES = [
  { icon: 'cross', key: 'faith' },
  { icon: 'hand-heart', key: 'love' },
  { icon: 'users', key: 'community' },
  { icon: 'book-open', key: 'word' },
];

// Curated Unsplash people IDs para a equipe pastoral (verificados).
const _P = ['1500648767791-00dcc994a43e', '1494790108377-be9c29b29330', '1507003211169-0a1dd7228f2d', '1438761681033-6461ffad8d80'];
const _av = (i: number) => `https://images.unsplash.com/photo-${_P[i]}?w=160&h=160&fit=crop&q=70&auto=format`;
const TEAM = [
  { name: 'Pr. Daniel Moraes', roleKey: 'seniorPastor', seed: 'p1', avatar: _av(0) },
  { name: 'Pra. Sofia Moraes', roleKey: 'pastor', seed: 'p2', avatar: _av(1) },
  { name: 'Marta Andrade', roleKey: 'secretary', seed: 'p3', avatar: _av(2) },
  { name: 'Bruno Teixeira', roleKey: 'worship', seed: 'p4', avatar: _av(3) },
];

@Component({
  selector: 'app-about-page',
  standalone: true,
  imports: [RouterLink, TranslocoModule, IconComponent, AvatarComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div *transloco="let t">
      <section class="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6 lg:px-8">
        <h1 class="text-3xl font-bold text-heading sm:text-4xl">{{ t('about.title') }}</h1>
        <p class="mx-auto mt-4 max-w-2xl text-lg text-muted">{{ t('about.lead') }}</p>
      </section>

      <section class="mx-auto max-w-6xl px-4 pb-8 sm:px-6 lg:px-8">
        <div class="grid gap-6 md:grid-cols-2">
          <div class="surface-card rounded-2xl border p-8">
            <span class="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
              <app-icon name="target" [size]="22" />
            </span>
            <h2 class="mt-5 text-xl font-bold text-heading">{{ t('about.missionTitle') }}</h2>
            <p class="mt-2 text-muted">{{ t('about.missionText') }}</p>
          </div>
          <div class="surface-card rounded-2xl border p-8">
            <span class="flex h-12 w-12 items-center justify-center rounded-xl bg-success-50 text-success-600 dark:bg-success-500/15">
              <app-icon name="eye" [size]="22" />
            </span>
            <h2 class="mt-5 text-xl font-bold text-heading">{{ t('about.visionTitle') }}</h2>
            <p class="mt-2 text-muted">{{ t('about.visionText') }}</p>
          </div>
        </div>
      </section>

      <section class="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <h2 class="text-center text-2xl font-bold text-heading sm:text-3xl">{{ t('about.valuesTitle') }}</h2>
        <div class="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          @for (v of values; track v.key) {
            <div class="surface-card rounded-2xl border p-6 text-center">
              <span class="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                <app-icon [name]="v.icon" [size]="22" />
              </span>
              <h3 class="mt-4 font-semibold text-heading">{{ t('about.values.' + v.key + '.title') }}</h3>
              <p class="mt-1 text-sm text-muted">{{ t('about.values.' + v.key + '.text') }}</p>
            </div>
          }
        </div>
      </section>

      <section class="bg-gray-50/60 dark:bg-white/[0.02]">
        <div class="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
          <h2 class="text-center text-2xl font-bold text-heading sm:text-3xl">{{ t('about.teamTitle') }}</h2>
          <div class="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            @for (p of team; track p.name) {
              <div class="surface-card flex flex-col items-center rounded-2xl border p-6 text-center">
                <app-avatar [src]="p.avatar" [name]="p.name" size="xl" />
                <p class="mt-4 font-semibold text-heading">{{ p.name }}</p>
                <p class="text-sm text-muted">{{ t('about.roles.' + p.roleKey) }}</p>
              </div>
            }
          </div>
        </div>
      </section>

      <section class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div class="overflow-hidden rounded-3xl bg-brand-500 px-8 py-14 text-center text-white">
          <h2 class="text-3xl font-bold sm:text-4xl">{{ t('about.ctaTitle') }}</h2>
          <p class="mx-auto mt-3 max-w-xl text-white/80">{{ t('about.ctaText') }}</p>
          <a routerLink="/contato" class="mt-8 inline-flex h-12 items-center gap-2 rounded-lg bg-white px-7 text-sm font-semibold text-brand-600 transition hover:bg-brand-50">
            <app-icon name="heart" [size]="18" [strokeWidth]="2.2" />
            {{ t('common.visitUs') }}
          </a>
        </div>
      </section>
    </div>
  `,
})
export class AboutPageComponent {
  readonly values = VALUES;
  readonly team = TEAM;

  constructor() {
    usePageTitle('about.title');
  }
}
