import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { UserContextService } from '../services';

export const usuarioGuard: CanActivateFn = (_route, state) => {
  const userContext = inject(UserContextService);
  const router = inject(Router);

  return userContext.isAuthenticated()
    ? true
    : router.createUrlTree(['/acesso'], { queryParams: { returnUrl: state.url } });
};

export const acessoGuard: CanActivateFn = () => {
  const userContext = inject(UserContextService);
  const router = inject(Router);

  return userContext.isAuthenticated()
    ? router.createUrlTree(['/campanhas'])
    : true;
};
