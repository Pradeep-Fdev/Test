import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Subject } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ApiService } from '../../../shared/services/api.service';

interface Resource {
  name: string;
  department: string;
  capacityPerDay: number;
  allocated: number;
}

@Component({
  selector: 'app-daily-consumption',
  imports: [FormsModule],
  templateUrl: './daily-consumption.html',
  styleUrl: './daily-consumption.css',
})
export class DailyConsumption implements OnInit {
  private readonly api = inject(ApiService);
  private readonly load$ = new Subject<void>();

  resources: Resource[] = [];
  isLoading = false;

  selectedDate = this.formatDate(new Date());
  quickDates: { label: string; value: string }[] = [];

  constructor() {
    this.buildQuickDates();

    this.load$
      .pipe(
        switchMap(() => {
          this.isLoading = true;
          return this.api.get<Resource[]>(`/daily-consumption?date=${this.selectedDate}`);
        }),
        takeUntilDestroyed(),
      )
      .subscribe({
        next: (data) => {
          this.resources = data;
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

  // --- Stats ---

  get totalResources(): number {
    return this.resources.length;
  }

  get fullyFree(): number {
    return this.resources.filter((r) => r.allocated === 0).length;
  }

  get partiallyOccupied(): number {
    return this.resources.filter((r) => r.allocated > 0 && r.allocated < r.capacityPerDay).length;
  }

  get overAllocated(): number {
    return this.resources.filter((r) => r.allocated > r.capacityPerDay).length;
  }

  // --- Derived helpers ---

  available(r: Resource): number {
    return Math.max(r.capacityPerDay - r.allocated, 0);
  }

  occupancy(r: Resource): number {
    if (r.capacityPerDay === 0) return 0;
    return Math.round((r.allocated / r.capacityPerDay) * 100);
  }

  initials(name: string): string {
    return name
      .split(/\s+/)
      .map((w) => w[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }

  avatarColor(name: string): string {
    const colors = [
      '#5d9cec',
      '#7ec8a0',
      '#f4a261',
      '#e76f7a',
      '#9b59b6',
      '#3fc1c9',
      '#d4a373',
      '#6c757d',
    ];
    let hash = 0;
    for (const ch of name) hash = (ch.codePointAt(0) ?? 0) + ((hash << 5) - hash);
    return colors[Math.abs(hash) % colors.length];
  }

  statusColor(r: Resource): string {
    const pct = this.occupancy(r);
    if (pct === 0) return '#3aaf85';
    if (pct <= 100) return '#f4a261';
    return '#e76f7a';
  }

  // --- Date navigation ---

  selectQuickDate(value: string): void {
    this.selectedDate = value;
    this.load$.next();
  }

  onDateChange(): void {
    this.load$.next();
  }

  private buildQuickDates(): void {
    const today = new Date();
    this.quickDates = [{ label: 'Today', value: this.formatDate(today) }];

    for (let i = 1; i <= 4; i++) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      this.quickDates.push({
        label: i === 1 ? 'Yesterday' : this.shortDate(d),
        value: this.formatDate(d),
      });
    }
  }

  private formatDate(d: Date): string {
    return d.toISOString().slice(0, 10);
  }

  private shortDate(d: Date): string {
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }
}
