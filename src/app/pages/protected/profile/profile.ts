import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Subject } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ApiService } from '../../../shared/services/api.service';

interface ProfileData {
  fullName: string;
  email: string;
}

@Component({
  selector: 'app-profile',
  imports: [FormsModule],
  templateUrl: './profile.html',
  styleUrl: './profile.css',
})
export class Profile implements OnInit {
  private readonly api = inject(ApiService);
  private readonly load$ = new Subject<void>();

  fullName = '';
  email = '';
  currentPassword = '';
  newPassword = '';
  confirmPassword = '';

  profileSaved = false;
  passwordSaved = false;
  passwordMismatch = false;
  isLoading = false;

  constructor() {
    this.load$
      .pipe(
        switchMap(() => {
          this.isLoading = true;
          return this.api.get<ProfileData>('/profile');
        }),
        takeUntilDestroyed(),
      )
      .subscribe({
        next: (data) => {
          this.fullName = data.fullName;
          this.email = data.email;
          this.isLoading = false;
        },
        error: () => {
          this.isLoading = false;
        },
      });
  }

  ngOnInit(): void {
    this.load$.next();
  }

  saveProfile(): void {
    this.api
      .put<ProfileData>('/profile', { fullName: this.fullName, email: this.email })
      .subscribe({
        next: () => {
          this.profileSaved = true;
          setTimeout(() => (this.profileSaved = false), 3000);
        },
        error: (err) => console.error('Save profile failed:', err),
      });
  }

  changePassword(): void {
    this.passwordMismatch = false;
    if (this.newPassword !== this.confirmPassword) {
      this.passwordMismatch = true;
      return;
    }
    this.api
      .put<void>('/profile/password', {
        currentPassword: this.currentPassword,
        newPassword: this.newPassword,
      })
      .subscribe({
        next: () => {
          this.passwordSaved = true;
          this.currentPassword = '';
          this.newPassword = '';
          this.confirmPassword = '';
          setTimeout(() => (this.passwordSaved = false), 3000);
        },
        error: (err) => console.error('Change password failed:', err),
      });
  }

  clearPassword(): void {
    this.currentPassword = '';
    this.newPassword = '';
    this.confirmPassword = '';
    this.passwordMismatch = false;
  }
}
