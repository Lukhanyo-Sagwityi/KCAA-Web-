import { Component, OnInit } from '@angular/core';
import { DashboardApiService } from '../../../core/services/dashboard-api';
import { AuthService } from '../../../core/services/auth';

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

  isAdmin = false;
  isLoading = true;
  errorMessage = '';

  private completedRequests = 0;
  private expectedRequests = 2;

  constructor(
    private dashboardApiService: DashboardApiService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    const user = this.authService.getCurrentUser();
    this.isAdmin = user?.role?.toLowerCase() === 'admin';

    this.expectedRequests = this.isAdmin ? 3 : 2;

    this.loadDashboardStats();
  }

  loadDashboardStats(): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.completedRequests = 0;

    this.dashboardApiService.getPanicAlerts().subscribe({
      next: (alerts) => {
        this.panicAlertCount = alerts.length;
        this.finishRequest();
      },
      error: () => {
        this.errorMessage = 'Failed to load panic alerts.';
        this.finishRequest();
      }
    });

    this.dashboardApiService.getHotspots().subscribe({
      next: (hotspots) => {
        this.hotspotCount = hotspots.length;
        this.finishRequest();
      },
      error: () => {
        this.errorMessage = 'Failed to load hotspots.';
        this.finishRequest();
      }
    });

    if (this.isAdmin) {
      this.dashboardApiService.getSecurityOfficers().subscribe({
        next: (officers) => {
          this.officerCount = officers.length;
          this.finishRequest();
        },
        error: () => {
          this.errorMessage = 'Failed to load officers.';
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