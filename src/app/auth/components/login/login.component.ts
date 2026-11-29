import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  cargando = false;
  mostrarModalRecuperar = false;

  loginForm = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [Validators.required, Validators.minLength(6)]),
    recuerdame: new FormControl(false)
  });

  forgotForm = new FormGroup({
    forgotEmail: new FormControl('', [Validators.required, Validators.email])
  });

  ngOnInit(): void {
    const correoGuardado = localStorage.getItem('remember_email');
    if (correoGuardado) {
      this.loginForm.patchValue({
        email: correoGuardado,
        recuerdame: true
      });
    }
  }

  get email() {
    return this.loginForm.get('email');
  }

  get password() {
    return this.loginForm.get('password');
  }

  get forgotEmail() {
    return this.forgotForm.get('forgotEmail');
  }

  iniciarSesion(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    const { email, password, recuerdame } = this.loginForm.value;
    const credenciales = { email: email!.trim(), password: password! };

    this.cargando = true;

    this.authService.login(credenciales).subscribe({
      next: (res: any) => {
        this.cargando = false;

        // Gestión de recuérdame
        if (recuerdame) {
          localStorage.setItem('remember_email', credenciales.email);
        } else {
          localStorage.removeItem('remember_email');
        }

        // Guardar token JWT si el backend lo retorna
        const token = res?.token || res?.access_token;
        if (token) {
          this.authService.guardarToken(token, !!recuerdame);
        }

        Swal.fire({
          icon: 'success',
          title: '¡Bienvenido!',
          text: 'Inicio de sesión exitoso.',
          timer: 1500,
          showConfirmButton: false
        });

        this.router.navigate(['/admin']);
      },
      error: (err: any) => {
        this.cargando = false;
        const mensaje = err?.error?.message || 'Credenciales inválidas. Por favor verifique sus datos.';
        Swal.fire({
          icon: 'error',
          title: 'Error de acceso',
          text: Array.isArray(mensaje) ? mensaje.join(', ') : mensaje,
          confirmButtonColor: '#4f46e5'
        });
      }
    });
  }

  abrirModalRecuperar(): void {
    this.forgotForm.reset({
      forgotEmail: this.loginForm.get('email')?.value || ''
    });
    this.mostrarModalRecuperar = true;
  }

  cerrarModalRecuperar(): void {
    this.mostrarModalRecuperar = false;
    this.forgotForm.reset();
  }

  solicitarRecuperacion(): void {
    if (this.forgotForm.invalid) {
      this.forgotForm.markAllAsTouched();
      return;
    }

    const email = this.forgotForm.get('forgotEmail')?.value?.trim() || '';

    this.cargando = true;
    this.authService.forgotPassword(email).subscribe({
      next: () => {
        this.cargando = false;
        this.cerrarModalRecuperar();
        Swal.fire({
          icon: 'success',
          title: 'Solicitud enviada',
          text: 'Si el correo existe en nuestro sistema, recibirás instrucciones para restablecer tu contraseña.',
          confirmButtonColor: '#4f46e5'
        });
      },
      error: () => {
        // Por seguridad y experiencia de usuario, mostramos confirmación o mensaje amigable
        this.cargando = false;
        this.cerrarModalRecuperar();
        Swal.fire({
          icon: 'info',
          title: 'Solicitud procesada',
          text: 'Si el correo está registrado, se enviarán las instrucciones correspondientes.',
          confirmButtonColor: '#4f46e5'
        });
      }
    });
  }
}
