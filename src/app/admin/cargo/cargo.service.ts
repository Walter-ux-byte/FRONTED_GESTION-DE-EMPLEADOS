import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment.development';
import { Departamento } from '../departamento/departamento.service';

export interface Cargo {
  id?: number;
  nombreCargo: string;
  salarioBase: number;
  departamentoId?: number | null;
  departamento?: Departamento | null;
}

@Injectable({
  providedIn: 'root'
})
export class CargoService {
  private readonly baseUrl = environment.urlServidor;
  private readonly http = inject(HttpClient);

  listar(): Observable<Cargo[]> {
    return this.http.get<Cargo[]>(`${this.baseUrl}/cargo`);
  }

  guardar(registro: Partial<Cargo>): Observable<Cargo> {
    return this.http.post<Cargo>(`${this.baseUrl}/cargo`, registro);
  }

  modificar(id: number, registro: Partial<Cargo>): Observable<Cargo> {
    return this.http.patch<Cargo>(`${this.baseUrl}/cargo/${id}`, registro);
  }

  eliminar(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/cargo/${id}`);
  }
}
