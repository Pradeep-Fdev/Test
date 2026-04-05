import { Routes } from '@angular/router';
import { authGuard, roleGuard } from './core/guards';
import { Shell } from './shared/components/shell/shell';
import { Projects } from './pages/protected/projects/projects';
import { Efforts } from './pages/protected/efforts/efforts';
import { UserManagement } from './pages/protected/user-management/user-management';

export const routes: Routes = [
  // Common pages
  {
    path: '',
    loadComponent: () => import('./pages/common/home/home').then((m) => m.Home),
  },
  {
    path: 'login',
    loadComponent: () => import('./auth/login/login').then((m) => m.Login),
  },
  {
    path: 'register',
    loadComponent: () => import('./auth/register/register').then((m) => m.Register),
  },
  {
    path: 'forgot-password',
    loadComponent: () =>
      import('./auth/forgot-password/forgot-password').then((m) => m.ForgotPassword),
  },

  // Protected pages inside shell layout
  {
    path: 'twix',
    component: Shell,
    // canActivate: [authGuard],
    children: [
      {
        path: 'projects',
        component: Projects,
        // loadComponent: () => import('./pages/protected/projects/projects').then((m) => m.Projects),
      },
      {
        path: 'efforts',
        component: Efforts,
        // loadComponent: () => import('./pages/protected/efforts/efforts').then((m) => m.Efforts),
      },
      {
        path: 'profile',
        loadComponent: () => import('./pages/protected/profile/profile').then((m) => m.Profile),
      },
      {
        path: 'users',
        component: UserManagement,
        // loadComponent: () =>
        //   import('./pages/protected/user-management/user-management').then((m) => m.UserManagement),
      },
      {
        path: 'daily-consumption',
        loadComponent: () =>
          import('./pages/protected/daily-consumption/daily-consumption').then(
            (m) => m.DailyConsumption,
          ),
      },
      {
        path: 'admin',
        loadChildren: () => import('./features/admin/admin.routes').then((m) => m.ADMIN_ROUTES),
        canActivate: [roleGuard],
        data: { roles: ['admin'] },
      },
      {
        path: 'settings',
        loadChildren: () =>
          import('./features/settings/settings.routes').then((m) => m.SETTINGS_ROUTES),
      },
    ],
  },

  // Wildcard
  {
    path: '**',
    loadComponent: () => import('./pages/common/not-found/not-found').then((m) => m.NotFound),
  },
];
