import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Subject } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ApiService } from '../../../shared/services/api.service';
import { TagifyInput } from '../../../shared/components/tagify-input/tagify-input';

interface UserEntry {
  username: string;
  department: string;
  skills: string[];
  dateOfJoining: string;
  email: string;
  gender: string;
}

@Component({
  selector: 'app-user-management',
  imports: [FormsModule, TagifyInput],
  templateUrl: './user-management.html',
  styleUrl: './user-management.css',
})
export class UserManagement implements OnInit {
  private readonly api = inject(ApiService);
  private readonly load$ = new Subject<void>();

  showForm = false;
  users: UserEntry[] = [];
  user: UserEntry = this.emptyUser();
  isLoading = false;

  constructor() {
    this.load$
      .pipe(
        switchMap(() => {
          this.isLoading = true;
          return this.api.get<UserEntry[]>('/users');
        }),
        takeUntilDestroyed(),
      )
      .subscribe({
        next: (data) => {
          this.users = data;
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

  get totalUsers(): number {
    return this.users.length;
  }

  get uniqueDepartments(): number {
    return new Set(this.users.map((u) => u.department).filter(Boolean)).size;
  }

  get uniqueSkills(): number {
    return new Set(this.users.flatMap((u) => u.skills).filter(Boolean)).size;
  }

  private emptyUser(): UserEntry {
    return { username: '', department: '', skills: [], dateOfJoining: '', email: '', gender: '' };
  }

  saveUser(): void {
    this.api.post<UserEntry>('/users', this.user).subscribe({
      next: () => {
        this.load$.next(); // refresh list — switchMap cancels any previous in-flight GET
        this.clear();
        this.showForm = false;
      },
      error: (err) => console.error('Save user failed:', err),
    });
  }

  clear(): void {
    this.user = this.emptyUser();
  }
}
