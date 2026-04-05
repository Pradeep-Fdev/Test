import { Component } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-register',
  imports: [FormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.css',
})
export class Register {
  name = '';
  email = '';
  password = '';
  confirmPassword = '';
  submitted = false;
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

  get passwordsMatch(): boolean {
    return this.password === this.confirmPassword;
  }

  get emailValid(): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.email);
  }

  constructor(private readonly router: Router) {}

  onSubmit(form: NgForm): void {
    this.submitted = true;
    this.apiError = '';

    if (form.invalid || !this.passwordValid || !this.passwordsMatch) {
      return;
    }

    const payload = {
      name: this.name.trim(),
      email: this.email.trim().toLowerCase(),
      password: this.password,
    };

    console.log('Register form data:', payload);

    // TODO: call auth service — on failure set this.apiError = error.message
  }
}
