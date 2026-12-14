import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CheckboxModule } from 'primeng/checkbox';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { RippleModule } from 'primeng/ripple';
import { AuthService } from '../../services/auth.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    ButtonModule,
    CheckboxModule,
    InputTextModule,
    PasswordModule,
    RippleModule
  ],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  cargando = false;

  loginForm = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [Validators.required, Validators.minLength(6)]),
    recuerdame: new FormControl(false)
  });

  ngOnInit(): void {
    if (typeof window === 'undefined') {
      return;
    }

    const correoGuardado = window.localStorage.getItem('remember_email');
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

  funIngresar(): void {
    this.iniciarSesion();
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
        if (typeof window !== 'undefined') {
          if (recuerdame) {
            window.localStorage.setItem('remember_email', credenciales.email);
          } else {
            window.localStorage.removeItem('remember_email');
          }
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

}
