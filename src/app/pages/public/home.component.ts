import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink, Router } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { ChurchService } from '../../core/services/church.service';
import { upcomingEvents } from '../../data/query';
import { MINISTRY_META } from '../../data/types';
import { SERVICE_TIMES, TESTIMONIALS } from '../../data/mock';
import { formatDate, formatTime } from '../../lib/format';
import { usePageTitle } from '../../core/page-title';
import { IconComponent } from '../../components/ui/icon-base.component';
import { AvatarComponent } from '../../components/ui/avatar.component';
import { EventCardComponent } from '../../components/church/event-card.component';
import { CellGroupCardComponent } from '../../components/church/cell-group-card.component';

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [RouterLink, TranslocoModule, IconComponent, AvatarComponent, EventCardComponent, CellGroupCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div *transloco="let t">
      <!-- Hero -->
      <section class="relative overflow-hidden">
        <div class="absolute inset-0 -z-10 bg-gradient-to-br from-brand-50 via-white to-success-50/40 dark:from-brand-500/10 dark:via-gray-dark dark:to-success-500/5"></div>
        <div class="mx-auto grid max-w-7xl items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:py-28 lg:px-8">
          <div>
            <span class="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-600 dark:bg-brand-500/15">
              <app-icon name="cross" [size]="14" />
              {{ t('home.badge') }}
            </span>
            <h1 class="mt-5 text-4xl font-bold leading-tight text-heading sm:text-5xl">{{ t('home.heroTitle') }}</h1>
            <p class="mt-5 text-lg text-muted">{{ t('home.heroSubtitle') }}</p>
            <div class="mt-8 flex flex-wrap gap-3">
              <a routerLink="/contato" class="inline-flex h-12 items-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-semibold text-white transition hover:bg-brand-600">
                <app-icon name="heart" [size]="18" [strokeWidth]="2.2" />
                {{ t('home.ctaVisit') }}
              </a>
              <a routerLink="/eventos" class="inline-flex h-12 items-center gap-2 rounded-lg border border-themed px-6 text-sm font-semibold text-body transition hover:bg-white dark:hover:bg-gray-800">
                {{ t('home.exploreEvents') }}
                <app-icon name="arrow-right" [size]="16" />
              </a>
            </div>
          </div>
          <div class="relative">
            <img src="https://images.unsplash.com/photo-1438032005730-c779502df39b?w=720&h=560&fit=crop&q=70&auto=format" alt="" class="w-full rounded-3xl object-cover shadow-theme-xl" loading="lazy" />
          </div>
        </div>
      </section>

      <!-- Service times -->
      <section class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div class="text-center">
          <h2 class="text-2xl font-bold text-heading sm:text-3xl">{{ t('home.servicesTitle') }}</h2>
          <p class="mt-2 text-muted">{{ t('home.servicesSubtitle') }}</p>
        </div>
        <div class="mt-10 grid grid-cols-2 gap-5 lg:grid-cols-4">
          @for (s of serviceTimes; track $index) {
            <div class="surface-card rounded-2xl border p-6 text-center">
              <span class="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                <app-icon name="church" [size]="22" />
              </span>
              <p class="mt-4 text-sm font-medium text-muted">{{ t('weekDays.' + s.day) }}</p>
              <p class="text-2xl font-bold text-heading">{{ s.time }}</p>
              <p class="mt-1 text-sm text-muted">{{ s.title }}</p>
            </div>
          }
        </div>
      </section>

      <!-- Upcoming events -->
      <section class="bg-gray-50/60 dark:bg-white/[0.02]">
        <div class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div class="flex items-end justify-between">
            <div>
              <h2 class="text-2xl font-bold text-heading sm:text-3xl">{{ t('home.eventsTitle') }}</h2>
              <p class="mt-2 text-muted">{{ t('home.eventsSubtitle') }}</p>
            </div>
            <a routerLink="/eventos" class="hidden text-sm font-medium text-brand-600 hover:text-brand-700 sm:block">{{ t('common.viewAll') }}</a>
          </div>
          <div class="mt-8 grid gap-5">
            @for (e of upcoming(); track e.id) {
              <app-event-card [event]="e" (clicked)="router.navigate(['/eventos'])" />
            }
          </div>
        </div>
      </section>

      <!-- Ministries -->
      <section class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 class="text-center text-2xl font-bold text-heading sm:text-3xl">{{ t('home.ministriesTitle') }}</h2>
        <p class="mt-2 text-center text-muted">{{ t('home.ministriesSubtitle') }}</p>
        <div class="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          @for (m of church.ministries(); track m.id) {
            <div class="surface-card rounded-2xl border p-6">
              <span class="flex h-12 w-12 items-center justify-center rounded-xl text-white" [style.backgroundColor]="meta(m.key).color">
                <app-icon [name]="meta(m.key).icon" [size]="22" />
              </span>
              <h3 class="mt-4 text-lg font-semibold text-heading">{{ t('ministries.' + m.key) }}</h3>
              <p class="mt-1 text-sm text-muted">{{ m.description }}</p>
              <p class="mt-3 text-xs text-muted">{{ t('home.ledBy', { name: m.leader }) }}</p>
            </div>
          }
        </div>
      </section>

      <!-- Cells -->
      <section class="bg-gray-50/60 dark:bg-white/[0.02]">
        <div class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div class="flex items-end justify-between">
            <div>
              <h2 class="text-2xl font-bold text-heading sm:text-3xl">{{ t('home.cellsTitle') }}</h2>
              <p class="mt-2 text-muted">{{ t('home.cellsSubtitle') }}</p>
            </div>
            <a routerLink="/celulas" class="hidden text-sm font-medium text-brand-600 hover:text-brand-700 sm:block">{{ t('common.viewAll') }}</a>
          </div>
          <div class="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            @for (c of featuredCells(); track c.id) {
              <app-cell-group-card [cell]="c" (clicked)="router.navigate(['/celulas'])" />
            }
          </div>
        </div>
      </section>

      <!-- Word / highlight -->
      <section class="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6 lg:px-8">
        <app-icon name="quote" [size]="36" class="mx-auto text-brand-200 dark:text-brand-500/40" />
        <blockquote class="mt-5 text-2xl font-semibold leading-relaxed text-heading">{{ t('home.verse') }}</blockquote>
        <p class="mt-4 text-sm font-medium text-brand-600">{{ t('home.verseRef') }}</p>
      </section>

      <!-- Testimonials -->
      <section class="bg-gray-50/60 dark:bg-white/[0.02]">
        <div class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <h2 class="text-center text-2xl font-bold text-heading sm:text-3xl">{{ t('home.testimonialsTitle') }}</h2>
          <div class="mt-10 grid gap-6 md:grid-cols-3">
            @for (tm of testimonials; track tm.id) {
              <figure class="surface-card rounded-2xl border p-6">
                <app-icon name="quote" [size]="28" class="text-brand-200 dark:text-brand-500/40" />
                <blockquote class="mt-3 text-sm text-body">{{ t(tm.quoteKey) }}</blockquote>
                <figcaption class="mt-5 flex items-center gap-3">
                  <app-avatar [src]="tm.avatar" [name]="tm.name" size="sm" />
                  <div>
                    <p class="text-sm font-medium text-heading">{{ tm.name }}</p>
                    <p class="text-xs text-muted">
                      {{ tm.roleKey === 'visitante' ? t('memberStatus.visitante') : t('ministries.' + tm.roleKey) }}
                    </p>
                  </div>
                </figcaption>
              </figure>
            }
          </div>
        </div>
      </section>

      <!-- CTA -->
      <section class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div class="overflow-hidden rounded-3xl bg-brand-500 px-8 py-14 text-center text-white">
          <h2 class="text-3xl font-bold sm:text-4xl">{{ t('home.ctaTitle') }}</h2>
          <p class="mx-auto mt-3 max-w-xl text-white/80">{{ t('home.ctaSubtitle') }}</p>
          <div class="mt-8 flex flex-wrap justify-center gap-3">
            <a routerLink="/contato" class="inline-flex h-12 items-center gap-2 rounded-lg bg-white px-7 text-sm font-semibold text-brand-600 transition hover:bg-brand-50">
              <app-icon name="heart" [size]="18" [strokeWidth]="2.2" />
              {{ t('home.ctaVisit') }}
            </a>
            <a routerLink="/registro" class="inline-flex h-12 items-center gap-2 rounded-lg border border-white/40 px-7 text-sm font-semibold text-white transition hover:bg-white/10">
              {{ t('home.ctaMember') }}
            </a>
          </div>
          @if (upcoming()[0]; as next) {
            <p class="mt-6 text-xs text-white/60">
              {{ t('home.nextEvent', { event: next.title, date: date(next.date) + ' · ' + time(next.date) }) }}
            </p>
          }
        </div>
      </section>
    </div>
  `,
})
export class HomePageComponent {
  church = inject(ChurchService);
  router = inject(Router);
  private transloco = inject(TranslocoService);
  private lang = signal(this.transloco.getActiveLang());

  readonly serviceTimes = SERVICE_TIMES;
  readonly testimonials = TESTIMONIALS;

  readonly upcoming = computed(() => upcomingEvents(this.church.events(), 3));
  readonly featuredCells = computed(() => this.church.cellGroups().slice(0, 3));

  constructor() {
    usePageTitle();
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }

  meta(key: keyof typeof MINISTRY_META) {
    return MINISTRY_META[key];
  }
  date(v: string) {
    return formatDate(v, this.lang());
  }
  time(v: string) {
    return formatTime(v, this.lang());
  }
}
