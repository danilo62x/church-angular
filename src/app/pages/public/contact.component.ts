import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { UiService } from '../../core/services/ui.service';
import { usePageTitle } from '../../core/page-title';
import { IconComponent } from '../../components/ui/icon-base.component';

const CHANNELS = [
  { icon: 'mail', key: 'email', value: 'contato@igrejavidaplena.org' },
  { icon: 'phone', key: 'phone', value: '+55 (11) 4000-1234' },
  { icon: 'map-pin', key: 'address', value: 'Rua das Flores, 120 — São Paulo, SP' },
];

@Component({
  selector: 'app-contact-page',
  standalone: true,
  imports: [FormsModule, TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8" *transloco="let t">
      <div class="mx-auto max-w-2xl text-center">
        <h1 class="text-3xl font-bold text-heading sm:text-4xl">{{ t('contact.title') }}</h1>
        <p class="mt-3 text-muted">{{ t('contact.subtitle') }}</p>
      </div>

      <div class="mt-12 grid gap-8 lg:grid-cols-[1fr_1.4fr]">
        <div class="space-y-4">
          @for (c of channels; track c.key) {
            <div class="surface-card flex items-center gap-4 rounded-2xl border p-5">
              <span class="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                <app-icon [name]="c.icon" [size]="20" />
              </span>
              <div>
                <p class="text-sm font-medium text-heading">{{ t('contact.' + c.key) }}</p>
                <p class="text-sm text-muted">{{ c.value }}</p>
              </div>
            </div>
          }
        </div>

        <form (ngSubmit)="handleSubmit(t, f)" #f="ngForm" class="surface-card space-y-4 rounded-2xl border p-6">
          <div class="grid gap-4 sm:grid-cols-2">
            <div>
              <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('contact.name') }}</label>
              <input required ngModel name="name" [class]="inputClass" />
            </div>
            <div>
              <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('contact.emailLabel') }}</label>
              <input type="email" required ngModel name="email" [class]="inputClass" />
            </div>
          </div>
          <div>
            <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('contact.subject') }}</label>
            <input required ngModel name="subject" [class]="inputClass" />
          </div>
          <div>
            <label class="mb-1.5 block text-sm font-medium text-heading">{{ t('contact.message') }}</label>
            <textarea required ngModel name="message" rows="5" class="focus-ring w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body"></textarea>
          </div>
          <button
            type="submit"
            [disabled]="sent()"
            class="inline-flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600 disabled:opacity-60"
          >
            <app-icon [name]="sent() ? 'check' : 'mail'" [size]="16" />
            {{ sent() ? t('contact.sent') : t('contact.send') }}
          </button>
        </form>
      </div>
    </div>
  `,
})
export class ContactPageComponent {
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);

  readonly channels = CHANNELS;
  readonly inputClass = 'focus-ring h-11 w-full rounded-lg border border-themed bg-transparent px-3.5 text-sm text-body';
  readonly sent = signal(false);

  constructor() {
    usePageTitle('nav.contact');
  }

  handleSubmit(t: (k: string) => string, form: NgForm) {
    this.sent.set(true);
    this.ui.notifySuccess(t('contact.success'));
    form.resetForm();
    setTimeout(() => this.sent.set(false), 3000);
  }
}
