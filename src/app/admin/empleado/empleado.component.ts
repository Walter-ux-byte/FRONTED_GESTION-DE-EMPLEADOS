import { Component, ViewChild, inject } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { FileUpload } from 'primeng/fileupload';
import { Table } from 'primeng/table';
import Swal from 'sweetalert2';
import { environment } from '../../../environments/environment.development';
import { Persona, PersonaService } from '../inventario/services/persona.service';

@Component({
  selector: 'app-empleado',
  templateUrl: './empleado.component.html',
  styleUrl: './empleado.component.scss'
})
export class EmpleadoComponent {
  private readonly personaService = inject(PersonaService);
  readonly baseUrl = environment.urlServidor;
  readonly defaultAvatar = 'assets/demo/images/login/avatar.png';

  @ViewChild('dt') dt?: Table;
  @ViewChild('fileUpload') fileUpload?: FileUpload;

  empleados: Persona[] = [];
  loading = true;
  totalRecords = 0;
  rows = 10;
  currentPage = 1;
  buscador = '';

  error: string | null = null;
  guardando = false;
  empleadoDialog = false;
  empleadoId: number | null = null;

  // Modal de subida de imagen
  visible = false;
  persona_id: number = -1;
  empleadoSeleccionado: Persona | null = null;
  subiendoImagen = false;

  empleadoForm = new FormGroup({
    nombres: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    apellidos: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    mail: new FormControl('', { nonNullable: true, validators: [Validators.email] })
  });

  loadEmpleados(event: any): void {
    const rows = event?.rows || this.rows || 10;
    const first = event?.first ?? 0;
    const page = (first / rows) + 1;
    this.rows = rows;
    this.currentPage = page;
    this.listar(page, rows);
  }

  listar(page = 1, limit = this.rows): void {
    this.loading = true;
    this.currentPage = page;
    this.personaService.funListarPaginado(page, limit, this.buscador.trim()).subscribe({
      next: (res) => {
        this.empleados = res.data;
        this.totalRecords = res.total;
        this.loading = false;
        this.error = null;
      },
      error: (error: unknown) => {
        console.error('Error al cargar empleados:', error);
        this.loading = false;
        this.error = 'No se pudieron cargar los empleados.';
      }
    });
  }

  buscar(event: KeyboardEvent): void {
    if (event.key === 'Enter' || this.buscador === '') {
      if (this.dt) {
        this.dt.first = 0;
      }
      this.listar(1, this.rows);
    }
  }

  getImagenUrl(empleado: Persona): string {
    const imagen = empleado.imagen?.trim();
    if (!imagen) {
      return this.defaultAvatar;
    }
    if (imagen.startsWith('http://') || imagen.startsWith('https://') || imagen.startsWith('assets/')) {
      return imagen;
    }
    if (imagen.startsWith('uploads/empleados/')) {
      const fileName = imagen.replace('uploads/empleados/', '');
      return `${this.baseUrl}/persona/file/${encodeURIComponent(fileName)}`;
    }
    return `${this.baseUrl}/persona/file/${encodeURIComponent(imagen)}`;
  }

  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement | null;
    if (img && !img.dataset['fallback']) {
      img.dataset['fallback'] = 'true';
      img.src = this.defaultAvatar;
    }
  }

  openNew(): void {
    this.empleadoId = null;
    this.empleadoForm.reset();
    this.empleadoDialog = true;
  }

  editar(empleado: Persona): void {
    this.empleadoId = empleado.id ?? null;
    this.empleadoForm.setValue({
      nombres: empleado.nombres,
      apellidos: empleado.apellidos,
      mail: empleado.mail ?? ''
    });
    this.empleadoDialog = true;
  }

  cancelarEdicion(): void {
    this.empleadoId = null;
    this.empleadoDialog = false;
    this.empleadoForm.reset();
  }

  guardar(): void {
    if (this.empleadoForm.invalid || this.guardando) {
      this.empleadoForm.markAllAsTouched();
      return;
    }

    const { nombres, apellidos, mail } = this.empleadoForm.getRawValue();
    const datos = {
      nombres: nombres.trim(),
      apellidos: apellidos.trim(),
      mail: mail.trim() || undefined
    };
    const solicitud = this.empleadoId === null
      ? this.personaService.guardar(datos)
      : this.personaService.modificar(this.empleadoId, datos);

    this.guardando = true;
    solicitud.subscribe({
      next: () => {
        this.guardando = false;
        const esNuevo = this.empleadoId === null;
        this.cancelarEdicion();
        this.listar(this.currentPage, this.rows);
        Swal.fire({
          icon: 'success',
          title: esNuevo ? 'Empleado registrado' : 'Empleado actualizado',
          timer: 1500,
          showConfirmButton: false
        });
      },
      error: (error: unknown) => {
        console.error('Error al guardar empleado:', error);
        this.guardando = false;
        this.error = 'No se pudo guardar el empleado.';
      }
    });
  }

  eliminar(empleado: Persona): void {
    if (empleado.id === undefined) {
      return;
    }

    Swal.fire({
      title: '¿Eliminar empleado?',
      text: `Se eliminará a ${empleado.nombres} ${empleado.apellidos}.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (!result.isConfirmed || empleado.id === undefined) {
        return;
      }

      this.personaService.eliminar(empleado.id).subscribe({
        next: () => {
          this.listar(this.currentPage, this.rows);
          Swal.fire({
            icon: 'success',
            title: 'Empleado eliminado',
            timer: 1400,
            showConfirmButton: false
          });
        },
        error: (error: unknown) => {
          console.error('Error al eliminar empleado:', error);
          this.error = 'No se pudo eliminar el empleado.';
        }
      });
    });
  }

  openDialogImagen(id: number | undefined): void {
    if (id === undefined) {
      return;
    }
    this.persona_id = id;
    this.empleadoSeleccionado = this.empleados.find((e) => e.id === id) ?? null;
    this.visible = true;
  }

  subirImagen(event: any): void {
    const file = event?.files?.[0];
    if (!file || this.persona_id <= 0 || this.subiendoImagen) {
      return;
    }

    const formData = new FormData();
    formData.append('imagen', file);

    this.subiendoImagen = true;
    this.personaService.actualizarImagen(formData, this.persona_id).subscribe({
      next: () => {
        this.subiendoImagen = false;
        this.fileUpload?.clear();
        this.visible = false;
        this.persona_id = -1;
        this.listar(this.currentPage, this.rows);
        Swal.fire({
          icon: 'success',
          title: 'Imagen actualizada',
          text: 'La foto del empleado se guardó correctamente.',
          timer: 1600,
          showConfirmButton: false
        });
      },
      error: (error: any) => {
        console.error('Error al subir imagen del empleado:', error);
        this.subiendoImagen = false;
        const mensaje = error?.error?.message || 'No se pudo actualizar la foto del empleado.';
        Swal.fire({
          icon: 'error',
          title: 'Error al subir imagen',
          text: Array.isArray(mensaje) ? mensaje.join(', ') : mensaje
        });
      }
    });
  }
}
