import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { LocalStorageService } from './local-storage.service';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly localStorageService = inject(LocalStorageService);
  private readonly router = inject(Router);

  isAuthenticated(): boolean {
    return !!this.localStorageService.getItem('auth_token');
  }

  getToken(): string | null {
    return this.localStorageService.getItem('auth_token');
  }

  getUserRole(): string | null {
    return this.localStorageService.getItem('user_role');
  }

  login(token: string, role: string): void {
    this.localStorageService.setItem('auth_token', token);
    this.localStorageService.setItem('user_role', role);
  }
  
  logout(): void {
    this.localStorageService.removeItem('auth_token');
    this.localStorageService.removeItem('user_role');
    this.router.navigate(['/login']);
  }
}
