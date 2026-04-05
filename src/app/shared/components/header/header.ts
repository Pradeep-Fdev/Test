import { Component, HostListener, Output, EventEmitter } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-header',
  imports: [RouterLink],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header {
  username = 'Admin';
  dropdownOpen = false;

  @Output() menuToggle = new EventEmitter<void>();

  constructor(private readonly router: Router) {}

  toggleDropdown(): void {
    this.dropdownOpen = !this.dropdownOpen;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (!target.closest('.position-relative')) {
      this.dropdownOpen = false;
    }
  }

  signOut(): void {
    this.dropdownOpen = false;
    // TODO: clear auth token via auth service
    this.router.navigate(['/login']);
  }
}
