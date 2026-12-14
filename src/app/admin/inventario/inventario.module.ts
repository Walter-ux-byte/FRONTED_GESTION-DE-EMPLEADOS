import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProductoComponent } from './components/producto/producto.component';
import { CategoriaComponent } from './components/categoria/categoria.component';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { PrimengModule } from '../../primeng/primeng.module';

@NgModule({
  declarations: [
    ProductoComponent,
    CategoriaComponent
  ],
  exports: [
    ProductoComponent,
    CategoriaComponent
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    PrimengModule
  ]
})
export class InventarioModule { }