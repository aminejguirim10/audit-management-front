// TU-F-12 : authGuard et roleGuard. Responsable : Wiem
// Lancer : ng test --include='**/guards.spec.ts'
// ADAPTER : chemins d'import, noms des methodes d'AuthService, cle 'roles' des routes
// (Si vous utilisez Jest : remplacer jasmine.createSpy par jest.fn)

import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, ActivatedRouteSnapshot, RouterStateSnapshot, UrlTree } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { roleGuard } from './guards/role.guard';
import { AuthService } from './services/auth.service';

describe('TU-F-12 - Guards Angular', () => {
  let auth: any;
  const state = { url: '/admin/dashboard' } as RouterStateSnapshot;
  const route = { data: { roles: ['ADMIN'] } } as unknown as ActivatedRouteSnapshot;

  function setup(loggedIn: boolean, role: string | null) {
    auth = {
      isAuthenticated: jasmine.createSpy('isAuthenticated').and.returnValue(loggedIn),
      hasAnyRole: jasmine.createSpy('hasAnyRole').and.callFake((roles: string[]) =>
        role !== null && roles.includes(role),
      ),
      getDefaultRouteForCurrentRole: jasmine
        .createSpy('getDefaultRouteForCurrentRole')
        .and.returnValue(role === 'ETUDIANT' ? '/etudiant/tableau-de-bord' : '/login'),
    };
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: AuthService, useValue: auth }],
    });
  }

  it('sans jeton : navigation bloquee, redirection vers /login', () => {
    setup(false, null);
    const result = TestBed.runInInjectionContext(() => authGuard(route, state));
    expect(result instanceof UrlTree).toBeTrue();
    const tree = result as UrlTree;
    expect(tree.root.children['primary'].segments.map((segment) => segment.path).join('/')).toBe('login');
    expect(tree.queryParams['returnUrl']).toBe(state.url);
  });

  it('profil ETUDIANT sur /admin/dashboard : acces refuse, redirige vers /etudiant/dashboard', () => {
    setup(true, 'ETUDIANT');
    const result = TestBed.runInInjectionContext(() => roleGuard(route, state));
    expect(result).not.toBeTrue();
    if (result instanceof UrlTree) {
      expect(TestBed.inject(Router).serializeUrl(result)).toBe('/etudiant/tableau-de-bord');
    }
  });

  it('profil ADMIN sur /admin/dashboard : acces autorise', () => {
    setup(true, 'ADMIN');
    const result = TestBed.runInInjectionContext(() => roleGuard(route, state));
    expect(result).toBeTrue();
  });
});
