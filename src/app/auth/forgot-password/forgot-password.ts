import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-forgot-password',
  imports: [FormsModule, RouterLink],
  templateUrl: './forgot-password.html',
  styleUrl: './forgot-password.css',
})
export class ForgotPassword {
  email = '';
  submitted = false;

  constructor(private router: Router) {}

  onSubmit(): void {
    // TODO: call auth service to send reset email
    this.submitted = true;
    console.log('Forgot password:', this.email);
  }
}
