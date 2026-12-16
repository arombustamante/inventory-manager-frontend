import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, RouterStateSnapshot, UrlTree } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { authGuard } from './auth.guard';

describe('authGuard', () => {
  const run = (logged: boolean) => {
    TestBed.configureTestingModule({
      providers: [{ provide: AuthService, useValue: { isLogged: () => logged } }],
    });
    return TestBed.runInInjectionContext(() =>
      authGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    );
  };

  it('allows the route when the user is logged in', () => {
    expect(run(true)).toBe(true);
  });

  it('redirects to login when the user is not logged in', () => {
    const result = run(false);
    expect(result).toBeInstanceOf(UrlTree);
    expect(String(result)).toBe('/login');
  });
});
