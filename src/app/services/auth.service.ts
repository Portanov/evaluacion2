import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthResponse, User } from '../models/models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly tokenKey = 'evaluacion2_token';
  private readonly userKey = 'evaluacion2_user';
  private readonly baseUrl = `${environment.apiUrl}/auth`;

  login(credentials: { email: string; password: string }): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.baseUrl}/login`, credentials)
      .pipe(tap(({ token }) => this.setToken(token)));
  }

  register(payload: {
    name: string;
    lastname: string;
    email: string;
    password: string;
  }): Observable<User[]> {
    return this.http.post<User[]>(`${this.baseUrl}/register`, payload);
  }

  setToken(token: string): void {
    localStorage.setItem(this.tokenKey, token);
  }
  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }
  isAuthenticated(): boolean {
    return !!this.getToken();
  }
  setCurrentUser(user: User): void {
    localStorage.setItem(this.userKey, JSON.stringify(user));
  }
  getCurrentUser(): User | null {
    const value = localStorage.getItem(this.userKey);
    return value ? (JSON.parse(value) as User) : null;
  }
  logout(): void {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);
    void this.router.navigate(['/login']);
  }
}
