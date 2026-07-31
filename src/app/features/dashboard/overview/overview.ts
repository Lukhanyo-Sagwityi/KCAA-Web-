import { Component, OnInit } from '@angular/core';
import { DashboardApiService } from '../../../core/services/dashboard-api';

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
  isLoading = true;
  errorMessage = '';

  constructor(private dashboardApiService: DashboardApiService) {}

  ngOnInit(): void {
    this.loadDashboardStats();
  }

  loadDashboardStats(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.dashboardApiService.getPanicAlerts().subscribe({
      next: (alerts) => {
        this.panicAlertCount = alerts.length;
      },
      error: () => {
        this.errorMessage = 'Failed to load panic alerts.';
      }
    });

    this.dashboardApiService.getHotspots().subscribe({
      next: (hotspots) => {
        this.hotspotCount = hotspots.length;
      },
      error: () => {
        this.errorMessage = 'Failed to load hotspots.';
      }
    });

    this.dashboardApiService.getSecurityOfficers().subscribe({
      next: (officers) => {
        this.officerCount = officers.length;
        this.isLoading = false;
      },
      error: () => {
        this.errorMessage = 'Failed to load officers.';
        this.isLoading = false;
      }
    });
  }
}