import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'leads' },
  {
    path: 'leads',
    loadComponent: () =>
      import('./feature/leads/components/leads-page/leads-page.component').then((m) => m.LeadsPageComponent),
  },
  {
    path: 'crm',
    loadComponent: () =>
      import('./feature/crm/components/crm-page/crm-page.component').then((m) => m.CrmPageComponent),
  },
];
