import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from 'admin/data-access';

export const authGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);
  if (!authService.hasValidToken()) {
    router.navigate(['auth/login']);
    return false;
  }
  return true;
};
