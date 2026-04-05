import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Subject } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ApiService } from '../../../shared/services/api.service';

interface EffortEntry {
  projectName: string;
  effortsGiven: number | null;
  date: string;
  authorName: string;
  clientName: string;
  fileName: string;
  status: string;
}

@Component({
  selector: 'app-efforts',
  imports: [FormsModule],
  templateUrl: './efforts.html',
  styleUrl: './efforts.css',
})
export class Efforts implements OnInit {
  private readonly api = inject(ApiService);
  private readonly load$ = new Subject<void>();

  showForm = false;
  entries: EffortEntry[] = [];
  entry: EffortEntry = this.emptyEntry();
  selectedFile: File | null = null;
  isLoading = false;

  constructor() {
    this.load$
      .pipe(
        switchMap(() => {
          this.isLoading = true;
          return this.api.get<EffortEntry[]>('/efforts');
        }),
        takeUntilDestroyed(),
      )
      .subscribe({
        next: (data) => {
          this.entries = data;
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

  get totalEfforts(): number {
    return this.entries.reduce((sum, e) => sum + (e.effortsGiven ?? 0), 0);
  }

  get uniqueAuthors(): number {
    return new Set(this.entries.map((e) => e.authorName).filter(Boolean)).size;
  }

  private emptyEntry(): EffortEntry {
    return {
      projectName: '',
      effortsGiven: null,
      date: '',
      authorName: '',
      clientName: '',
      fileName: '',
      status: 'Pending',
    };
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.selectedFile = input.files[0];
      this.entry.fileName = this.selectedFile.name;
    }
  }

  saveEntry(): void {
    this.api.post<EffortEntry>('/efforts', this.entry).subscribe({
      next: () => {
        this.load$.next(); // refresh list — switchMap cancels any previous in-flight GET
        this.clear();
        this.showForm = false;
      },
      error: (err) => console.error('Save effort failed:', err),
    });
  }

  clear(): void {
    this.entry = this.emptyEntry();
    this.selectedFile = null;
  }
}
