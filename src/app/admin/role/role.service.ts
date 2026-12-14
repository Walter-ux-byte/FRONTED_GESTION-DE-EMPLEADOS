import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment.development';

export interface Role {
  id?: number;
  nombre: string;
  detalle?: string | null;
}

@Injectable({
  providedIn: 'root'
})
export class RoleService {
  private readonly baseUrl = environment.urlServidor;
  private readonly http = inject(HttpClient);

  listar(): Observable<Role[]> {
    return this.http.get<Role[]>(`${this.baseUrl}/role`);
  }

  guardar(registro: Partial<Role>): Observable<Role> {
    return this.http.post<Role>(`${this.baseUrl}/role`, registro);
  }

  modificar(id: number, registro: Partial<Role>): Observable<Role> {
    return this.http.patch<Role>(`${this.baseUrl}/role/${id}`, registro);
  }

  eliminar(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/role/${id}`);
  }
}
