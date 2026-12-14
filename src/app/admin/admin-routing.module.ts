import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { PerfilComponent } from './components/perfil/perfil.component';
import { AppLayoutComponent } from './layout/app.layout.component';
import { DepartamentoComponent } from './departamento/departamento.component';
import { EmpleadoComponent } from './empleado/empleado.component';
import { CargoComponent } from './cargo/cargo.component';
import { UsuarioComponent } from './usuario/usuario.component';
import { RoleComponent } from './role/role.component';

const routes: Routes = [
  {
    path: "",
    component: AppLayoutComponent,
    children: [
      {
        path: "",
        redirectTo: "empleado",
        pathMatch: "full"
      },
      {
        path: "perfil",
        component: PerfilComponent
      },
      {
        path: "empleado",
        component: EmpleadoComponent
      },
      {
        path: "departamento",
        component: DepartamentoComponent
      },
      {
        path: "cargo",
        component: CargoComponent
      },
      {
        path: "usuario",
        component: UsuarioComponent
      },
      {
        path: "role",
        component: RoleComponent
      },
      {
        path: "**",
        redirectTo: "empleado"
      }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AdminRoutingModule { }
