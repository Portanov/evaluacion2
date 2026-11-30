import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, timeout } from 'rxjs';
import { environment } from '../../environments/environment';
import { User } from '../models/models';

@Injectable({ providedIn: 'root' })
export class UsersService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/users`;

  getAll(): Observable<User[]> {
    // Avoid leaving the users screen in an endless loading state if the API stalls.
    return this.http.get<User[]>(this.url).pipe(timeout(15000));
  }
  getById(id: string): Observable<User> {
    return this.http.get<User>(`${this.url}/${id}`);
  }
  create(user: Omit<User, 'id' | 'created_at'> & { password?: string }): Observable<User[]> {
    return this.http.post<User[]>(this.url, user);
  }
  update(id: string, user: Partial<User>): Observable<User[]> {
    return this.http.put<User[]>(`${this.url}/${id}`, user);
  }
  delete(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.url}/${id}`);
  }
}
