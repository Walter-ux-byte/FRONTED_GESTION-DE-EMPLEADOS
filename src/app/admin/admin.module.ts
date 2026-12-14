import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { AdminRoutingModule } from './admin-routing.module';
import { PerfilComponent } from './components/perfil/perfil.component';
import { LayoutComponent } from './layout/layout.component';
import { AppLayoutModule } from './layout/app.layout.module';
import { DepartamentoComponent } from './departamento/departamento.component';
import { PrimengModule } from '../primeng/primeng.module';
import { EmpleadoComponent } from './empleado/empleado.component';
import { CargoComponent } from './cargo/cargo.component';
import { UsuarioComponent } from './usuario/usuario.component';
import { RoleComponent } from './role/role.component';

@NgModule({
  declarations: [
    PerfilComponent,
    LayoutComponent,
    DepartamentoComponent,
    EmpleadoComponent,
    CargoComponent,
    UsuarioComponent,
    RoleComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    AdminRoutingModule,
    AppLayoutModule,
    PrimengModule
  ]
})
export class AdminModule { }