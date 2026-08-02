import { DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DashboardApiService } from '../../../core/services/dashboard-api';
import {
  DigitalReport,
  InvestigationNote,
  SecurityOfficer
} from '../../../core/models/dashboard.models';

@Component({
  selector: 'app-report-details',
  imports: [DatePipe, FormsModule, RouterLink],
  templateUrl: './report-details.html',
  styleUrl: './report-details.css'
})
export class ReportDetails implements OnInit {
  report: DigitalReport | null = null;
  notes: InvestigationNote[] = [];
  officers: SecurityOfficer[] = [];

  selectedStatus = '';
  selectedOfficerId = '';

  isLoading = true;
  isLoadingNotes = false;
  isAddingNote = false;
  isUpdatingStatus = false;
  isAssigningOfficer = false;

  errorMessage = '';
  successMessage = '';
  newNoteText = '';

  readonly statuses = [
    'SUBMITTED',
    'UNDER REVIEW',
    'ASSIGNED',
    'INVESTIGATING',
    'RESOLVED',
    'CLOSED'
  ];

  constructor(
    private route: ActivatedRoute,
    private dashboardApiService: DashboardApiService
  ) {}

  ngOnInit(): void {
    const reportId = Number(this.route.snapshot.paramMap.get('id'));

    if (!reportId) {
      this.errorMessage = 'Invalid report ID.';
      this.isLoading = false;
      return;
    }

    this.loadReport(reportId);
    this.loadNotes(reportId);
    this.loadOfficers();
  }

  loadReport(reportId: number): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.dashboardApiService.getDigitalReportById(reportId).subscribe({
      next: (report) => {
        this.report = report;
        this.selectedStatus = report.caseStatus;
        this.selectedOfficerId = report.assignedOfficerId
          ? String(report.assignedOfficerId)
          : '';
        this.isLoading = false;
      },
      error: () => {
        this.errorMessage = 'Failed to load case details.';
        this.isLoading = false;
      }
    });
  }

  loadOfficers(): void {
    this.dashboardApiService.getSecurityOfficers().subscribe({
      next: (officers) => {
        this.officers = officers.filter((officer) =>
          officer.isActive &&
          officer.role.toLowerCase() === 'officer'
        );
      },
      error: () => {
        this.officers = [];
      }
    });
  }

  loadNotes(reportId: number): void {
    this.isLoadingNotes = true;

    this.dashboardApiService.getInvestigationNotes(reportId).subscribe({
      next: (notes) => {
        this.notes = notes;
        this.isLoadingNotes = false;
      },
      error: () => {
        this.isLoadingNotes = false;
      }
    });
  }

  updateStatus(): void {
    this.errorMessage = '';
    this.successMessage = '';

    if (!this.report) {
      this.errorMessage = 'No report selected.';
      return;
    }

    if (!this.selectedStatus) {
      this.errorMessage = 'Please select a case status.';
      return;
    }

    this.isUpdatingStatus = true;

    this.dashboardApiService.updateDigitalReportStatus(
      this.report.digitalReportId,
      { caseStatus: this.selectedStatus }
    ).subscribe({
      next: () => {
        this.successMessage = 'Case status updated successfully.';
        this.isUpdatingStatus = false;
        this.loadReport(this.report!.digitalReportId);
      },
      error: () => {
        this.errorMessage = 'Failed to update case status.';
        this.isUpdatingStatus = false;
      }
    });
  }

  assignOfficer(): void {
    this.errorMessage = '';
    this.successMessage = '';

    if (!this.report) {
      this.errorMessage = 'No report selected.';
      return;
    }

    const officerId = Number(this.selectedOfficerId);

    if (!officerId) {
      this.errorMessage = 'Please select an officer.';
      return;
    }

    this.isAssigningOfficer = true;

    this.dashboardApiService.assignDigitalReport(
      this.report.digitalReportId,
      { assignedOfficerId: officerId }
    ).subscribe({
      next: () => {
        this.successMessage = 'Case assigned successfully.';
        this.isAssigningOfficer = false;
        this.loadReport(this.report!.digitalReportId);
      },
      error: () => {
        this.errorMessage = 'Failed to assign case.';
        this.isAssigningOfficer = false;
      }
    });
  }

  addNote(): void {
    this.errorMessage = '';
    this.successMessage = '';

    if (!this.report) {
      this.errorMessage = 'No report selected.';
      return;
    }

    if (!this.newNoteText.trim()) {
      this.errorMessage = 'Investigation note is required.';
      return;
    }

    this.isAddingNote = true;

    this.dashboardApiService.addInvestigationNote(
      this.report.digitalReportId,
      { noteText: this.newNoteText.trim() }
    ).subscribe({
      next: () => {
        this.successMessage = 'Investigation note added successfully.';
        this.newNoteText = '';
        this.isAddingNote = false;
        this.loadNotes(this.report!.digitalReportId);
        this.loadReport(this.report!.digitalReportId);
      },
      error: () => {
        this.errorMessage = 'Failed to add investigation note.';
        this.isAddingNote = false;
      }
    });
  }
}