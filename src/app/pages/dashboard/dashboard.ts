import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { UsersService } from '../../services/users.service';
import { User } from '../../models/models';

@Component({
  imports: [CommonModule, RouterLink],
  selector: 'app-dashboard',
  styleUrl: './dashboard.css',
  templateUrl: './dashboard.html',
})
export class Dashboard {
  private readonly usersService = inject(UsersService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly changeDetector = inject(ChangeDetectorRef);
  users: User[] = [];
  loading = true;
  error = '';
  get currentUser(): User | null {
    return this.auth.getCurrentUser();
  }
  constructor() {
    this.usersService.getAll().subscribe({
      next: (users) => {
        this.users = users;
        this.loading = false;
        this.changeDetector.markForCheck();
      },
      error: () => {
        this.error = 'No se pudieron cargar los datos.';
        this.loading = false;
        this.changeDetector.markForCheck();
      },
    });
  }
  logout(): void {
    this.auth.logout();
  }
  goUsers(): void {
    void this.router.navigate(['/users']);
  }
}
