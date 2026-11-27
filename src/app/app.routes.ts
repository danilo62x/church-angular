import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  // Auth (blank layout) — matched before the layout shells
  { path: 'login', loadComponent: () => import('./pages/public/login.component').then((m) => m.LoginPageComponent) },
  { path: 'registro', loadComponent: () => import('./pages/public/register.component').then((m) => m.RegisterPageComponent) },

  // App (guarded, sidebar layout)
  {
    path: 'app',
    canActivate: [authGuard],
    loadComponent: () => import('./components/layout/app-layout.component').then((m) => m.AppLayoutComponent),
    children: [
      { path: '', pathMatch: 'full', loadComponent: () => import('./pages/app/dashboard.component').then((m) => m.DashboardPageComponent) },
      { path: 'membros', loadComponent: () => import('./pages/app/members.component').then((m) => m.MembersPageComponent) },
      { path: 'celulas', loadComponent: () => import('./pages/app/cells.component').then((m) => m.CellsAdminPageComponent) },
      { path: 'eventos', loadComponent: () => import('./pages/app/events.component').then((m) => m.EventsAdminPageComponent) },
      { path: 'financeiro', loadComponent: () => import('./pages/app/finance.component').then((m) => m.FinancePageComponent) },
      { path: 'escalas', loadComponent: () => import('./pages/app/schedules.component').then((m) => m.SchedulesPageComponent) },
      { path: 'configuracoes', loadComponent: () => import('./pages/app/settings.component').then((m) => m.SettingsPageComponent) },
    ],
  },

  // Public site (navbar + footer)
  {
    path: '',
    loadComponent: () => import('./components/layout/public-layout.component').then((m) => m.PublicLayoutComponent),
    children: [
      { path: '', pathMatch: 'full', loadComponent: () => import('./pages/public/home.component').then((m) => m.HomePageComponent) },
      { path: 'eventos', loadComponent: () => import('./pages/public/events.component').then((m) => m.EventsPageComponent) },
      { path: 'celulas', loadComponent: () => import('./pages/public/cells.component').then((m) => m.CellsPageComponent) },
      { path: 'sobre', loadComponent: () => import('./pages/public/about.component').then((m) => m.AboutPageComponent) },
      { path: 'contato', loadComponent: () => import('./pages/public/contact.component').then((m) => m.ContactPageComponent) },
    ],
  },

  // 404
  { path: '**', loadComponent: () => import('./pages/public/not-found.component').then((m) => m.NotFoundPageComponent) },
];
