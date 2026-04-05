import { Component } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-login',
  imports: [FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  email = '';
  password = '';
  submitted = false;
  showPassword = false;
  apiError = '';

  get passwordRules() {
    return {
      minLength: this.password.length >= 8,
      hasLower: /[a-z]/.test(this.password),
      hasUpper: /[A-Z]/.test(this.password),
      hasNumber: /\d/.test(this.password),
    };
  }

  get passwordValid(): boolean {
    const r = this.passwordRules;
    return r.minLength && r.hasLower && r.hasUpper && r.hasNumber;
  }

  constructor(private readonly router: Router) {}

  onSubmit(form: NgForm): void {
    this.submitted = true;
    this.apiError = '';

    if (form.invalid || !this.passwordValid) {
      return;
    }

    const payload = {
      email: this.email.trim(),
      password: this.password,
    };

    console.log('Login form data:', payload);

    // On API failure: this.apiError = error.message;
  }
}
