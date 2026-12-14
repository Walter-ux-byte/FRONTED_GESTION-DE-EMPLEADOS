import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment.development';

export interface Persona {
  id?: number;
  nombres: string;
  apellidos: string;
  mail?: string;
  email?: string;
  imagen?: string | null;
  user?: {
    id?: number;
    name?: string;
    mail?: string;
    email?: string;
  };
}

export interface PaginatedPersonasResponse {
  data: Persona[];
  total: number;
  page: number;
  last_page: number;
}

@Injectable({
  providedIn: 'root'
})
export class PersonaService {

  private readonly baseUrl = environment.urlServidor;
  private readonly http = inject(HttpClient);

  // Listar todos los empleados / personas
  funListar(): Observable<Persona[]> {
    return this.http.get<Persona[]>(`${this.baseUrl}/persona`);
  }

  // Listar empleados con paginación Lazy Load y búsqueda desde servidor
  funListarPaginado(page = 1, limit = 10, q = ''): Observable<PaginatedPersonasResponse> {
    return this.http.get<PaginatedPersonasResponse>(
      `${this.baseUrl}/persona/back?page=${page}&limit=${limit}&q=${encodeURIComponent(q)}`
    );
  }

  // Subir o actualizar imagen de perfil del empleado
  actualizarImagen(formData: FormData, id: number): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/persona/${id}/actualizar-img`, formData);
  }

  // Buscar empleado por ID
  funBuscar(id: number): Observable<Persona> {
    return this.http.get<Persona>(`${this.baseUrl}/persona/${id}`);
  }

  // Guardar nuevo empleado
  funGuardar(registro: Partial<Persona>): Observable<Persona> {
    return this.http.post<Persona>(`${this.baseUrl}/persona`, registro);
  }

  // Modificar empleado existente
  funModificar(id: number, registro: Partial<Persona>): Observable<Persona> {
    return this.http.patch<Persona>(`${this.baseUrl}/persona/${id}`, registro);
  }

  // Eliminar empleado por ID
  funEliminar(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/persona/${id}`);
  }

  // Métodos alias en español estándar
  listar() { return this.funListar(); }
  buscar(id: number) { return this.funBuscar(id); }
  guardar(registro: Partial<Persona>) { return this.funGuardar(registro); }
  modificar(id: number, registro: Partial<Persona>) { return this.funModificar(id, registro); }
  eliminar(id: number) { return this.funEliminar(id); }
}
