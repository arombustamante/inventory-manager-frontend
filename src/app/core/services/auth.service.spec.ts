import { provideHttpClient, withXhr } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../environments/environment';
import { fakeJwt, inOneHour, oneHourAgo } from '../../../testing/fake-jwt';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideHttpClient(withXhr()), provideHttpClientTesting()] });
    service = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    localStorage.clear();
  });

  it('sends the credentials to the API and returns the token', () => {
    let token = '';
    service.login('admin@example.com', 'secret').subscribe((res) => (token = res.token));

    const req = http.expectOne(`${environment.apiUrl}/auth/login`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ email: 'admin@example.com', password: 'secret' });
    req.flush({ token: 'abc' });

    expect(token).toBe('abc');
  });

  it('is not logged in without a token', () => {
    expect(service.isLogged()).toBeFalse();
  });

  it('is logged in with a token that has not expired', () => {
    // These characters produce - and _ in the base64url payload.
    service.saveToken(fakeJwt({ sub: '???>>>~~~', exp: inOneHour() }));
    expect(service.isLogged()).toBeTrue();
  });

  it('is not logged in with an expired token', () => {
    service.saveToken(fakeJwt({ exp: oneHourAgo() }));
    expect(service.isLogged()).toBeFalse();
  });

  it('is not logged in with a token that cannot be read', () => {
    service.saveToken('not-a-jwt');
    expect(service.isLogged()).toBeFalse();
  });

  it('reads the email from the token', () => {
    service.saveToken(fakeJwt({ sub: 'admin@example.com', exp: inOneHour() }));
    expect(service.getEmail()).toBe('admin@example.com');
  });

  it('removes the token on logout', () => {
    service.saveToken(fakeJwt({ exp: inOneHour() }));
    service.logout();
    expect(service.getToken()).toBeNull();
  });
});
