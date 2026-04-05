import { Routes } from '@angular/router';

export const SETTINGS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./settings-general/settings-general').then((m) => m.SettingsGeneral),
  },
];
