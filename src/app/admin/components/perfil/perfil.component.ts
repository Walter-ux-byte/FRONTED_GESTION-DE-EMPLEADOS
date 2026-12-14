import { Component, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../auth/services/auth.service';

@Component({
  selector: 'app-perfil',
  templateUrl: './perfil.component.html',
  styleUrl: './perfil.component.scss'
})
export class PerfilComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  usuarioId: number | null = null;
  email: string = '';

  ngOnInit(): void {
    const token = this.authService.obtenerToken();
    if (!token) {
      return;
    }

    try {
      const payloadSegment = token.split('.')[1];
      if (!payloadSegment) {
        return;
      }
      const normalized = payloadSegment.replace(/-/g, '+').replace(/_/g, '/');
      const decoded = JSON.parse(atob(normalized));
      this.usuarioId = decoded?.id ?? null;
      this.email = decoded?.email ?? '';
    } catch {
      this.email = '';
    }
  }

  cerrarSesion(): void {
    this.authService.cerrarSesion();
    this.router.navigate(['/auth/login']);
  }
}
