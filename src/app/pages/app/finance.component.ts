import { ChangeDetectionStrategy, Component, TemplateRef, ViewChild, computed, inject, signal } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import type { ApexOptions } from 'apexcharts';
import { ChurchService } from '../../core/services/church.service';
import { UiService } from '../../core/services/ui.service';
import { filterOfferings, offeringsByType, offeringsTotal } from '../../data/query';
import { OFFERING_META, OFFERING_TYPES, type Offering, type OfferingType, type PaymentMethod } from '../../data/types';
import { formatCurrency, formatDate } from '../../lib/format';
import { usePageTitle } from '../../core/page-title';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { FilterBarComponent, SelectConfig } from '../../components/church/filter-bar.component';
import { DataTableComponent, DataColumn } from '../../components/ui/data-table.component';
import { ModalComponent } from '../../components/ui/modal.component';
import { FormFieldComponent } from '../../components/ui/form-field.component';
import { ApexChartComponent } from '../../components/ui/apex-chart.component';
import { AvatarComponent } from '../../components/ui/avatar.component';
import { BadgeComponent } from '../../components/ui/badge.component';
import { IconComponent } from '../../components/ui/icon-base.component';

const METHODS: PaymentMethod[] = ['pix', 'card', 'cash', 'transfer'];

@Component({
  selector: 'app-finance-page',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslocoModule,
    PageHeaderComponent,
    FilterBarComponent,
    DataTableComponent,
    ModalComponent,
    FormFieldComponent,
    ApexChartComponent,
    AvatarComponent,
    BadgeComponent,
    IconComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('financeAdmin.title')" [subtitle]="t('financeAdmin.subtitle')" [hasAction]="true">
        <button type="button" (click)="creating.set(true)" class="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600">
          <app-icon name="plus" [size]="16" /> {{ t('financeAdmin.new') }}
        </button>
      </app-page-header>

      <!-- Summary by type + period -->
      <div class="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div class="surface-card rounded-2xl border p-5 lg:col-span-2">
          <div class="flex items-center justify-between">
            <h3 class="text-base font-semibold text-heading">{{ t('financeAdmin.summaryTitle') }}</h3>
            <span class="text-sm font-bold text-brand-600">{{ money(total()) }}</span>
          </div>
          <div class="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            @for (tp of offeringTypes; track tp) {
              <div class="rounded-xl border border-themed p-4">
                <span class="flex items-center gap-1.5 text-xs font-medium text-muted">
                  <span class="h-2 w-2 rounded-full" [style.backgroundColor]="metaColor(tp)"></span>
                  {{ t('offeringType.' + tp) }}
                </span>
                <p class="mt-2 text-lg font-bold text-heading">{{ money(amountOf(tp)) }}</p>
              </div>
            }
          </div>
        </div>
        <div class="surface-card rounded-2xl border p-5">
          <h3 class="text-base font-semibold text-heading">{{ t('financeAdmin.byTypeTitle') }}</h3>
          <div class="mt-2">
            @if (breakdown().length > 0) {
              <app-apex-chart type="donut" [height]="240" [series]="donutSeries()" [options]="donutOptions()" />
            } @else {
              <p class="py-10 text-center text-sm text-muted">{{ t('common.noResults') }}</p>
            }
          </div>
        </div>
      </div>

      <div class="my-5">
        <app-filter-bar
          [search]="true"
          [searchValue]="church.offeringFilters().query ?? ''"
          [searchPlaceholder]="t('financeAdmin.searchPlaceholder')"
          [selects]="selects()"
          [resettable]="true"
          (searchChange)="church.setOfferingFilters({ query: $event })"
          (selectChange)="onSelect($event)"
          (reset)="church.resetOfferingFilters()"
        />
      </div>

      <app-data-table [columns]="columns()" [data]="filtered()" [pageSize]="10" [searchable]="false" />

      <!-- New offering modal -->
      <app-modal [open]="creating()" (closed)="creating.set(false)" [title]="t('financeAdmin.new')">
        <form [formGroup]="form" (ngSubmit)="save(t)" class="space-y-4">
          <app-form-field [control]="ctrl('memberName')" name="memberName" [label]="t('financeAdmin.form.member')" placeholder="Nome do membro" [errorText]="t('common.required')" />
          <div class="grid gap-4 sm:grid-cols-2">
            <app-form-field [control]="ctrl('type')" name="type" control-type="select" [label]="t('financeAdmin.form.type')">
              @for (tp of offeringTypes; track tp) { <option [value]="tp">{{ t('offeringType.' + tp) }}</option> }
            </app-form-field>
            <app-form-field [control]="ctrl('method')" name="method" control-type="select" [label]="t('financeAdmin.form.method')">
              @for (mm of methods; track mm) { <option [value]="mm">{{ t('payment.' + mm) }}</option> }
            </app-form-field>
          </div>
          <app-form-field [control]="ctrl('amount')" name="amount" type="number" [label]="t('financeAdmin.form.amount')" placeholder="0,00" [errorText]="t('common.positive')" />
          <div class="flex justify-end gap-2 pt-2">
            <button type="button" (click)="creating.set(false)" class="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800">
              {{ t('common.cancel') }}
            </button>
            <button type="submit" class="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-600">
              {{ t('common.save') }}
            </button>
          </div>
        </form>
      </app-modal>

      <ng-template #memberCell let-o>
        <div class="flex items-center gap-3">
          <app-avatar [name]="o.memberName" size="sm" />
          <span class="font-medium text-heading">{{ o.memberName }}</span>
        </div>
      </ng-template>
      <ng-template #typeCell let-o>
        <span class="inline-flex items-center gap-1.5 text-sm text-body">
          <span class="h-2 w-2 rounded-full" [style.backgroundColor]="metaColor(o.type)"></span>
          {{ t('offeringType.' + o.type) }}
        </span>
      </ng-template>
      <ng-template #amountCell let-o><span class="font-semibold text-heading">{{ money(o.amount) }}</span></ng-template>
      <ng-template #methodCell let-o><app-badge color="gray">{{ t('payment.' + o.method) }}</app-badge></ng-template>
      <ng-template #dateCell let-o><span class="text-muted">{{ date(o.date) }}</span></ng-template>
    </ng-container>
  `,
})
export class FinancePageComponent {
  church = inject(ChurchService);
  private ui = inject(UiService);
  private fb = inject(FormBuilder);
  private transloco = inject(TranslocoService);
  private lang = signal(this.transloco.getActiveLang());

  readonly offeringTypes = OFFERING_TYPES;
  readonly methods = METHODS;
  readonly creating = signal(false);

  readonly filtered = computed(() => filterOfferings(this.church.offerings(), this.church.offeringFilters()));
  readonly breakdown = computed(() => offeringsByType(this.filtered()));
  readonly total = computed(() => offeringsTotal(this.filtered()));
  readonly donutSeries = computed(() => this.breakdown().map((b) => b.amount));

  readonly form: FormGroup = this.fb.group({
    memberName: ['', [Validators.required]],
    type: ['dizimo'],
    amount: ['', [Validators.required, Validators.min(0.01)]],
    method: ['pix'],
  });

  @ViewChild('memberCell', { static: true }) memberCell!: TemplateRef<{ $implicit: Offering }>;
  @ViewChild('typeCell', { static: true }) typeCell!: TemplateRef<{ $implicit: Offering }>;
  @ViewChild('amountCell', { static: true }) amountCell!: TemplateRef<{ $implicit: Offering }>;
  @ViewChild('methodCell', { static: true }) methodCell!: TemplateRef<{ $implicit: Offering }>;
  @ViewChild('dateCell', { static: true }) dateCell!: TemplateRef<{ $implicit: Offering }>;

  readonly columns = computed<DataColumn<Offering>[]>(() => {
    this.lang();
    const t = (k: string) => this.transloco.translate(k);
    return [
      { key: 'memberName', header: t('financeAdmin.columns.member'), cell: this.memberCell },
      { key: 'type', header: t('financeAdmin.columns.type'), cell: this.typeCell },
      { key: 'amount', header: t('financeAdmin.columns.amount'), cell: this.amountCell },
      { key: 'method', header: t('financeAdmin.columns.method'), cell: this.methodCell },
      { key: 'date', header: t('financeAdmin.columns.date'), cell: this.dateCell },
    ];
  });

  readonly donutOptions = computed<ApexOptions>(() => {
    const lang = this.lang();
    const t = (k: string) => this.transloco.translate(k);
    const b = this.breakdown();
    return {
      labels: b.map((x) => t('offeringType.' + x.type)),
      colors: b.map((x) => OFFERING_META[x.type].color),
      legend: { position: 'bottom' },
      plotOptions: { pie: { donut: { size: '68%' } } },
      tooltip: { y: { formatter: (v: number) => formatCurrency(v, lang) } },
    };
  });

  readonly selects = computed<SelectConfig[]>(() => {
    this.lang();
    const t = (k: string) => this.transloco.translate(k);
    const f = this.church.offeringFilters();
    return [
      {
        value: f.type ?? '',
        placeholder: t('financeAdmin.allTypes'),
        options: OFFERING_TYPES.map((tp) => ({ value: tp, label: t('offeringType.' + tp) })),
      },
      {
        value: f.period && f.period !== 'all' ? f.period : '',
        placeholder: t('financeAdmin.allPeriods'),
        options: [
          { value: '30', label: t('financeAdmin.last30') },
          { value: '90', label: t('financeAdmin.last90') },
          { value: '365', label: t('financeAdmin.lastYear') },
        ],
      },
    ];
  });

  constructor() {
    usePageTitle('financeAdmin.title');
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }

  ctrl(name: string): FormControl {
    return this.form.get(name) as FormControl;
  }
  money(v: number) {
    return formatCurrency(v, this.lang());
  }
  date(v: string) {
    return formatDate(v, this.lang());
  }
  metaColor(tp: OfferingType) {
    return OFFERING_META[tp].color;
  }
  amountOf(tp: OfferingType) {
    return this.breakdown().find((b) => b.type === tp)?.amount ?? 0;
  }

  onSelect(e: { index: number; value: string }) {
    if (e.index === 0) this.church.setOfferingFilters({ type: e.value as OfferingType | '' });
    else this.church.setOfferingFilters({ period: (e.value || 'all') as '30' | '90' | '365' | 'all' });
  }

  save(t: (k: string) => string) {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.value;
    this.church.addOffering({
      memberId: null,
      memberName: v.memberName,
      type: v.type,
      amount: Number(v.amount),
      date: new Date().toISOString().slice(0, 10),
      method: v.method,
    });
    this.ui.notifySuccess(t('financeAdmin.created'));
    this.form.reset({ memberName: '', type: 'dizimo', amount: '', method: 'pix' });
    this.creating.set(false);
  }
}
