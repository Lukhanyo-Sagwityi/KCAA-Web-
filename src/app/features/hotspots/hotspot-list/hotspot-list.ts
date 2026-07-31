import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DashboardApiService } from '../../../core/services/dashboard-api';
import { Hotspot } from '../../../core/models/dashboard.models';

@Component({
  selector: 'app-hotspot-list',
  imports: [FormsModule],
  templateUrl: './hotspot-list.html',
  styleUrl: './hotspot-list.css'
})
export class HotspotList implements OnInit {
  hotspots: Hotspot[] = [];
  isLoading = true;
  isSaving = false;
  errorMessage = '';
  successMessage = '';

  title = '';
  description = '';
  latitude: number | null = null;
  longitude: number | null = null;
  riskLevel = 'LOW';

  readonly riskLevels = ['LOW', 'MEDIUM', 'HIGH'];

  constructor(private dashboardApiService: DashboardApiService) {}

  ngOnInit(): void {
    this.loadHotspots();
  }

  loadHotspots(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.dashboardApiService.getHotspots().subscribe({
      next: (hotspots) => {
        this.hotspots = hotspots;
        this.isLoading = false;
      },
      error: () => {
        this.errorMessage = 'Failed to load hotspots.';
        this.isLoading = false;
      }
    });
  }

  createHotspot(): void {
    this.errorMessage = '';
    this.successMessage = '';

    if (
      !this.title.trim() ||
      !this.description.trim() ||
      this.latitude === null ||
      this.longitude === null ||
      !this.riskLevel
    ) {
      this.errorMessage = 'All hotspot fields are required.';
      return;
    }

    this.isSaving = true;

    this.dashboardApiService.createHotspot({
      title: this.title.trim(),
      description: this.description.trim(),
      latitude: this.latitude,
      longitude: this.longitude,
      riskLevel: this.riskLevel
    }).subscribe({
      next: () => {
        this.successMessage = 'Hotspot created successfully.';
        this.resetForm();
        this.loadHotspots();
        this.isSaving = false;
      },
      error: () => {
        this.errorMessage = 'Failed to create hotspot.';
        this.isSaving = false;
      }
    });
  }

  updateStatus(hotspot: Hotspot): void {
    this.errorMessage = '';
    this.successMessage = '';

    this.dashboardApiService.updateHotspotStatus(
      hotspot.hotspotId,
      { isActive: !hotspot.isActive }
    ).subscribe({
      next: () => {
        this.successMessage = hotspot.isActive
          ? 'Hotspot deactivated successfully.'
          : 'Hotspot activated successfully.';

        this.loadHotspots();
      },
      error: () => {
        this.errorMessage = 'Failed to update hotspot status.';
      }
    });
  }

  resetForm(): void {
    this.title = '';
    this.description = '';
    this.latitude = null;
    this.longitude = null;
    this.riskLevel = 'LOW';
  }
}