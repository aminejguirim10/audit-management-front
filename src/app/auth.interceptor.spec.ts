// TU-F-14 : Intercepteur HTTP (en-tete Authorization: Bearer). Responsable : Wiem
// Lancer : ng test --include='**/auth.interceptor.spec.ts'
// ADAPTER : URL de l'API, URLs publiques (/login, /register), methode getToken()

import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { authInterceptor } from './guards/auth.interceptor';
import { AuthService } from './services/auth.service';
import { API_BASE_URL } from './config/api.config';

describe('TU-F-14 - authInterceptor', () => {
  let http: HttpClient;
  let ctrl: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
        { provide: AuthService, useValue: { getAccessToken: () => 'abc.def.ghi' } },
      ],
    });
    http = TestBed.inject(HttpClient);
    ctrl = TestBed.inject(HttpTestingController);
  });

  afterEach(() => ctrl.verify());

  it('ajoute Authorization: Bearer <token> sur une requete securisee', () => {
    const url = `${API_BASE_URL}/audits`;
    http.get(url).subscribe();
    const req = ctrl.expectOne(url);
    expect(req.request.headers.get('Authorization')).toBe('Bearer abc.def.ghi');
    req.flush([]);
  });

  it('ne modifie pas les requetes publiques (/login)', () => {
    const url = `${API_BASE_URL}/auth/login`;
    http.post(url, {}).subscribe();
    const req = ctrl.expectOne(url);
    expect(req.request.headers.has('Authorization')).toBeFalse();
    req.flush({});
  });
});
