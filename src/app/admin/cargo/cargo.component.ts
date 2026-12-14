import { Component, OnInit, inject } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import Swal from 'sweetalert2';
import { Departamento, DepartamentoService } from '../departamento/departamento.service';
import { Cargo, CargoService } from './cargo.service';

@Component({
  selector: 'app-cargo',
  templateUrl: './cargo.component.html',
  styleUrl: './cargo.component.scss'
})
export class CargoComponent implements OnInit {
  private readonly cargoService = inject(CargoService);
  private readonly departamentoService = inject(DepartamentoService);

  cargos: Cargo[] = [];
  departamentos: Departamento[] = [];
  loading = true;
  error: string | null = null;
  dialogVisible = false;
  guardando = false;
  cargoId: number | null = null;

  cargoForm = new FormGroup({
    nombreCargo: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    salarioBase: new FormControl<number | null>(null, [Validators.required, Validators.min(0)]),
    departamentoId: new FormControl<number | null>(null)
  });

  ngOnInit(): void {
    this.cargarCargos();
    this.cargarDepartamentos();
  }

  cargarCargos(): void {
    this.loading = true;
    this.cargoService.listar().subscribe({
      next: (cargos) => {
        this.cargos = Array.isArray(cargos) ? cargos : [];
        this.loading = false;
        this.error = null;
      },
      error: (error: unknown) => {
        console.error('Error al cargar cargos:', error);
        this.loading = false;
        this.error = 'No se pudieron cargar los cargos.';
      }
    });
  }

  cargarDepartamentos(): void {
    this.departamentoService.listar().subscribe({
      next: (departamentos) => {
        this.departamentos = Array.isArray(departamentos) ? departamentos : [];
      },
      error: () => {
        this.departamentos = [];
      }
    });
  }

  openNew(): void {
    this.cargoId = null;
    this.cargoForm.reset();
    this.dialogVisible = true;
  }

  editar(cargo: Cargo): void {
    this.cargoId = cargo.id ?? null;
    this.cargoForm.setValue({
      nombreCargo: cargo.nombreCargo,
      salarioBase: Number(cargo.salarioBase),
      departamentoId: cargo.departamento?.id ?? cargo.departamentoId ?? null
    });
    this.dialogVisible = true;
  }

  cancelar(): void {
    this.cargoId = null;
    this.dialogVisible = false;
    this.cargoForm.reset();
  }

  guardar(): void {
    if (this.cargoForm.invalid || this.guardando) {
      this.cargoForm.markAllAsTouched();
      return;
    }

    const { nombreCargo, salarioBase, departamentoId } = this.cargoForm.getRawValue();
    const datos: Partial<Cargo> = {
      nombreCargo: nombreCargo.trim(),
      salarioBase: Number(salarioBase ?? 0),
      departamentoId: departamentoId ?? undefined
    };

    const solicitud = this.cargoId === null
      ? this.cargoService.guardar(datos)
      : this.cargoService.modificar(this.cargoId, datos);

    this.guardando = true;
    solicitud.subscribe({
      next: () => {
        this.guardando = false;
        const esNuevo = this.cargoId === null;
        this.cancelar();
        this.cargarCargos();
        Swal.fire({
          icon: 'success',
          title: esNuevo ? 'Cargo registrado' : 'Cargo actualizado',
          timer: 1400,
          showConfirmButton: false
        });
      },
      error: (error: any) => {
        console.error('Error al guardar cargo:', error);
        this.guardando = false;
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: error?.error?.message || 'No se pudo guardar el cargo.'
        });
      }
    });
  }

  eliminar(cargo: Cargo): void {
    if (cargo.id === undefined) {
      return;
    }

    Swal.fire({
      title: '¿Eliminar cargo?',
      text: `Se eliminará "${cargo.nombreCargo}".`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (!result.isConfirmed || cargo.id === undefined) {
        return;
      }

      this.cargoService.eliminar(cargo.id).subscribe({
        next: () => {
          this.cargarCargos();
          Swal.fire({
            icon: 'success',
            title: 'Cargo eliminado',
            timer: 1400,
            showConfirmButton: false
          });
        },
        error: () => {
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'No se pudo eliminar el cargo.'
          });
        }
      });
    });
  }
}
