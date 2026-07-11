import { Component, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

export interface Categoria {
  id: number;
  nombre: string;
  descripcion: string;
}

@Component({
  selector: 'app-categorias',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './categorias.html',
  styleUrl: './categorias.scss',
})
export class Categorias {
  categorias = signal<Categoria[]>([]);
  loading = signal(false);

  // Propiedades para el formulario
  formNombre = '';
  formDescripcion = '';
  editandoId: number | null = null;

  constructor(private http: HttpClient) {
    this.cargarCategorias();
  }

  cargarCategorias() {
    this.loading.set(true);

    this.http.get<Categoria[]>('http://localhost:7091/api/v1/categorias')
      .subscribe({
        next: data => this.categorias.set(data),
        complete: () => this.loading.set(false),
        error: () => {},
      });
  }

  crearCategoria() {
    if (!this.formNombre || !this.formDescripcion) return;

    const nuevaCategoria = {
      nombre: this.formNombre,
      descripcion: this.formDescripcion
    };

    this.http.post<Categoria>('http://localhost:7091/api/v1/categorias', nuevaCategoria)
      .subscribe(() => {
        this.limpiarFormulario();
        this.cargarCategorias();
      });
  }

  iniciarEdicion(cat: Categoria) {
    this.editandoId = cat.id;
    this.formNombre = cat.nombre;
    this.formDescripcion = cat.descripcion;
  }

  guardarEdicion() {
    if (!this.editandoId) return;

    const categoriaEditada = {
      nombre: this.formNombre,
      descripcion: this.formDescripcion
    };

    this.http.put<Categoria>(`http://localhost:7091/api/v1/categorias/${this.editandoId}`, categoriaEditada)
      .subscribe(() => {
        this.limpiarFormulario();
        this.cargarCategorias();
      });
  }

  cancelarEdicion() {
    this.limpiarFormulario();
  }

  eliminarCategoria(id: number) {
    if (confirm('¿Está seguro de eliminar esta categoría?')) {
      this.http.delete(`http://localhost:7091/api/v1/categorias/${id}`)
        .subscribe(() => {
          this.cargarCategorias();
        });
    }
  }

  private limpiarFormulario() {
    this.formNombre = '';
    this.formDescripcion = '';
    this.editandoId = null;
  }
}
