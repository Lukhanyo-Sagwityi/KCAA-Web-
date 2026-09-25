import {
  Component,
  OnDestroy,
  OnInit
} from '@angular/core';

import { DatePipe } from '@angular/common';
import { Subscription } from 'rxjs';

import { DashboardApiService } from '../../../core/services/dashboard-api';
import { PanicAlertSignalRService } from '../../../core/services/panic-alert-signalr.service';
import { AuthService } from '../../../core/services/auth';
import { ToastService } from '../../../core/services/toast.service';
import { PanicAlert } from '../../../core/models/dashboard.models';

@Component({
  selector: 'app-panic-alert-list',
  imports: [DatePipe],
  templateUrl: './panic-alert-list.html',
  styleUrl: './panic-alert-list.css'
})
export class PanicAlertList implements OnInit, OnDestroy {

  panicAlerts: PanicAlert[] = [];

  isLoading = true;
  showDeleteDialog = false;
  selectedAlert: PanicAlert | null = null;
  isDeleting = false;

  private subscriptions = new Subscription();

  readonly statuses = [
    'NEW',
    'RECEIVED',
    'IN PROGRESS',
    'RESOLVED',
    'CANCELLED'
  ];

  constructor(
    private dashboardApiService: DashboardApiService,
    private signalRService: PanicAlertSignalRService,
    private authService: AuthService,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.loadPanicAlerts();
    this.startSignalR();
  }

  private startSignalR(): void {

    const token = this.authService.getToken();

    if (!token) {
      console.error(
        'SignalR connection failed: JWT token not found.'
      );
      return;
    }

    this.signalRService.startConnection(token);

    /*
     * New panic alert received.
     */
    this.subscriptions.add(
      this.signalRService
        .panicAlertCreated$
        .subscribe((alert: PanicAlert) => {

          const alreadyExists =
            this.panicAlerts.some(
              item =>
                item.panicAlertId ===
                alert.panicAlertId
            );

          if (!alreadyExists) {
            this.panicAlerts = [
              alert,
              ...this.panicAlerts
            ];
          }

          this.toastService.warning(
            `New panic alert received from ${alert.studentName}.`
          );
        })
    );

    /*
     * Existing panic alert status changed.
     */
    this.subscriptions.add(
      this.signalRService
        .panicAlertStatusUpdated$
        .subscribe((update: any) => {

          this.panicAlerts =
            this.panicAlerts.map((alert) => {

              if (
                alert.panicAlertId ===
                update.panicAlertId
              ) {
                return {
                  ...alert,
                  alertStatus:
                    update.alertStatus
                };
              }

              return alert;
            });
        })
    );

    /*
     * Panic alert deleted.
     */
    this.subscriptions.add(
      this.signalRService
        .panicAlertDeleted$
        .subscribe((data: any) => {

          this.panicAlerts =
            this.panicAlerts.filter(
              alert =>
                alert.panicAlertId !==
                data.panicAlertId
            );
        })
    );
  }

  loadPanicAlerts(): void {

    this.isLoading = true;

    this.dashboardApiService
      .getPanicAlerts()
      .subscribe({

        next: (alerts) => {
          this.panicAlerts = alerts;
          this.isLoading = false;
        },

        error: (error) => {
          console.error(error);

          if (error.status === 401) {
            this.toastService.error(
              'Your session has expired. Please log in again.'
            );
          } else {
            this.toastService.error(
              'Failed to load panic alerts.'
            );
          }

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

          /*
           * No loadPanicAlerts() here.
           *
           * SignalR will receive
           * PanicAlertStatusUpdated and update
           * the row automatically.
           */
        },

        error: (error) => {
          console.error(error);

          this.toastService.error(
            'Failed to update panic alert status.'
          );

          /*
           * Reload the server value if the
           * update failed.
           */
          this.loadPanicAlerts();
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
      .deletePanicAlert(
        alert.panicAlertId
      )
      .subscribe({

        next: (response) => {

          /*
           * SignalR will remove the row
           * through PanicAlertDeleted.
           */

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

          if (
            typeof error?.error === 'string'
          ) {
            this.toastService.error(
              error.error
            );
          } else if (
            error?.error?.message
          ) {
            this.toastService.error(
              error.error.message
            );
          } else {
            this.toastService.error(
              'Unable to remove panic alert right now.'
            );
          }
        }
      });
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }
}