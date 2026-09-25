import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { DashboardApiService } from '../../../core/services/dashboard-api';
import { CreateDigitalReportRequest } from '../../../core/models/dashboard.models';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-public-report',
  imports: [FormsModule, RouterLink],
  templateUrl: './public-report.html',
  styleUrl: './public-report.css'
})
export class PublicReport {
  reporterFullName = '';
  reporterEmail = '';
  reporterPhone = '';
  incidentType = '';
  title = '';
  description = '';
  incidentLocation = '';

  evidenceFile: File | null = null;
  selectedEvidenceFileName = '';

  isSaving = false;
  caseNumber = '';

  readonly incidentTypes = [
    'Theft',
    'Assault',
    'Harassment',
    'Suspicious Activity',
    'Vandalism',
    'Other'
  ];

  constructor(
    private dashboardApiService: DashboardApiService,
    private toastService: ToastService
  ) {}

  onEvidenceSelected(event: Event): void {
    const input = event.target as HTMLInputElement;

    if (!input.files || input.files.length === 0) {
      this.evidenceFile = null;
      this.selectedEvidenceFileName = '';
      return;
    }

    this.evidenceFile = input.files[0];
    this.selectedEvidenceFileName = this.evidenceFile.name;
  }

  submitReport(): void {
    this.caseNumber = '';

    const fullName = this.reporterFullName.trim();
    const email = this.reporterEmail.trim();
    const phone = this.reporterPhone.trim();
    const selectedIncidentType = this.incidentType.trim();
    const reportTitle = this.title.trim();
    const writtenStatement = this.description.trim();
    const location = this.incidentLocation.trim();

    if (
      !fullName ||
      !email ||
      !selectedIncidentType ||
      !reportTitle ||
      !writtenStatement ||
      !location
    ) {
      this.toastService.error(
        'Please complete all required fields before submitting your report.'
      );
      return;
    }

    if (!this.isValidEmail(email)) {
      this.toastService.error('Please enter a valid email address.');
      return;
    }

    if (phone && !this.isValidPhoneNumber(phone)) {
      this.toastService.error(
        'Please enter a valid phone number or leave the phone field empty.'
      );
      return;
    }

    const request: CreateDigitalReportRequest = {
      reporterFullName: fullName,
      reporterEmail: email,
      reporterPhone: phone,
      incidentType: selectedIncidentType,
      title: reportTitle,
      description: writtenStatement,
      incidentLocation: location,
      evidenceFile: this.evidenceFile
    };

    this.isSaving = true;

    this.dashboardApiService.createDigitalReport(request).subscribe({
      next: (response: any) => {
        this.caseNumber = response.caseNumber || '';

        if (this.caseNumber) {
          this.toastService.success(
            `Report submitted successfully. Case number: ${this.caseNumber}`
          );
        } else {
          this.toastService.success(
            'Report submitted successfully.'
          );
        }

        this.resetForm();
        this.isSaving = false;
      },

      error: (error) => {
        console.error(error);

        let message = 'Unable to submit your report right now. Please try again.';

        if (typeof error?.error === 'string') {
          message = error.error;
        } else if (error?.error?.message) {
          message = error.error.message;
        }

        this.toastService.error(message);
        this.isSaving = false;
      }
    });
  }

  private isValidEmail(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  private isValidPhoneNumber(phone: string): boolean {
    return /^[0-9+\s()-]{7,20}$/.test(phone);
  }

  private resetForm(): void {
    this.reporterFullName = '';
    this.reporterEmail = '';
    this.reporterPhone = '';
    this.incidentType = '';
    this.title = '';
    this.description = '';
    this.incidentLocation = '';
    this.evidenceFile = null;
    this.selectedEvidenceFileName = '';
  }
}