import { inject } from '@angular/core';
import { CanActivateFn, CanActivateChildFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const RoleGuard: CanActivateChildFn = (childRoute, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Buscar roles en la ruta padre
  const parent = childRoute.parent;
  const requiredRoles: string[] = parent?.data?.['roles'] || childRoute.data?.['roles'] || [];
  const userRole = authService.userRole();

  if (requiredRoles.length === 0 || (userRole && requiredRoles.includes(userRole))) {
    return true;
  }

  // Redirigir al dashboard correcto según el rol
  if (userRole) {
    router.navigate([`/${userRole}`]);
  } else {
    router.navigate(['/login']);
  }

  return false;
};
