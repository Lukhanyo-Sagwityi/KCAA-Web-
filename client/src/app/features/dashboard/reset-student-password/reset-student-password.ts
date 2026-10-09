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
  temporaryPassword = '';
  expiresAt = '';

  isSaving = false;

  private readonly apiUrl =
    `${environment.apiBaseUrl}/api/Students`;

  constructor(
    private http: HttpClient,
    private toastService: ToastService
  ) {}

  resetPassword(): void {

    const email =
      this.studentEmail
        .trim()
        .toLowerCase();

    if (!email) {
      this.toastService.error(
        'Student email is required.'
      );
      return;
    }

    this.isSaving = true;
    this.temporaryPassword = '';
    this.expiresAt = '';

    this.http.post<{
      message: string;
      temporaryPassword: string;
      expiresAt: string;
    }>(
      `${this.apiUrl}/admin-reset-password`,
      {
        studentEmail: email
      }
    ).subscribe({

      next: (response) => {
        this.isSaving = false;

        this.temporaryPassword =
          response.temporaryPassword;

        this.expiresAt =
          response.expiresAt;

        this.toastService.success(
          'Temporary password generated successfully.'
        );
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