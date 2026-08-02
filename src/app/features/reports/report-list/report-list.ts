import { DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DashboardApiService } from '../../../core/services/dashboard-api';
import {
  DigitalReport,
  SecurityOfficer,
  InvestigationNote
} from '../../../core/models/dashboard.models';
import {RouterLink } from '@angular/router';

@Component({
  selector: 'app-report-list',
   imports: [FormsModule, DatePipe, RouterLink],
  templateUrl: './report-list.html',
  styleUrl: './report-list.css'
})
export class ReportList implements OnInit {
  reports: DigitalReport[] = [];
  officers: SecurityOfficer[] = [];
  selectedReport: DigitalReport | null = null;
selectedReportNotes: InvestigationNote[] = [];

  isLoading = true;
  errorMessage = '';
  successMessage = '';
  newNoteText = '';
isLoadingNotes = false;
isAddingNote = false;


  readonly statuses = [
    'SUBMITTED',
    'UNDER REVIEW',
    'ASSIGNED',
    'INVESTIGATING',
    'RESOLVED',
    'CLOSED'
  ];


  constructor(private dashboardApiService: DashboardApiService) {}

  ngOnInit(): void {
    this.loadReports();
    this.loadOfficers();
  }

  loadReports(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.dashboardApiService.getDigitalReports().subscribe({
      next: (reports) => {
        this.reports = reports;
        this.isLoading = false;
      },
      error: () => {
        this.errorMessage = 'Failed to load digital reports.';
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

  assignReport(reportId: number, officerIdValue: string): void {
    this.errorMessage = '';
    this.successMessage = '';

    const officerId = Number(officerIdValue);

    if (!officerId) {
      this.errorMessage = 'Please select an officer.';
      return;
    }

    this.dashboardApiService.assignDigitalReport(reportId, {
      assignedOfficerId: officerId
    }).subscribe({
      next: () => {
        this.successMessage = 'Case assigned successfully.';
        this.loadReports();
      },
      error: () => {
        this.errorMessage = 'Failed to assign case.';
      }
    });
  }

  updateStatus(reportId: number, caseStatus: string): void {
    this.errorMessage = '';
    this.successMessage = '';

    this.dashboardApiService.updateDigitalReportStatus(reportId, {
      caseStatus
    }).subscribe({
      next: () => {
        this.successMessage = 'Case status updated successfully.';
        this.loadReports();
      },
      error: () => {
        this.errorMessage = 'Failed to update case status.';
      }
    });
  }
  openNotes(report: DigitalReport): void {
  this.selectedReport = report;
  this.newNoteText = '';
  this.loadNotes(report.digitalReportId);
}

closeNotes(): void {
  this.selectedReport = null;
  this.selectedReportNotes = [];
  this.newNoteText = '';
}

loadNotes(reportId: number): void {
  this.isLoadingNotes = true;
  this.errorMessage = '';

  this.dashboardApiService.getInvestigationNotes(reportId).subscribe({
    next: (notes) => {
      this.selectedReportNotes = notes;
      this.isLoadingNotes = false;
    },
    error: () => {
      this.errorMessage = 'Failed to load investigation notes.';
      this.isLoadingNotes = false;
    }
  });
}

addNote(): void {
  this.errorMessage = '';
  this.successMessage = '';

  if (!this.selectedReport) {
    this.errorMessage = 'No report selected.';
    return;
  }

  if (!this.newNoteText.trim()) {
    this.errorMessage = 'Investigation note is required.';
    return;
  }

  this.isAddingNote = true;

  this.dashboardApiService.addInvestigationNote(
    this.selectedReport.digitalReportId,
    { noteText: this.newNoteText.trim() }
  ).subscribe({
    next: () => {
      this.successMessage = 'Investigation note added successfully.';
      this.newNoteText = '';
      this.isAddingNote = false;
      this.loadNotes(this.selectedReport!.digitalReportId);
      this.loadReports();
    },
    error: () => {
      this.errorMessage = 'Failed to add investigation note.';
      this.isAddingNote = false;
    }
  });
}
}