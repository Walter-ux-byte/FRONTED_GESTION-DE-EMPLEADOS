import { Component, OnInit, inject } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import Swal from 'sweetalert2';
import { Usuario, UsuarioService } from './usuario.service';

@Component({
  selector: 'app-usuario',
  templateUrl: './usuario.component.html',
  styleUrl: './usuario.component.scss'
})
export class UsuarioComponent implements OnInit {
  private readonly usuarioService = inject(UsuarioService);

  usuarios: Usuario[] = [];
  loading = true;
  error: string | null = null;
  dialogVisible = false;
  guardando = false;
  usuarioId: number | null = null;

  usuarioForm = new FormGroup({
    name: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    password: new FormControl('', { nonNullable: true })
  });

  ngOnInit(): void {
    this.cargarUsuarios();
  }

  cargarUsuarios(): void {
    this.loading = true;
    this.usuarioService.listar().subscribe({
      next: (usuarios) => {
        this.usuarios = Array.isArray(usuarios) ? usuarios : [];
        this.loading = false;
        this.error = null;
      },
      error: (error: unknown) => {
        console.error('Error al cargar usuarios:', error);
        this.loading = false;
        this.error = 'No se pudieron cargar los usuarios.';
      }
    });
  }

  openNew(): void {
    this.usuarioId = null;
    this.usuarioForm.reset();
    this.usuarioForm.controls.password.setValidators([Validators.required, Validators.minLength(6)]);
    this.usuarioForm.controls.password.updateValueAndValidity();
    this.dialogVisible = true;
  }

  editar(usuario: Usuario): void {
    this.usuarioId = usuario.id ?? null;
    this.usuarioForm.setValue({
      name: usuario.name,
      email: usuario.email,
      password: ''
    });
    this.usuarioForm.controls.password.setValidators([Validators.minLength(6)]);
    this.usuarioForm.controls.password.updateValueAndValidity();
    this.dialogVisible = true;
  }

  cancelar(): void {
    this.usuarioId = null;
    this.dialogVisible = false;
    this.usuarioForm.reset();
  }

  guardar(): void {
    if (this.usuarioForm.invalid || this.guardando) {
      this.usuarioForm.markAllAsTouched();
      return;
    }

    const { name, email, password } = this.usuarioForm.getRawValue();
    const datos: Partial<Usuario> = {
      name: name.trim(),
      email: email.trim()
    };
    if (password.trim()) {
      datos.password = password;
    }

    const solicitud = this.usuarioId === null
      ? this.usuarioService.guardar(datos)
      : this.usuarioService.modificar(this.usuarioId, datos);

    this.guardando = true;
    solicitud.subscribe({
      next: () => {
        this.guardando = false;
        const esNuevo = this.usuarioId === null;
        this.cancelar();
        this.cargarUsuarios();
        Swal.fire({
          icon: 'success',
          title: esNuevo ? 'Usuario registrado' : 'Usuario actualizado',
          timer: 1400,
          showConfirmButton: false
        });
      },
      error: (error: any) => {
        console.error('Error al guardar usuario:', error);
        this.guardando = false;
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: error?.error?.message || 'No se pudo guardar el usuario.'
        });
      }
    });
  }

  eliminar(usuario: Usuario): void {
    if (usuario.id === undefined) {
      return;
    }

    Swal.fire({
      title: '¿Eliminar usuario?',
      text: `Se eliminará la cuenta de "${usuario.name}".`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (!result.isConfirmed || usuario.id === undefined) {
        return;
      }

      this.usuarioService.eliminar(usuario.id).subscribe({
        next: () => {
          this.cargarUsuarios();
          Swal.fire({
            icon: 'success',
            title: 'Usuario eliminado',
            timer: 1400,
            showConfirmButton: false
          });
        },
        error: () => {
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'No se pudo eliminar el usuario.'
          });
        }
      });
    });
  }
}
