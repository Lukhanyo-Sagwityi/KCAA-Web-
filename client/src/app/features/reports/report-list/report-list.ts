import { DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { DashboardApiService } from '../../../core/services/dashboard-api';
import { ToastService } from '../../../core/services/toast.service';

import {
  DigitalReport,
  SecurityOfficer,
  InvestigationNote
} from '../../../core/models/dashboard.models';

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
  isLoadingNotes = false;
  isAddingNote = false;

  openingEvidenceReportId: number | null = null;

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
    private dashboardApiService: DashboardApiService,
    private toastService: ToastService
  ) {}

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

      error: (error) => {
        console.error('Failed to load digital reports:', error);

        this.errorMessage = 'Failed to load digital reports.';
        this.isLoading = false;

        this.toastService.error(
          'Unable to load digital reports right now.'
        );
      }
    });
  }

  loadOfficers(): void {
    this.dashboardApiService.getSecurityOfficers().subscribe({
      next: (officers) => {
        this.officers = officers.filter(
          (officer) =>
            officer.isActive &&
            officer.role.toLowerCase() === 'officer'
        );
      },

      error: (error) => {
        console.error('Failed to load security officers:', error);

        this.officers = [];

        this.toastService.error(
          'Unable to load available security officers.'
        );
      }
    });
  }

  openEvidence(report: DigitalReport): void {
    if (!report.evidenceFilePath) {
      this.toastService.error(
        'No evidence was uploaded for this report.'
      );
      return;
    }

    this.openingEvidenceReportId =
      report.digitalReportId;

    this.dashboardApiService
      .getDigitalReportEvidence(
        report.digitalReportId
      )
      .subscribe({
        next: (evidenceBlob) => {
          const evidenceUrl =
            URL.createObjectURL(evidenceBlob);

          const link =
            document.createElement('a');

          link.href = evidenceUrl;
          link.target = '_blank';
          link.rel = 'noopener noreferrer';

          document.body.appendChild(link);
          link.click();
          link.remove();

          setTimeout(() => {
            URL.revokeObjectURL(evidenceUrl);
          }, 60000);

          this.openingEvidenceReportId = null;
        },

        error: (error) => {
          console.error(
            'Failed to open evidence:',
            error
          );

          this.toastService.error(
            'Failed to open evidence.'
          );

          this.openingEvidenceReportId = null;
        }
      });
  }

  assignReport(
    reportId: number,
    officerIdValue: string
  ): void {

    this.errorMessage = '';
    this.successMessage = '';

    const officerId = Number(officerIdValue);

    if (!officerId) {
      this.toastService.error(
        'Please select a security officer.'
      );
      return;
    }

    this.dashboardApiService
      .assignDigitalReport(reportId, {
        assignedOfficerId: officerId
      })
      .subscribe({

        next: () => {
          this.toastService.success(
            'Officer assigned successfully.'
          );

          this.loadReports();
        },

        error: (error) => {
          console.error('Failed to assign case:', error);

          this.errorMessage = 'Failed to assign case.';

          this.toastService.error(
            'Unable to assign the officer right now.'
          );
        }
      });
  }

  updateStatus(
    reportId: number,
    caseStatus: string
  ): void {

    this.errorMessage = '';
    this.successMessage = '';

    if (!caseStatus) {
      this.toastService.error(
        'Please select a case status.'
      );
      return;
    }

    this.dashboardApiService
      .updateDigitalReportStatus(reportId, {
        caseStatus
      })
      .subscribe({

        next: () => {
          this.toastService.success(
            'Case status updated successfully.'
          );

          this.loadReports();
        },

        error: (error) => {
          console.error(
            'Failed to update case status:',
            error
          );

          this.errorMessage =
            'Failed to update case status.';

          this.toastService.error(
            'Unable to update the case status right now.'
          );
        }
      });
  }

  openNotes(report: DigitalReport): void {
    this.selectedReport = report;
    this.newNoteText = '';

    this.errorMessage = '';
    this.successMessage = '';

    this.loadNotes(report.digitalReportId);
  }

  closeNotes(): void {
    this.selectedReport = null;
    this.selectedReportNotes = [];
    this.newNoteText = '';

    this.errorMessage = '';
    this.successMessage = '';
  }

  loadNotes(reportId: number): void {
    this.isLoadingNotes = true;
    this.errorMessage = '';

    this.dashboardApiService
      .getInvestigationNotes(reportId)
      .subscribe({

        next: (notes) => {
          this.selectedReportNotes = notes;
          this.isLoadingNotes = false;
        },

        error: (error) => {
          console.error(
            'Failed to load investigation notes:',
            error
          );

          this.selectedReportNotes = [];
          this.isLoadingNotes = false;

          this.errorMessage =
            'Failed to load investigation notes.';

          this.toastService.error(
            'Unable to load investigation notes.'
          );
        }
      });
  }

  addNote(): void {
    this.errorMessage = '';
    this.successMessage = '';

    if (!this.selectedReport) {
      this.toastService.error(
        'No report is selected.'
      );
      return;
    }

    const noteText = this.newNoteText.trim();

    if (!noteText) {
      this.toastService.error(
        'Investigation note is required.'
      );
      return;
    }

    this.isAddingNote = true;

    const reportId =
      this.selectedReport.digitalReportId;

    this.dashboardApiService
      .addInvestigationNote(
        reportId,
        {
          noteText
        }
      )
      .subscribe({

        next: () => {
          this.toastService.success(
            'Investigation note added successfully.'
          );

          this.newNoteText = '';
          this.isAddingNote = false;

          this.loadNotes(reportId);
          this.loadReports();
        },

        error: (error) => {
          console.error(
            'Failed to add investigation note:',
            error
          );

          this.isAddingNote = false;

          this.errorMessage =
            'Failed to add investigation note.';

          this.toastService.error(
            'Unable to add the investigation note right now.'
          );
        }
      });
  }
}