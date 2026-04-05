import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { LocalStorageService } from '../../shared/services/local-storage.service';

export const roleGuard: CanActivateFn = (route) => {
  const localStorageService = inject(LocalStorageService);
  const router = inject(Router);

  const expectedRoles = route.data?.['roles'] as string[] | undefined;
  const userRole = localStorageService.getItem('user_role');

  if (expectedRoles && userRole && expectedRoles.includes(userRole)) {
    return true;
  }

  router.navigate(['/']);
  return false;
};
