import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment.development';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterUserData {
  name: string;
  email: string;
  password: string;
}

export interface ResetPasswordData {
  email: string;
  code: string;
  newPassword: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly baseUrl = environment.urlServidor;
  private readonly http = inject(HttpClient);

  login(credentials: LoginCredentials): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/auth/login`, credentials);
  }

  register(userData: RegisterUserData): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/auth/register`, userData);
  }

  forgotPassword(email: string): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/auth/forgot-password`, { email });
  }

  resetPassword(data: ResetPasswordData): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/auth/reset-password`, data);
  }

  // Compatibilidad con llamadas previas
  loginConNest(credenciales: LoginCredentials): Observable<any> {
    return this.login(credenciales);
  }

  registroConNest(datos: RegisterUserData): Observable<any> {
    return this.register(datos);
  }

  // Almacenamiento dinámico del token JWT en localStorage
  guardarToken(token: string, _recuerdame = true): void {
    if (typeof window === 'undefined') {
      return;
    }

    this.cerrarSesion();
    window.localStorage.setItem('access_token', token);
  }

  obtenerToken(): string | null {
    if (typeof window === 'undefined') {
      return null;
    }

    return window.localStorage.getItem('access_token')
      || window.sessionStorage.getItem('access_token');
  }

  cerrarSesion(): void {
    if (typeof window === 'undefined') {
      return;
    }

    window.localStorage.removeItem('access_token');
    window.sessionStorage.removeItem('access_token');
    window.localStorage.removeItem('acces_token');
    window.sessionStorage.removeItem('acces_token');
  }
}
