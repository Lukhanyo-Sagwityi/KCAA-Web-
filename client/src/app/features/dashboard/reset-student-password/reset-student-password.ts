import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

import { environment } from '../../../../environments/environment';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-reset-student-password',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './reset-student-password.html',
  styleUrl: './reset-student-password.css'
})
export class ResetStudentPassword {

  studentEmail = '';
  newPassword = '';
  confirmPassword = '';

  isSaving = false;

  private readonly apiUrl =
    `${environment.apiBaseUrl}/api/Students`;

  constructor(
    private http: HttpClient,
    private toastService: ToastService
  ) {}

  resetPassword(): void {

    const email =
      this.studentEmail.trim().toLowerCase();

    if (!email) {
      this.toastService.error(
        'Student email is required.'
      );
      return;
    }

    if (!this.newPassword) {
      this.toastService.error(
        'New password is required.'
      );
      return;
    }

    if (this.newPassword.length < 6) {
      this.toastService.error(
        'Password must be at least 6 characters.'
      );
      return;
    }

    const passwordPattern =
      /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d).{6,}$/;

    if (!passwordPattern.test(this.newPassword)) {
      this.toastService.error(
        'Password must include uppercase, lowercase, and a number.'
      );
      return;
    }

    if (
      this.newPassword !==
      this.confirmPassword
    ) {
      this.toastService.error(
        'Passwords do not match.'
      );
      return;
    }

    this.isSaving = true;

    this.http.post(
      `${this.apiUrl}/admin-reset-password`,
      {
        studentEmail: email,
        newPassword: this.newPassword
      }
    ).subscribe({

      next: () => {
        this.isSaving = false;

        this.toastService.success(
          'Student password reset successfully.'
        );

        this.studentEmail = '';
        this.newPassword = '';
        this.confirmPassword = '';
      },

      error: (error) => {
        console.error(error);

        this.isSaving = false;

        const message =
          typeof error?.error === 'string'
            ? error.error
            : error?.error?.message ??
              'Unable to reset student password.';

        this.toastService.error(message);
      }
    });
  }
}