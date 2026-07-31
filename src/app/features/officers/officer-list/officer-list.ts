import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DashboardApiService } from '../../../core/services/dashboard-api';
import { SecurityOfficer } from '../../../core/models/dashboard.models';

@Component({
  selector: 'app-officer-list',
  imports: [FormsModule],
  templateUrl: './officer-list.html',
  styleUrl: './officer-list.css'
})
export class OfficerList implements OnInit {
  officers: SecurityOfficer[] = [];
  isLoading = true;
  isSaving = false;
  errorMessage = '';
  successMessage = '';

  fullName = '';
  email = '';
  password = '';
  role = 'Officer';

  readonly roles = ['Officer', 'Admin'];

  constructor(private dashboardApiService: DashboardApiService) {}

  ngOnInit(): void {
    this.loadOfficers();
  }

  loadOfficers(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.dashboardApiService.getSecurityOfficers().subscribe({
      next: (officers) => {
        this.officers = officers;
        this.isLoading = false;
      },
      error: () => {
        this.errorMessage = 'Failed to load security officers.';
        this.isLoading = false;
      }
    });
  }

  registerOfficer(): void {
    this.errorMessage = '';
    this.successMessage = '';

    if (
      !this.fullName.trim() ||
      !this.email.trim() ||
      !this.password.trim() ||
      !this.role
    ) {
      this.errorMessage = 'All officer fields are required.';
      return;
    }

    this.isSaving = true;

    this.dashboardApiService.registerSecurityOfficer({
      fullName: this.fullName.trim(),
      email: this.email.trim().toLowerCase(),
      password: this.password,
      role: this.role
    }).subscribe({
      next: () => {
        this.successMessage = 'Security officer registered successfully.';
        this.resetForm();
        this.loadOfficers();
        this.isSaving = false;
      },
      error: (error) => {
        this.errorMessage =
          error.error || 'Failed to register security officer.';
        this.isSaving = false;
      }
    });
  }

  updateStatus(officer: SecurityOfficer): void {
    this.errorMessage = '';
    this.successMessage = '';

    this.dashboardApiService.updateSecurityOfficerStatus(
      officer.securityOfficerId,
      { isActive: !officer.isActive }
    ).subscribe({
      next: () => {
        this.successMessage = officer.isActive
          ? 'Security officer deactivated successfully.'
          : 'Security officer activated successfully.';

        this.loadOfficers();
      },
      error: () => {
        this.errorMessage = 'Failed to update officer status.';
      }
    });
  }

  resetForm(): void {
    this.fullName = '';
    this.email = '';
    this.password = '';
    this.role = 'Officer';
  }
}