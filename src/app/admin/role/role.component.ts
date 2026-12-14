import { Component, OnInit, inject } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import Swal from 'sweetalert2';
import { Role, RoleService } from './role.service';

@Component({
  selector: 'app-role',
  templateUrl: './role.component.html',
  styleUrl: './role.component.scss'
})
export class RoleComponent implements OnInit {
  private readonly roleService = inject(RoleService);

  roles: Role[] = [];
  loading = true;
  error: string | null = null;
  dialogVisible = false;
  guardando = false;
  roleId: number | null = null;

  roleForm = new FormGroup({
    nombre: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    detalle: new FormControl('', { nonNullable: true })
  });

  ngOnInit(): void {
    this.cargarRoles();
  }

  cargarRoles(): void {
    this.loading = true;
    this.roleService.listar().subscribe({
      next: (roles) => {
        this.roles = Array.isArray(roles) ? roles : [];
        this.loading = false;
        this.error = null;
      },
      error: (error: unknown) => {
        console.error('Error al cargar roles:', error);
        this.loading = false;
        this.error = 'No se pudieron cargar los roles.';
      }
    });
  }

  openNew(): void {
    this.roleId = null;
    this.roleForm.reset();
    this.dialogVisible = true;
  }

  editar(role: Role): void {
    this.roleId = role.id ?? null;
    this.roleForm.setValue({
      nombre: role.nombre,
      detalle: role.detalle ?? ''
    });
    this.dialogVisible = true;
  }

  cancelar(): void {
    this.roleId = null;
    this.dialogVisible = false;
    this.roleForm.reset();
  }

  guardar(): void {
    if (this.roleForm.invalid || this.guardando) {
      this.roleForm.markAllAsTouched();
      return;
    }

    const { nombre, detalle } = this.roleForm.getRawValue();
    const datos: Partial<Role> = {
      nombre: nombre.trim(),
      detalle: detalle.trim() || undefined
    };

    const solicitud = this.roleId === null
      ? this.roleService.guardar(datos)
      : this.roleService.modificar(this.roleId, datos);

    this.guardando = true;
    solicitud.subscribe({
      next: () => {
        this.guardando = false;
        const esNuevo = this.roleId === null;
        this.cancelar();
        this.cargarRoles();
        Swal.fire({
          icon: 'success',
          title: esNuevo ? 'Rol registrado' : 'Rol actualizado',
          timer: 1400,
          showConfirmButton: false
        });
      },
      error: (error: any) => {
        console.error('Error al guardar rol:', error);
        this.guardando = false;
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: error?.error?.message || 'No se pudo guardar el rol.'
        });
      }
    });
  }

  eliminar(role: Role): void {
    if (role.id === undefined) {
      return;
    }

    Swal.fire({
      title: '¿Eliminar rol?',
      text: `Se eliminará "${role.nombre}".`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (!result.isConfirmed || role.id === undefined) {
        return;
      }

      this.roleService.eliminar(role.id).subscribe({
        next: () => {
          this.cargarRoles();
          Swal.fire({
            icon: 'success',
            title: 'Rol eliminado',
            timer: 1400,
            showConfirmButton: false
          });
        },
        error: () => {
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'No se pudo eliminar el rol.'
          });
        }
      });
    });
  }
}
