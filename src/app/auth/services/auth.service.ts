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

  // Compatibilidad con llamadas previas
  loginConNest(credenciales: LoginCredentials): Observable<any> {
    return this.login(credenciales);
  }

  registroConNest(datos: RegisterUserData): Observable<any> {
    return this.register(datos);
  }

  // Manejo de almacenamiento según el estado de "Recuérdame"
  guardarToken(token: string, recuerdame: boolean): void {
    if (recuerdame) {
      localStorage.setItem('auth_token', token);
      sessionStorage.removeItem('auth_token');
    } else {
      sessionStorage.setItem('auth_token', token);
      localStorage.removeItem('auth_token');
    }
  }

  obtenerToken(): string | null {
    return localStorage.getItem('auth_token') || sessionStorage.getItem('auth_token');
  }

  cerrarSesion(): void {
    localStorage.removeItem('auth_token');
    sessionStorage.removeItem('auth_token');
  }
}
