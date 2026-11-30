import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  imports: [CommonModule, FormsModule, RouterLink],
  selector: 'app-register',
  styleUrl: './register.css',
  templateUrl: './register.html',
})
export class Register {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  form = { name: '', lastname: '', email: '', password: '' };
  loading = false;
  error = '';
  submit(): void {
    this.error = '';
    this.loading = true;
    this.auth.register(this.form).subscribe({
      next: () => {
        this.loading = false;
        void this.router.navigate(['/login']);
      },
      error: (e) => {
        this.loading = false;
        this.error = e.error?.message ?? 'No se pudo crear la cuenta.';
      },
    });
  }
}
