import { DatePipe } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { DashboardApiService } from '../../../core/services/dashboard-api';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-track-report',
  imports: [FormsModule, RouterLink, DatePipe],
  templateUrl: './track-report.html',
  styleUrl: './track-report.css'
})
export class TrackReport {
  caseNumber = '';
  email = '';

  report: any = null;

  isLoading = false;

  constructor(
    private dashboardApiService: DashboardApiService,
    private toastService: ToastService
  ) {}

  trackReport(): void {
    this.report = null;

    const cleanCaseNumber = this.caseNumber.trim();
    const cleanEmail = this.email.trim();

    if (!cleanCaseNumber || !cleanEmail) {
      this.toastService.error(
        'Please enter your case number and email address.'
      );
      return;
    }

    if (!this.isValidCaseNumber(cleanCaseNumber)) {
      this.toastService.error(
        'Please enter a valid case number, for example KCAA-2026-000001.'
      );
      return;
    }

    if (!this.isValidEmail(cleanEmail)) {
      this.toastService.error(
        'Please enter a valid email address.'
      );
      return;
    }

    this.isLoading = true;

    this.dashboardApiService
      .trackDigitalReport(cleanCaseNumber, cleanEmail)
      .subscribe({
        next: (response) => {
          this.report = response;

          this.toastService.success(
            'Report found successfully.'
          );

          this.isLoading = false;
        },

        error: (error) => {
          console.error(error);

          let message =
            'No report was found with those details. Please check your case number and email address.';

          if (typeof error?.error === 'string') {
            message = error.error;
          } else if (error?.error?.message) {
            message = error.error.message;
          }

          this.toastService.error(message);

          this.isLoading = false;
        }
      });
  }

  private isValidEmail(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  private isValidCaseNumber(caseNumber: string): boolean {
    return /^KCAA-\d{4}-\d{6}$/i.test(caseNumber);
  }
}