import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthenticationService } from '../services/authentication.service';

export const notAuthenticatedGuard: CanActivateFn = (route, state) => {
  const router = inject(Router)
  const authService = inject(AuthenticationService)
  if(authService.isAuthenticated()) return router.createUrlTree(['/']);
  return true;
};
export const ofRoleGymGuard: CanActivateFn = (route, state) => {
  const router = inject(Router)
  const authService = inject(AuthenticationService)
  if(authService.isOfRoleGym()) return true;
  return router.createUrlTree(['/']);
};
