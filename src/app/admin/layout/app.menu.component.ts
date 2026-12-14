import { OnInit } from '@angular/core';
import { Component } from '@angular/core';
import { LayoutService } from './service/app.layout.service';

@Component({
    selector: 'app-menu',
    templateUrl: './app.menu.component.html'
})
export class AppMenuComponent implements OnInit {

    model: any[] = [];

    constructor(public layoutService: LayoutService) { }

    ngOnInit() {
        this.model = [
            {
                label: 'ADMINISTRACIÓN',
                items: [
                    { label: 'Inicio', icon: 'pi pi-fw pi-home', routerLink: ['/admin'] },
                    { label: 'Perfil', icon: 'pi pi-fw pi-user', routerLink: ['/admin/perfil'] }
                ]
            },
            {
                label: 'GESTIÓN DE EMPLEADOS',
                items: [
                    { label: 'Empleados', icon: 'pi pi-fw pi-users', routerLink: ['/admin/empleado'] },
                    { label: 'Departamentos', icon: 'pi pi-fw pi-building', routerLink: ['/admin/departamento'] },
                    { label: 'Cargos', icon: 'pi pi-fw pi-briefcase', routerLink: ['/admin/cargo'] }
                ]
            },
            {
                label: 'ROLES Y USUARIO',
                items: [
                    { label: 'Usuarios', icon: 'pi pi-fw pi-user-edit', routerLink: ['/admin/usuario'] },
                    { label: 'Roles', icon: 'pi pi-fw pi-shield', routerLink: ['/admin/role'] }
                ]
            }
        ];
    }
}