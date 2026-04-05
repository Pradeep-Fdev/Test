import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Subject } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ApiService } from '../../../shared/services/api.service';
import { QuillEditor } from '../../../shared/components/quill-editor/quill-editor';

interface UseCase {
  name: string;
  estHrs: number | null;
  approved: boolean;
  status: string;
}

interface ProjectEntry {
  projectName: string;
  clientName: string;
  startDate: string;
  endDate: string;
  description: string;
  manDays: number | null;
  status: string;
  useCases: UseCase[];
  resources: string[];
}

@Component({
  selector: 'app-projects',
  imports: [FormsModule, QuillEditor],
  templateUrl: './projects.html',
  styleUrl: './projects.css',
})
export class Projects implements OnInit {
  private readonly api = inject(ApiService);
  private readonly load$ = new Subject<void>();

  showForm = false;
  projects: ProjectEntry[] = [];
  project: ProjectEntry = this.emptyProject();
  newResource = '';
  isLoading = false;
  submitted = false;

  constructor() {
    this.load$
      .pipe(
        switchMap(() => {
          this.isLoading = true;
          return this.api.get<ProjectEntry[]>('/projects');
        }),
        takeUntilDestroyed(),
      )
      .subscribe({
        next: (data) => {
          this.projects = data;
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

  get totalProjects(): number {
    return this.projects.length;
  }
  get inProgress(): number {
    return this.projects.filter((p) => p.status === 'In Progress').length;
  }
  get pendingApproval(): number {
    return this.projects.filter((p) => p.status === 'Pending Approval').length;
  }
  get closedThisMonth(): number {
    const now = new Date();
    return this.projects.filter((p) => {
      if (p.status !== 'Closed') return false;
      const end = new Date(p.endDate);
      return end.getMonth() === now.getMonth() && end.getFullYear() === now.getFullYear();
    }).length;
  }

  private emptyProject(): ProjectEntry {
    return {
      projectName: '',
      clientName: '',
      startDate: '',
      endDate: '',
      description: '',
      manDays: null,
      status: 'In Progress',
      useCases: [],
      resources: [],
    };
  }

  addUseCase(): void {
    this.project.useCases.push({ name: '', estHrs: null, approved: false, status: 'Open' });
  }

  removeUseCase(index: number): void {
    this.project.useCases.splice(index, 1);
  }

  addResource(): void {
    if (this.newResource.trim()) {
      this.project.resources.push(this.newResource.trim());
      this.newResource = '';
    }
  }

  removeResource(index: number): void {
    this.project.resources.splice(index, 1);
  }

  onDocumentSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files?.length) console.log('Document:', input.files[0].name);
  }

  onApprovalSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files?.length) console.log('Approval:', input.files[0].name);
  }

  leadTime(p: ProjectEntry): number {
    if (!p.startDate || !p.endDate) return 0;
    return Math.round((new Date(p.endDate).getTime() - new Date(p.startDate).getTime()) / 86400000);
  }

  saveProject(): void {
    this.submitted = true;
    if (!this.projectValid()) return;

    this.api.post<ProjectEntry>('/projects', this.project).subscribe({
      next: () => {
        this.load$.next();
        this.clear();
        this.showForm = false;
        this.submitted = false;
      },
      error: (err) => console.error('Save project failed:', err),
    });
  }

  clear(): void {
    this.project = this.emptyProject();
    this.newResource = '';
    this.submitted = false;
  }

  projectValid(): boolean {
    return (
      this.project.projectName.trim() !== '' &&
      this.project.clientName.trim() !== '' &&
      this.project.startDate !== '' &&
      this.project.endDate !== '' &&
      new Date(this.project.startDate) <= new Date(this.project.endDate)
    );
  }
}
