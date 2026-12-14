import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './forgot-password.component.html',
  styleUrl: './forgot-password.component.scss'
})
export class ForgotPasswordComponent {
  private readonly authService = inject(AuthService);
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly router = inject(Router);

  loading = false;

  forgotForm = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email])
  });

  constructor() {
    const email = this.activatedRoute.snapshot.queryParamMap.get('email');
    if (email) {
      this.forgotForm.patchValue({ email });
    }
  }

  get email() {
    return this.forgotForm.get('email');
  }

  solicitarCodigo(): void {
    if (this.loading) {
      return;
    }
    if (this.forgotForm.invalid) {
      this.forgotForm.markAllAsTouched();
      return;
    }

    const email = this.forgotForm.controls.email.value?.trim() || '';
    this.loading = true;

    this.authService.forgotPassword(email).subscribe({
      next: () => {
        this.loading = false;
        Swal.fire({
          icon: 'success',
          title: 'Código enviado',
          text: 'Te enviamos un código de verificación a tu correo.',
          timer: 1800,
          showConfirmButton: false
        }).then(() => this.router.navigate(['/reset-password'], { queryParams: { email } }));
      },
      error: (err: any) => {
        this.loading = false;
        const mensaje = err?.error?.message || 'No se pudo enviar el código. Intenta nuevamente.';
        Swal.fire({
          icon: 'error',
          title: 'Error al solicitar el código',
          text: Array.isArray(mensaje) ? mensaje.join(', ') : mensaje,
          confirmButtonColor: '#4f46e5'
        });
      }
    });
  }
}
