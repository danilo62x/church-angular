import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { AuthService } from '../../core/services/auth.service';
import { UiService } from '../../core/services/ui.service';
import { ChurchService } from '../../core/services/church.service';
import { usePageTitle } from '../../core/page-title';
import { PageHeaderComponent } from '../../components/app/page-header.component';
import { TabsComponent, TabItem } from '../../components/ui/tabs.component';
import { SwitchToggleComponent } from '../../components/ui/switch-toggle.component';
import { AvatarComponent } from '../../components/ui/avatar.component';
import { MinistryBadgeComponent } from '../../components/church/ministry-badge.component';

@Component({
  selector: 'app-settings-page',
  standalone: true,
  imports: [FormsModule, TranslocoModule, PageHeaderComponent, TabsComponent, SwitchToggleComponent, AvatarComponent, MinistryBadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-container *transloco="let t">
      <app-page-header [title]="t('settings.title')" [subtitle]="t('settings.subtitle')" />
      <div class="surface-card rounded-2xl border p-6">
        <app-tabs [tabs]="tabs()" [value]="tab()" (onChange)="tab.set($event)">
          @switch (tab()) {
            @case (0) {
              <div class="max-w-xl space-y-5">
                <div class="flex items-center gap-4">
                  <app-avatar [name]="name" size="xl" />
                  <button type="button" class="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">
                    {{ t('settings.changePhoto') }}
                  </button>
                </div>
                <div>
                  <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.name') }}</label>
                  <input [(ngModel)]="name" [class]="inputClass" />
                </div>
                <div>
                  <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.email') }}</label>
                  <input type="email" [(ngModel)]="email" [class]="inputClass" />
                </div>
                <div class="flex items-center justify-between rounded-lg border border-themed p-4">
                  <div>
                    <p class="text-sm font-medium text-heading">{{ t('settings.darkMode') }}</p>
                    <p class="text-xs text-muted">{{ t('settings.darkModeDesc') }}</p>
                  </div>
                  <app-switch-toggle [checked]="ui.darkMode()" (changed)="ui.setDarkMode($event)" />
                </div>
                <button type="button" (click)="saveProfile(t)" class="h-10 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600">
                  {{ t('common.save') }}
                </button>
              </div>
            }
            @case (1) {
              <div class="max-w-xl space-y-5">
                <div>
                  <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.churchName') }}</label>
                  <input [(ngModel)]="church_" [class]="inputClass" />
                </div>
                <div>
                  <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.cnpj') }}</label>
                  <input [(ngModel)]="cnpj" [class]="inputClass" />
                </div>
                <div>
                  <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('settings.address') }}</label>
                  <input [(ngModel)]="address" [class]="inputClass" />
                </div>
                <button type="button" (click)="ui.notifySuccess(t('settings.saved'))" class="h-10 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600">
                  {{ t('common.save') }}
                </button>
              </div>
            }
            @case (2) {
              <div class="space-y-3">
                @for (m of churchSvc.ministries(); track m.id) {
                  <div class="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-themed p-4">
                    <div class="flex items-center gap-3">
                      <app-ministry-badge [ministry]="m.key" />
                      <div>
                        <p class="text-sm font-medium text-heading">{{ t('settings.ledByLabel', { name: m.leader }) }}</p>
                        <p class="text-xs text-muted">{{ m.description }}</p>
                      </div>
                    </div>
                    <span class="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700 dark:bg-gray-800 dark:text-gray-300">
                      {{ t('settings.membersCount', { count: m.members }) }}
                    </span>
                  </div>
                }
              </div>
            }
            @case (3) {
              <div class="max-w-xl space-y-3">
                <div class="flex items-center justify-between rounded-lg border border-themed p-4">
                  <p class="text-sm font-medium text-heading">{{ t('settings.notif.visitor') }}</p>
                  <app-switch-toggle [checked]="notifVisitor()" (changed)="notifVisitor.set($event)" />
                </div>
                <div class="flex items-center justify-between rounded-lg border border-themed p-4">
                  <p class="text-sm font-medium text-heading">{{ t('settings.notif.birthday') }}</p>
                  <app-switch-toggle [checked]="notifBirthday()" (changed)="notifBirthday.set($event)" />
                </div>
                <div class="flex items-center justify-between rounded-lg border border-themed p-4">
                  <p class="text-sm font-medium text-heading">{{ t('settings.notif.offering') }}</p>
                  <app-switch-toggle [checked]="notifOffering()" (changed)="notifOffering.set($event)" />
                </div>
                <div class="flex items-center justify-between rounded-lg border border-themed p-4">
                  <p class="text-sm font-medium text-heading">{{ t('settings.notif.report') }}</p>
                  <app-switch-toggle [checked]="notifReport()" (changed)="notifReport.set($event)" />
                </div>
              </div>
            }
          }
        </app-tabs>
      </div>
    </ng-container>
  `,
})
export class SettingsPageComponent {
  private auth = inject(AuthService);
  ui = inject(UiService);
  churchSvc = inject(ChurchService);
  private transloco = inject(TranslocoService);
  private lang = signal(this.transloco.getActiveLang());

  readonly tab = signal(0);
  readonly inputClass = 'focus-ring h-11 w-full rounded-lg border border-themed bg-transparent px-3.5 text-sm text-body';

  name = this.auth.user()?.name ?? '';
  email = this.auth.user()?.email ?? '';
  church_ = this.auth.user()?.church ?? 'Igreja Vida Plena';
  cnpj = '12.345.678/0001-90';
  address = 'Rua das Flores, 120 — São Paulo, SP';

  readonly notifVisitor = signal(true);
  readonly notifBirthday = signal(true);
  readonly notifOffering = signal(false);
  readonly notifReport = signal(true);

  readonly tabs = computed<TabItem[]>(() => {
    this.lang();
    const t = (k: string) => this.transloco.translate(k);
    return [
      { label: t('settings.tabs.profile'), icon: 'user' },
      { label: t('settings.tabs.church'), icon: 'church' },
      { label: t('settings.tabs.ministries'), icon: 'users' },
      { label: t('settings.tabs.notifications'), icon: 'bell' },
    ];
  });

  constructor() {
    usePageTitle('appNav.settings');
    this.transloco.langChanges$.subscribe((l) => this.lang.set(l));
  }

  saveProfile(t: (k: string) => string) {
    this.auth.updateProfile({ name: this.name, email: this.email });
    this.ui.notifySuccess(t('settings.saved'));
  }
}
