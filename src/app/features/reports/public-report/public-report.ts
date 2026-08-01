import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { DashboardApiService } from '../../../core/services/dashboard-api';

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
  errorMessage = '';
  successMessage = '';
  caseNumber = '';

  readonly incidentTypes = [
    'Theft',
    'Assault',
    'Harassment',
    'Suspicious Activity',
    'Vandalism',
    'Other'
  ];

  constructor(private dashboardApiService: DashboardApiService) {}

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
    this.errorMessage = '';
    this.successMessage = '';
    this.caseNumber = '';

    if (
      !this.reporterFullName.trim() ||
      !this.reporterEmail.trim() ||
      !this.incidentType.trim() ||
      !this.title.trim() ||
      !this.description.trim() ||
      !this.incidentLocation.trim()
    ) {
      this.errorMessage = 'Please complete all required fields.';
      return;
    }

    this.isSaving = true;

    this.dashboardApiService.createDigitalReport({
      reporterFullName: this.reporterFullName.trim(),
      reporterEmail: this.reporterEmail.trim().toLowerCase(),
      reporterPhone: this.reporterPhone.trim(),
      incidentType: this.incidentType.trim(),
      title: this.title.trim(),
      description: this.description.trim(),
      incidentLocation: this.incidentLocation.trim(),
      evidenceFile: this.evidenceFile
    }).subscribe({
      next: (response) => {
        this.successMessage = 'Report submitted successfully.';
        this.caseNumber = response.caseNumber;
        this.resetForm();
        this.isSaving = false;
      },
      error: () => {
        this.errorMessage = 'Failed to submit report. Please try again.';
        this.isSaving = false;
      }
    });
  }

  resetForm(): void {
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