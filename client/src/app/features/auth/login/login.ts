import { Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-login',
  imports: [FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {
  email = '';
  password = '';
  isLoading = false;

  constructor(
    private authService: AuthService,
    private router: Router,
    private toastService: ToastService
  ) {}

  login(): void {
    if (this.isLoading) {
      return;
    }

    if (!this.email.trim() || !this.password.trim()) {
      this.toastService.error(
        'Email and password are required.'
      );
      return;
    }

    this.isLoading = true;

    this.authService.login({
      email: this.email.trim(),
      password: this.password
    }).subscribe({
      next: (response) => {
        this.authService.saveSession(response);

        this.toastService.success(
          'Login successful.'
        );

        this.isLoading = false;

        this.router.navigate(['/dashboard']);
      },

      error: (error) => {
        console.error(error);

        this.toastService.error(
          'Invalid email or password, or this account is disabled.'
        );

        this.isLoading = false;
      }
    });
  }
}