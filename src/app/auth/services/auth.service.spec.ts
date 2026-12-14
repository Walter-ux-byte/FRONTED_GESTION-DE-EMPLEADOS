import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { environment } from '../../../environments/environment.development';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(AuthService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should request a password reset code', () => {
    service.forgotPassword('user@example.com').subscribe();

    const request = httpTestingController.expectOne(`${environment.urlServidor}/auth/forgot-password`);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ email: 'user@example.com' });
    request.flush({});
  });

  it('should reset the password with the verification code', () => {
    const data = {
      email: 'user@example.com',
      code: '123456',
      newPassword: 'new-password'
    };

    service.resetPassword(data).subscribe();

    const request = httpTestingController.expectOne(`${environment.urlServidor}/auth/reset-password`);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(data);
    request.flush({});
  });
});
