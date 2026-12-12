import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthResponse } from '../../shared/models/auth.model';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly apiUrl = `${environment.apiUrl}/auth`;

  constructor(private http: HttpClient) {}

  login(email: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, { email, password });
  }

  saveToken(token: string): void {
    localStorage.setItem('token', token);
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  logout(): void {
    localStorage.removeItem('token');
  }

  /** True only when there is a readable token that has not expired. The API checks the signature. */
  isLogged(): boolean {
    const { exp } = this.readToken();
    return typeof exp === 'number' && exp * 1000 > Date.now();
  }

  /** Email of the user, taken from the token. */
  getEmail(): string {
    return this.readToken().sub ?? '';
  }

  /** Content of the token, or an empty object if there is none or it cannot be read. */
  private readToken(): { sub?: string; exp?: number } {
    try {
      const payload = (this.getToken() ?? '').split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      return JSON.parse(atob(payload)) ?? {};
    } catch {
      return {};
    }
  }
}
