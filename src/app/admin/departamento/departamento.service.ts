import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment.development';

export interface Departamento {
  id?: number;
  nombreDepartamento: string;
  ubicacion?: string | null;
}

@Injectable({
  providedIn: 'root'
})
export class DepartamentoService {
  private readonly baseUrl = environment.urlServidor;
  private readonly http = inject(HttpClient);

  listar(): Observable<Departamento[]> {
    return this.http.get<Departamento[]>(`${this.baseUrl}/departamento`);
  }

  guardar(registro: Partial<Departamento>): Observable<Departamento> {
    return this.http.post<Departamento>(`${this.baseUrl}/departamento`, registro);
  }

  modificar(id: number, registro: Partial<Departamento>): Observable<Departamento> {
    return this.http.patch<Departamento>(`${this.baseUrl}/departamento/${id}`, registro);
  }

  eliminar(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/departamento/${id}`);
  }
}
