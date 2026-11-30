import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { UsersService } from '../../services/users.service';
import { AuthService } from '../../services/auth.service';
import { User } from '../../models/models';

@Component({
  imports: [CommonModule, FormsModule, RouterLink],
  selector: 'app-users',
  styleUrl: './users.css',
  templateUrl: './users.html',
})
export class Users {
  private readonly service = inject(UsersService);
  private readonly auth = inject(AuthService);
  private readonly changeDetector = inject(ChangeDetectorRef);
  users: User[] = [];
  filtered: User[] = [];
  search = '';
  loading = true;
  error = '';
  selected: User | null = null;
  editing = false;
  saving = false;
  form: { name: string; lastname: string; email: string; password?: string } = {
    name: '',
    lastname: '',
    email: '',
  };
  constructor() {
    this.load();
  }
  load(): void {
    this.service.getAll().subscribe({
      next: (users) => {
        this.users = users;
        this.applyFilter();
        this.loading = false;
        this.changeDetector.markForCheck();
      },
      error: (e) => {
        this.error = e.name === 'TimeoutError'
          ? 'La API tardó más de 15 segundos en responder. Intenta actualizar la página.'
          : e.error?.message ?? 'No se pudieron cargar los usuarios.';
        this.loading = false;
        this.changeDetector.markForCheck();
      },
    });
  }
  applyFilter(): void {
    const query = this.search.toLowerCase();
    this.filtered = this.users.filter((u) =>
      `${u.name} ${u.lastname} ${u.email}`.toLowerCase().includes(query),
    );
  }
  open(user?: User): void {
    this.selected = user ?? null;
    this.editing = true;
    this.form = user
      ? { name: user.name, lastname: user.lastname, email: user.email }
      : { name: '', lastname: '', email: '', password: '' };
  }
  close(): void {
    this.editing = false;
    this.selected = null;
  }
  save(): void {
    this.saving = true;
    const request = this.selected
      ? this.service.update(this.selected.id, this.form)
      : this.service.create(this.form);
    request.subscribe({
      next: () => {
        this.close();
        this.saving = false;
        this.changeDetector.markForCheck();
        this.load();
      },
      error: (e) => {
        this.error = e.error?.message ?? 'No se pudo guardar el usuario.';
        this.saving = false;
        this.changeDetector.markForCheck();
      },
    });
  }
  remove(user: User): void {
    if (!confirm(`¿Eliminar a ${user.name} ${user.lastname}?`)) return;
    this.service
      .delete(user.id)
      .subscribe({
        next: () => this.load(),
        error: () => {
          this.error = 'No se pudo eliminar el usuario.';
          this.changeDetector.markForCheck();
        },
      });
  }
  logout(): void {
    this.auth.logout();
  }
}
