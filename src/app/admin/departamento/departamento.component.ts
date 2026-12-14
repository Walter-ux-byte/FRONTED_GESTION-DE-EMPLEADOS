import { Component, OnInit, inject } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import Swal from 'sweetalert2';
import { Departamento, DepartamentoService } from './departamento.service';

@Component({
  selector: 'app-departamento',
  templateUrl: './departamento.component.html',
  styleUrl: './departamento.component.scss'
})
export class DepartamentoComponent implements OnInit {
  private readonly departamentoService = inject(DepartamentoService);

  departamentos: Departamento[] = [];
  loading = true;
  error: string | null = null;
  dialogVisible = false;
  guardando = false;
  departamentoId: number | null = null;

  departamentoForm = new FormGroup({
    nombreDepartamento: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    ubicacion: new FormControl('', { nonNullable: true })
  });

  ngOnInit(): void {
    this.cargarDepartamentos();
  }

  cargarDepartamentos(): void {
    this.loading = true;
    this.departamentoService.listar().subscribe({
      next: (departamentos) => {
        this.loading = false;
        if (!Array.isArray(departamentos)) {
          this.error = 'El servidor devolvió datos de departamentos con un formato inválido.';
          return;
        }
        this.departamentos = departamentos;
        this.error = null;
      },
      error: (error: unknown) => {
        console.error('Error al cargar los departamentos:', error);
        this.loading = false;
        this.error = 'No se pudieron cargar los departamentos.';
      }
    });
  }

  openNew(): void {
    this.departamentoId = null;
    this.departamentoForm.reset();
    this.dialogVisible = true;
  }

  editar(departamento: Departamento): void {
    this.departamentoId = departamento.id ?? null;
    this.departamentoForm.setValue({
      nombreDepartamento: departamento.nombreDepartamento,
      ubicacion: departamento.ubicacion ?? ''
    });
    this.dialogVisible = true;
  }

  cancelar(): void {
    this.departamentoId = null;
    this.dialogVisible = false;
    this.departamentoForm.reset();
  }

  guardar(): void {
    if (this.departamentoForm.invalid || this.guardando) {
      this.departamentoForm.markAllAsTouched();
      return;
    }

    const { nombreDepartamento, ubicacion } = this.departamentoForm.getRawValue();
    const datos: Partial<Departamento> = {
      nombreDepartamento: nombreDepartamento.trim(),
      ubicacion: ubicacion.trim() || undefined
    };

    const solicitud = this.departamentoId === null
      ? this.departamentoService.guardar(datos)
      : this.departamentoService.modificar(this.departamentoId, datos);

    this.guardando = true;
    solicitud.subscribe({
      next: () => {
        this.guardando = false;
        const esNuevo = this.departamentoId === null;
        this.cancelar();
        this.cargarDepartamentos();
        Swal.fire({
          icon: 'success',
          title: esNuevo ? 'Departamento registrado' : 'Departamento actualizado',
          timer: 1400,
          showConfirmButton: false
        });
      },
      error: (error: any) => {
        console.error('Error al guardar departamento:', error);
        this.guardando = false;
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: error?.error?.message || 'No se pudo guardar el departamento.'
        });
      }
    });
  }

  eliminar(departamento: Departamento): void {
    if (departamento.id === undefined) {
      return;
    }

    Swal.fire({
      title: '¿Eliminar departamento?',
      text: `Se eliminará "${departamento.nombreDepartamento}".`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (!result.isConfirmed || departamento.id === undefined) {
        return;
      }

      this.departamentoService.eliminar(departamento.id).subscribe({
        next: () => {
          this.cargarDepartamentos();
          Swal.fire({
            icon: 'success',
            title: 'Departamento eliminado',
            timer: 1400,
            showConfirmButton: false
          });
        },
        error: () => {
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'No se pudo eliminar el departamento.'
          });
        }
      });
    });
  }
}
