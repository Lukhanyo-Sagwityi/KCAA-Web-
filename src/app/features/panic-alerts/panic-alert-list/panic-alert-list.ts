import { Component, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { DashboardApiService } from '../../../core/services/dashboard-api';
import { PanicAlert } from '../../../core/models/dashboard.models';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-panic-alert-list',
  imports: [DatePipe],
  templateUrl: './panic-alert-list.html',
  styleUrl: './panic-alert-list.css'
})
export class PanicAlertList implements OnInit {
  panicAlerts: PanicAlert[] = [];

  isLoading = true;
  showDeleteDialog = false;
  selectedAlert: PanicAlert | null = null;
  isDeleting = false;

  readonly statuses = [
    'NEW',
    'RECEIVED',
    'IN PROGRESS',
    'RESOLVED',
    'CANCELLED'
  ];

  constructor(
    private dashboardApiService: DashboardApiService,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.loadPanicAlerts();
  }

  loadPanicAlerts(): void {
    this.isLoading = true;

    this.dashboardApiService.getPanicAlerts().subscribe({
      next: (alerts) => {
        this.panicAlerts = alerts;
        this.isLoading = false;
      },

      error: (error) => {
        console.error(error);

        this.toastService.error(
          'Failed to load panic alerts.'
        );

        this.isLoading = false;
      }
    });
  }

  updateStatus(
    panicAlertId: number,
    alertStatus: string
  ): void {
    this.dashboardApiService
      .updatePanicAlertStatus(
        panicAlertId,
        alertStatus
      )
      .subscribe({
        next: () => {
          this.toastService.success(
            'Panic alert status updated successfully.'
          );

          this.loadPanicAlerts();
        },

        error: (error) => {
          console.error(error);

          this.toastService.error(
            'Failed to update panic alert status.'
          );
        }
      });
  }

  openDeleteDialog(alert: PanicAlert): void {
    if (alert.alertStatus !== 'CANCELLED') {
      this.toastService.warning(
        'Only cancelled panic alerts can be removed.'
      );
      return;
    }

    this.selectedAlert = alert;
    this.showDeleteDialog = true;
  }

  closeDeleteDialog(): void {
    if (this.isDeleting) {
      return;
    }

    this.showDeleteDialog = false;
    this.selectedAlert = null;
  }

  confirmDeletePanicAlert(): void {
    if (!this.selectedAlert) {
      return;
    }

    const alert = this.selectedAlert;

    this.isDeleting = true;

    this.dashboardApiService
      .deletePanicAlert(alert.panicAlertId)
      .subscribe({
        next: (response) => {
          this.panicAlerts = this.panicAlerts.filter(
            (item) =>
              item.panicAlertId !== alert.panicAlertId
          );

          this.toastService.success(
            response.message ||
            'Panic alert removed successfully.'
          );

          this.isDeleting = false;
          this.showDeleteDialog = false;
          this.selectedAlert = null;
        },

        error: (error) => {
          console.error(error);

          this.isDeleting = false;

          if (typeof error?.error === 'string') {
            this.toastService.error(error.error);
          } else if (error?.error?.message) {
            this.toastService.error(error.error.message);
          } else {
            this.toastService.error(
              'Unable to remove panic alert right now.'
            );
          }
        }
      });
  }
}