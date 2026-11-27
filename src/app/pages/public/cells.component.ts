import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { ChurchService } from '../../core/services/church.service';
import { cellRegions, filterCells } from '../../data/query';
import { WEEK_DAYS, type CellGroup } from '../../data/types';
import { usePageTitle } from '../../core/page-title';
import { CellGroupCardComponent } from '../../components/church/cell-group-card.component';
import { ModalComponent } from '../../components/ui/modal.component';
import { EmptyStateComponent } from '../../components/ui/empty-state.component';
import { IconComponent } from '../../components/ui/icon-base.component';

@Component({
  selector: 'app-cells-public-page',
  standalone: true,
  imports: [FormsModule, TranslocoModule, CellGroupCardComponent, ModalComponent, EmptyStateComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8" *transloco="let t">
      <div class="text-center">
        <span class="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-600 dark:bg-brand-500/15">
          <app-icon name="home" [size]="14" />
          {{ t('cellsPublic.badge') }}
        </span>
        <h1 class="mt-4 text-3xl font-bold text-heading sm:text-4xl">{{ t('cellsPublic.title') }}</h1>
        <p class="mx-auto mt-3 max-w-2xl text-muted">{{ t('cellsPublic.subtitle') }}</p>
      </div>

      <div class="mt-8 flex flex-wrap items-center justify-center gap-3">
        <div class="relative min-w-[220px] flex-1 sm:max-w-xs">
          <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted">
            <app-icon name="search" [size]="16" />
          </span>
          <input
            [ngModel]="query()"
            (ngModelChange)="query.set($event)"
            [placeholder]="t('cellsPublic.searchPlaceholder')"
            class="focus-ring h-10 w-full rounded-lg border border-themed bg-transparent pl-9 pr-3 text-sm text-body"
          />
        </div>
        <select [ngModel]="region()" (ngModelChange)="region.set($event)" class="focus-ring h-10 rounded-lg border border-themed bg-transparent px-3 text-sm text-body">
          <option value="">{{ t('cellsPublic.allRegions') }}</option>
          @for (r of regions(); track r) { <option [value]="r">{{ r }}</option> }
        </select>
        <select [ngModel]="day()" (ngModelChange)="day.set($event)" class="focus-ring h-10 rounded-lg border border-themed bg-transparent px-3 text-sm text-body">
          <option value="">{{ t('cellsPublic.allDays') }}</option>
          @for (d of weekDays; track d) { <option [value]="d">{{ t('weekDays.' + d) }}</option> }
        </select>
      </div>

      <div class="mt-8">
        @if (list().length === 0) {
          <app-empty-state icon="home" [title]="t('cellsPublic.emptyTitle')" [description]="t('cellsPublic.emptyDesc')" />
        } @else {
          <div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            @for (c of list(); track c.id) {
              <app-cell-group-card [cell]="c" (clicked)="selected.set(c)" />
            }
          </div>
        }
      </div>

      <app-modal [open]="selected() !== null" (closed)="selected.set(null)" [title]="selected()?.name">
        @if (selected(); as s) {
          <dl class="space-y-3 text-sm">
            <div class="flex items-center gap-3 rounded-xl border border-themed p-3">
              <app-icon name="user" [size]="18" class="text-brand-500" />
              <div><dt class="text-xs text-muted">{{ t('cells.leader') }}</dt><dd class="text-sm font-medium text-heading">{{ s.leader }}</dd></div>
            </div>
            <div class="flex items-center gap-3 rounded-xl border border-themed p-3">
              <app-icon name="calendar" [size]="18" class="text-brand-500" />
              <div><dt class="text-xs text-muted">{{ t('cells.meeting') }}</dt><dd class="text-sm font-medium text-heading">{{ t('weekDays.' + s.day) }} · {{ s.time }}</dd></div>
            </div>
            <div class="flex items-center gap-3 rounded-xl border border-themed p-3">
              <app-icon name="map-pin" [size]="18" class="text-brand-500" />
              <div><dt class="text-xs text-muted">{{ t('cells.region') }}</dt><dd class="text-sm font-medium text-heading">{{ s.region }}</dd></div>
            </div>
            <div class="flex items-center gap-3 rounded-xl border border-themed p-3">
              <app-icon name="home" [size]="18" class="text-brand-500" />
              <div><dt class="text-xs text-muted">{{ t('cells.address') }}</dt><dd class="text-sm font-medium text-heading">{{ s.address }}</dd></div>
            </div>
            <div class="flex items-center gap-3 rounded-xl border border-themed p-3">
              <app-icon name="users" [size]="18" class="text-brand-500" />
              <div><dt class="text-xs text-muted">{{ t('cells.membersLabel') }}</dt><dd class="text-sm font-medium text-heading">{{ t('cells.membersCount', { count: s.memberCount }) }}</dd></div>
            </div>
          </dl>
        }
      </app-modal>
    </div>
  `,
})
export class CellsPageComponent {
  private church = inject(ChurchService);
  private transloco = inject(TranslocoService);

  readonly weekDays = WEEK_DAYS;
  readonly query = signal('');
  readonly region = signal('');
  readonly day = signal('');
  readonly selected = signal<CellGroup | null>(null);

  readonly regions = computed(() => cellRegions(this.church.cellGroups()));
  readonly list = computed(() =>
    filterCells(this.church.cellGroups(), { query: this.query(), region: this.region(), day: this.day() })
  );

  constructor() {
    usePageTitle('cellsPublic.title');
  }
}
