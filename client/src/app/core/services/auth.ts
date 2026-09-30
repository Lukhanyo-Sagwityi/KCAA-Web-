import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { LoginRequest, LoginResponse } from '../models/auth.models';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly apiUrl =
    `${environment.apiBaseUrl}/api/SecurityOfficers`;

  constructor(private http: HttpClient) {}

  login(request: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(
      `${this.apiUrl}/login`,
      request
    );
  }

  saveSession(response: LoginResponse): void {
    localStorage.setItem('kcaa_token', response.token);

    localStorage.setItem(
      'kcaa_user',
      JSON.stringify({
        securityOfficerId: response.securityOfficerId,
        fullName: response.fullName,
        email: response.email,
        role: response.role
      })
    );
  }

  getToken(): string | null {
    return localStorage.getItem('kcaa_token');
  }

  getCurrentUser(): any {
    const user = localStorage.getItem('kcaa_user');
    return user ? JSON.parse(user) : null;
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  logout(): void {
    localStorage.removeItem('kcaa_token');
    localStorage.removeItem('kcaa_user');
  }
}