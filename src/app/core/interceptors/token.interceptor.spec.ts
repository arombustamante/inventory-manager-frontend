import type { Mock } from 'vitest';
import { HttpClient, provideHttpClient, withInterceptors, withXhr } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';
import { tokenInterceptor } from './token.interceptor';

describe('tokenInterceptor', () => {
  const productsUrl = `${environment.apiUrl}/api/products`;
  const loginUrl = `${environment.apiUrl}/auth/login`;
  let client: HttpClient;
  let http: HttpTestingController;
  let router: { navigate: Mock };

  beforeEach(() => {
    localStorage.setItem('token', 'abc');
    router = { navigate: vi.fn() };
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withXhr(), withInterceptors([tokenInterceptor])),
        provideHttpClientTesting(),
        { provide: Router, useValue: router },
      ],
    });
    client = TestBed.inject(HttpClient);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    localStorage.clear();
  });

  it('adds the token to API requests', () => {
    client.get(productsUrl).subscribe();
    const req = http.expectOne(productsUrl);
    expect(req.request.headers.get('Authorization')).toBe('Bearer abc');
    req.flush([]);
  });

  it('does not send the token to other servers', () => {
    client.get('https://example.com/data').subscribe();
    const req = http.expectOne('https://example.com/data');
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush({});
  });

  it('logs out and goes to login when the API answers 401', () => {
    let status = 0;
    client.get(productsUrl).subscribe({ error: (error) => (status = error.status) });
    http.expectOne(productsUrl).flush({}, { status: 401, statusText: 'Unauthorized' });

    expect(status).toBe(401);
    expect(localStorage.getItem('token')).toBeNull();
    expect(router.navigate).toHaveBeenCalledExactlyOnceWith(['/login']);
  });

  it('does not redirect when the login itself fails', () => {
    client.post(loginUrl, {}).subscribe({ error: () => {} });
    http.expectOne(loginUrl).flush({}, { status: 401, statusText: 'Unauthorized' });

    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('keeps the session on other errors', () => {
    client.get(productsUrl).subscribe({ error: () => {} });
    http.expectOne(productsUrl).flush({}, { status: 500, statusText: 'Server Error' });

    expect(localStorage.getItem('token')).toBe('abc');
    expect(router.navigate).not.toHaveBeenCalled();
  });
});
