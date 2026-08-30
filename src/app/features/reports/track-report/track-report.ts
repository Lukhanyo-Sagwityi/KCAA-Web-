import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { DashboardApiService } from '../../../core/services/dashboard-api';

@Component({
  selector: 'app-track-report',
  imports: [FormsModule, RouterLink],
  templateUrl: './track-report.html',
  styleUrl: './track-report.css'
})
export class TrackReport {
  caseNumber = '';
  email = '';

  report: any = null;

  isLoading = false;
  errorMessage = '';

  constructor(private dashboardApiService: DashboardApiService) {}

  trackReport(): void {
    this.errorMessage = '';
    this.report = null;

    const cleanCaseNumber = this.caseNumber.trim();
    const cleanEmail = this.email.trim();

    if (!cleanCaseNumber || !cleanEmail) {
      this.errorMessage = 'Please enter your case number and email address.';
      return;
    }

    if (!this.isValidCaseNumber(cleanCaseNumber)) {
      this.errorMessage = 'Please enter a valid case number, for example KCAA-2026-000001.';
      return;
    }

    if (!this.isValidEmail(cleanEmail)) {
      this.errorMessage = 'Please enter a valid email address.';
      return;
    }

    this.isLoading = true;

    this.dashboardApiService.trackDigitalReport(cleanCaseNumber, cleanEmail).subscribe({
      next: (response) => {
        this.report = response;
        this.isLoading = false;
      },
      error: (error) => {
        console.error(error);

        if (typeof error?.error === 'string') {
          this.errorMessage = error.error;
        } else if (error?.error?.message) {
          this.errorMessage = error.error.message;
        } else {
          this.errorMessage = 'No report was found with those details. Please check your case number and email address.';
        }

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