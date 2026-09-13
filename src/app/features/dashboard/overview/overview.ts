import { Component, OnInit } from '@angular/core';
import { DashboardApiService } from '../../../core/services/dashboard-api';
import { AuthService } from '../../../core/services/auth';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-overview',
  imports: [],
  templateUrl: './overview.html',
  styleUrl: './overview.css'
})
export class Overview implements OnInit {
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

  constructor(
    private dashboardApiService: DashboardApiService,
    private authService: AuthService, 
      private toastService: ToastService
  ) {}

  ngOnInit(): void {
    const user = this.authService.getCurrentUser();
    this.isAdmin = user?.role?.toLowerCase() === 'admin';

    this.expectedRequests = this.isAdmin ? 4 : 3;

    this.loadDashboardStats();
  }

  loadDashboardStats(): void {
    this.isLoading = true;
    this.completedRequests = 0;

    this.dashboardApiService.getPanicAlerts().subscribe({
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

    this.dashboardApiService.getHotspots().subscribe({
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

    this.dashboardApiService.getDigitalReports().subscribe({
      next: (reports) => {
        this.totalReportCount = reports.length;
        this.submittedReportCount = reports.filter((report) =>
          report.caseStatus === 'SUBMITTED'
        ).length;
        this.investigatingReportCount = reports.filter((report) =>
          report.caseStatus === 'INVESTIGATING'
        ).length;
        this.resolvedReportCount = reports.filter((report) =>
          report.caseStatus === 'RESOLVED'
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
      this.dashboardApiService.getSecurityOfficers().subscribe({
        next: (officers) => {
          this.officerCount = officers.length;
          this.finishRequest();
        },
        error: (error) => {
          console.error(error);
          this.toastService.error('Failed to load security officers.');
          this.finishRequest();
        }
      });
    }
  }

  private finishRequest(): void {
    this.completedRequests++;

    if (this.completedRequests >= this.expectedRequests) {
      this.isLoading = false;
    }
  }
}