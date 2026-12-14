import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AbstractControl, FormControl, FormGroup, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import Swal from 'sweetalert2';

const passwordsMatchValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const newPassword = control.get('newPassword')?.value;
  const confirmPassword = control.get('confirmPassword')?.value;

  return confirmPassword && newPassword !== confirmPassword ? { passwordsMismatch: true } : null;
};

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './reset-password.component.html',
  styleUrl: './reset-password.component.scss'
})
export class ResetPasswordComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly router = inject(Router);

  loading = false;

  resetForm = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
    code: new FormControl('', [Validators.required, Validators.pattern(/^\d{6}$/)]),
    newPassword: new FormControl('', [Validators.required, Validators.minLength(6)]),
    confirmPassword: new FormControl('', [Validators.required])
  }, { validators: passwordsMatchValidator });

  ngOnInit(): void {
    const email = this.activatedRoute.snapshot.queryParamMap.get('email');
    if (email) {
      this.resetForm.patchValue({ email });
    }
  }

  get email() {
    return this.resetForm.get('email');
  }

  get code() {
    return this.resetForm.get('code');
  }

  get newPassword() {
    return this.resetForm.get('newPassword');
  }

  get confirmPassword() {
    return this.resetForm.get('confirmPassword');
  }

  actualizarContrasena(): void {
    if (this.loading) {
      return;
    }
    if (this.resetForm.invalid) {
      this.resetForm.markAllAsTouched();
      return;
    }

    const { email, code, newPassword } = this.resetForm.getRawValue();
    this.loading = true;

    this.authService.resetPassword({
      email: email!.trim(),
      code: code!,
      newPassword: newPassword!
    }).subscribe({
      next: () => {
        this.loading = false;
        Swal.fire({
          icon: 'success',
          title: 'Contraseña actualizada correctamente',
          timer: 1800,
          showConfirmButton: false
        }).then(() => this.router.navigate(['/login']));
      },
      error: (err: any) => {
        this.loading = false;
        const mensaje = err?.error?.message || 'No se pudo actualizar la contraseña. Verifica el código e intenta nuevamente.';
        Swal.fire({
          icon: 'error',
          title: 'Error al restablecer la contraseña',
          text: Array.isArray(mensaje) ? mensaje.join(', ') : mensaje,
          confirmButtonColor: '#4f46e5'
        });
      }
    });
  }
}
