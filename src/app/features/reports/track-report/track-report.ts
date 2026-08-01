import { DatePipe } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { DashboardApiService } from '../../../core/services/dashboard-api';

@Component({
  selector: 'app-track-report',
  imports: [FormsModule, RouterLink, DatePipe],
  templateUrl: './track-report.html',
  styleUrl: './track-report.css'
})
export class TrackReport {
  caseNumber = '';
  email = '';

  isLoading = false;
  errorMessage = '';
  report: any = null;

  constructor(private dashboardApiService: DashboardApiService) {}

  trackReport(): void {
    this.errorMessage = '';
    this.report = null;

    if (!this.caseNumber.trim() || !this.email.trim()) {
      this.errorMessage = 'Case number and email are required.';
      return;
    }

    this.isLoading = true;

    this.dashboardApiService
      .trackDigitalReport(
        this.caseNumber.trim().toUpperCase(),
        this.email.trim().toLowerCase()
      )
      .subscribe({
        next: (response) => {
          this.report = response;
          this.isLoading = false;
        },
        error: () => {
          this.errorMessage =
            'No report found with the provided case number and email.';
          this.isLoading = false;
        }
      });
  }
}