import { Component, OnInit } from '@angular/core';
import { DashboardApiService } from '../../../core/services/dashboard-api';
import { PanicAlert } from '../../../core/models/dashboard.models';
import { DatePipe } from '@angular/common';


@Component({
  selector: 'app-panic-alert-list',
  imports: [DatePipe],
  templateUrl: './panic-alert-list.html',
  styleUrl: './panic-alert-list.css'
})
export class PanicAlertList implements OnInit {
  panicAlerts: PanicAlert[] = [];
  isLoading = true;
  errorMessage = '';
  successMessage = '';

  readonly statuses = [
    'NEW',
    'RECEIVED',
    'IN PROGRESS',
    'RESOLVED',
    'CANCELLED'
  ];

  constructor(private dashboardApiService: DashboardApiService) {}

  ngOnInit(): void {
    this.loadPanicAlerts();
  }

  loadPanicAlerts(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.dashboardApiService.getPanicAlerts().subscribe({
      next: (alerts) => {
        this.panicAlerts = alerts;
        this.isLoading = false;
      },
      error: () => {
        this.errorMessage = 'Failed to load panic alerts.';
        this.isLoading = false;
      }
    });
  }

  updateStatus(panicAlertId: number, alertStatus: string): void {
    this.successMessage = '';
    this.errorMessage = '';

    this.dashboardApiService
      .updatePanicAlertStatus(panicAlertId, alertStatus)
      .subscribe({
        next: () => {
          this.successMessage = 'Panic alert status updated successfully.';
          this.loadPanicAlerts();
        },
        error: () => {
          this.errorMessage = 'Failed to update panic alert status.';
        }
      });
  }
}