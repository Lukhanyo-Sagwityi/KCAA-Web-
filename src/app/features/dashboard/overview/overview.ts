import {
  Component,
  OnDestroy,
  OnInit
} from '@angular/core';

import { Subscription } from 'rxjs';

import { DashboardApiService } from '../../../core/services/dashboard-api';
import { PanicAlertSignalRService } from '../../../core/services/panic-alert-signalr.service';
import { AuthService } from '../../../core/services/auth';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-overview',
  imports: [],
  templateUrl: './overview.html',
  styleUrl: './overview.css'
})
export class Overview implements OnInit, OnDestroy {

  panicAlertCount = 0;
  hotspotCount = 0;
  officerCount = 0;

  totalReportCount = 0;
  submittedReportCount = 0;
  investigatingReportCount = 0;
  resolvedReportCount = 0;

  isAdmin = false;
  isLoading = true;

  private completedRequests = 0;
  private expectedRequests = 3;

  private subscriptions = new Subscription();

  constructor(
    private dashboardApiService: DashboardApiService,
    private signalRService: PanicAlertSignalRService,
    private authService: AuthService,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {

    const user = this.authService.getCurrentUser();

    this.isAdmin =
      user?.role?.toLowerCase() === 'admin';

    this.expectedRequests =
      this.isAdmin ? 4 : 3;

    this.loadDashboardStats();

    this.listenForPanicAlerts();
  }

  private listenForPanicAlerts(): void {

    const token = this.authService.getToken();

    if (!token) {
      console.error(
        'SignalR connection failed: JWT token not found.'
      );
      return;
    }

    /*
     * startConnection() is safe to call here.
     *
     * The SignalR service already checks whether the
     * connection is Connected or Connecting before
     * creating another connection.
     */
    this.signalRService.startConnection(token);

    this.subscriptions.add(
      this.signalRService
        .panicAlertCreated$
        .subscribe(() => {

          /*
           * A new panic alert has been created on the
           * server, so increase the Overview count.
           */
          this.panicAlertCount++;
        })
    );

    this.subscriptions.add(
      this.signalRService
        .panicAlertDeleted$
        .subscribe(() => {

          /*
           * Keep the Overview count correct when a
           * cancelled panic alert is permanently removed.
           */
          if (this.panicAlertCount > 0) {
            this.panicAlertCount--;
          }
        })
    );
  }

  loadDashboardStats(): void {

    this.isLoading = true;
    this.completedRequests = 0;

    this.dashboardApiService
      .getPanicAlerts()
      .subscribe({

        next: (alerts) => {
          this.panicAlertCount = alerts.length;
          this.finishRequest();
        },

        error: (error) => {
          console.error(error);

          this.toastService.error(
            'Failed to load panic alerts.'
          );

          this.finishRequest();
        }
      });

    this.dashboardApiService
      .getHotspots()
      .subscribe({

        next: (hotspots) => {
          this.hotspotCount = hotspots.length;
          this.finishRequest();
        },

        error: (error) => {
          console.error(error);

          this.toastService.error(
            'Failed to load panic hotspots.'
          );

          this.finishRequest();
        }
      });

    this.dashboardApiService
      .getDigitalReports()
      .subscribe({

        next: (reports) => {

          this.totalReportCount =
            reports.length;

          this.submittedReportCount =
            reports.filter(
              report =>
                report.caseStatus ===
                'SUBMITTED'
            ).length;

          this.investigatingReportCount =
            reports.filter(
              report =>
                report.caseStatus ===
                'INVESTIGATING'
            ).length;

          this.resolvedReportCount =
            reports.filter(
              report =>
                report.caseStatus ===
                'RESOLVED'
            ).length;

          this.finishRequest();
        },

        error: (error) => {
          console.error(error);

          this.toastService.error(
            'Failed to load digital reports.'
          );

          this.finishRequest();
        }
      });

    if (this.isAdmin) {

      this.dashboardApiService
        .getSecurityOfficers()
        .subscribe({

          next: (officers) => {
            this.officerCount =
              officers.length;

            this.finishRequest();
          },

          error: (error) => {
            console.error(error);

            this.toastService.error(
              'Failed to load security officers.'
            );

            this.finishRequest();
          }
        });
    }
  }

  private finishRequest(): void {

    this.completedRequests++;

    if (
      this.completedRequests >=
      this.expectedRequests
    ) {
      this.isLoading = false;
    }
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }
}