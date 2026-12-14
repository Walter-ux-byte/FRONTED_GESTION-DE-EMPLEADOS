import { HttpClient, HTTP_INTERCEPTORS, provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { peticionInterceptor } from './peticion.interceptor';

describe('peticionInterceptor', () => {
  let http: HttpClient;
  let httpTestingController: HttpTestingController;
  let routerSpy: { navigate: jasmine.Spy };

  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    routerSpy = { navigate: jasmine.createSpy('navigate') };

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptorsFromDi()),
        provideHttpClientTesting(),
        { provide: HTTP_INTERCEPTORS, useClass: peticionInterceptor, multi: true },
        { provide: Router, useValue: routerSpy }
      ]
    });

    http = TestBed.inject(HttpClient);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
    localStorage.clear();
    sessionStorage.clear();
  });

  it('should attach Accept and Bearer token from localStorage', () => {
    localStorage.setItem('access_token', 'dynamic-jwt-token');

    http.get('http://localhost:3000/persona').subscribe();

    const req = httpTestingController.expectOne('http://localhost:3000/persona');
    expect(req.request.headers.get('Accept')).toBe('application/json');
    expect(req.request.headers.get('Authorization')).toBe('Bearer dynamic-jwt-token');
    req.flush([]);
  });

  it('should not attach Authorization header when no token exists', () => {
    http.post('http://localhost:3000/auth/login', {}).subscribe();

    const req = httpTestingController.expectOne('http://localhost:3000/auth/login');
    expect(req.request.headers.get('Accept')).toBe('application/json');
    expect(req.request.headers.has('Authorization')).toBeFalse();
    req.flush({});
  });

  it('should clear token and redirect to auth/login on 401 for protected routes', () => {
    localStorage.setItem('access_token', 'expired-token');

    http.get('http://localhost:3000/persona').subscribe({
      error: () => {}
    });

    const req = httpTestingController.expectOne('http://localhost:3000/persona');
    req.flush({ message: 'Unauthorized' }, { status: 401, statusText: 'Unauthorized' });

    expect(localStorage.getItem('access_token')).toBeNull();
    expect(routerSpy.navigate).toHaveBeenCalledWith(['auth/login']);
  });

  it('should not redirect on 401 from auth/login', () => {
    http.post('http://localhost:3000/auth/login', {}).subscribe({
      error: () => {}
    });

    const req = httpTestingController.expectOne('http://localhost:3000/auth/login');
    req.flush({ message: 'Contraseña incorrecta' }, { status: 401, statusText: 'Unauthorized' });

    expect(routerSpy.navigate).not.toHaveBeenCalled();
  });

  it('should not clear token or redirect on non-401 errors', () => {
    localStorage.setItem('access_token', 'valid-token');

    http.get('http://localhost:3000/persona').subscribe({
      error: () => {}
    });

    const req = httpTestingController.expectOne('http://localhost:3000/persona');
    req.flush({ message: 'Server error' }, { status: 500, statusText: 'Internal Server Error' });

    expect(localStorage.getItem('access_token')).toBe('valid-token');
    expect(routerSpy.navigate).not.toHaveBeenCalled();
  });
});
