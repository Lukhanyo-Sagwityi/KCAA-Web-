import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DashboardApiService } from '../../../core/services/dashboard-api';
import { SecurityOfficer } from '../../../core/models/dashboard.models';
import { ToastService } from '../../../core/services/toast.service';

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

  fullName = '';
  email = '';
  password = '';
  role = 'Officer';

  readonly roles = ['Officer', 'Admin'];

  constructor(
    private dashboardApiService: DashboardApiService,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.loadOfficers();
  }

  loadOfficers(): void {
    this.isLoading = true;

    this.dashboardApiService.getSecurityOfficers().subscribe({
      next: (officers) => {
        this.officers = officers;
        this.isLoading = false;
      },

      error: (error) => {
        console.error(error);

        this.toastService.error(
          'Failed to load security officers.'
        );

        this.isLoading = false;
      }
    });
  }

  registerOfficer(): void {
    if (
      !this.fullName.trim() ||
      !this.email.trim() ||
      !this.password.trim() ||
      !this.role
    ) {
      this.toastService.error(
        'All officer fields are required.'
      );
      return;
    }

    this.isSaving = true;

    this.dashboardApiService.registerSecurityOfficer({
      fullName: this.fullName.trim(),
      email: this.email.trim().toLowerCase(),
      password: this.password,
      role: this.role
    }).subscribe({
      next: (response) => {
        this.toastService.success(
          response.message || 'Officer registered successfully.'
        );

        this.resetForm();
        this.isSaving = false;
        this.loadOfficers();
      },

      error: (error) => {
        console.error(error);

        let message =
          'Failed to register security officer.';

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

  updateStatus(officer: SecurityOfficer): void {
    const action = officer.isActive
      ? 'deactivated'
      : 'activated';

    this.dashboardApiService.updateSecurityOfficerStatus(
      officer.securityOfficerId,
      { isActive: !officer.isActive }
    ).subscribe({
      next: () => {
        this.toastService.success(
          `Officer ${action} successfully.`
        );

        this.loadOfficers();
      },

      error: (error) => {
        console.error(error);

        this.toastService.error(
          'Unable to update officer right now.'
        );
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