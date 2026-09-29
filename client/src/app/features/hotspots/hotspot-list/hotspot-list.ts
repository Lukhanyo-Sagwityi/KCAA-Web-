import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DashboardApiService } from '../../../core/services/dashboard-api';
import { Hotspot } from '../../../core/models/dashboard.models';
import { ToastService } from '../../../core/services/toast.service';
import { AuthService } from '../../../core/services/auth';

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
  savingGeofenceHotspotId: number | null = null;

  isAdmin = false;

  title = '';
  description = '';
  latitude: number | null = null;
  longitude: number | null = null;
  riskLevel = 'LOW';

  readonly riskLevels = ['LOW', 'MEDIUM', 'HIGH'];

  constructor(
    private dashboardApiService: DashboardApiService,
    private toastService: ToastService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    const user = this.authService.getCurrentUser();

    this.isAdmin =
      user?.role?.toLowerCase() === 'admin';

    this.loadHotspots();
  }

  loadHotspots(): void {
    this.isLoading = true;

    this.dashboardApiService.getHotspots().subscribe({
      next: (hotspots) => {
        this.hotspots = hotspots;
        this.isLoading = false;
      },

      error: (error) => {
        console.error(error);

        this.toastService.error(
          'Failed to load hotspots.'
        );

        this.isLoading = false;
      }
    });
  }

  createHotspot(): void {
    if (
      !this.title.trim() ||
      !this.description.trim() ||
      this.latitude === null ||
      this.longitude === null ||
      !this.riskLevel
    ) {
      this.toastService.error(
        'All hotspot fields are required.'
      );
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
      next: (response) => {
        this.toastService.success(
          response.message ||
          'Hotspot created successfully.'
        );

        this.resetForm();
        this.isSaving = false;
        this.loadHotspots();
      },

      error: (error) => {
        console.error(error);

        this.toastService.error(
          'Unable to create hotspot right now.'
        );

        this.isSaving = false;
      }
    });
  }

  updateStatus(hotspot: Hotspot): void {
    const action = hotspot.isActive
      ? 'deactivated'
      : 'activated';

    this.dashboardApiService.updateHotspotStatus(
      hotspot.hotspotId,
      { isActive: !hotspot.isActive }
    ).subscribe({
      next: () => {
        this.toastService.success(
          `Hotspot ${action} successfully.`
        );

        this.loadHotspots();
      },

      error: (error) => {
        console.error(error);

        this.toastService.error(
          'Unable to update hotspot right now.'
        );
      }
    });
  }

  updateGeofence(hotspot: Hotspot): void {
    if (!this.isAdmin) {
      this.toastService.error(
        'Only administrators can configure geofence zones.'
      );
      return;
    }

    const radius = Number(
      hotspot.geofenceRadiusMeters
    );

    if (
      !Number.isFinite(radius) ||
      radius <= 0
    ) {
      this.toastService.error(
        'Geofence radius must be greater than 0 metres.'
      );
      return;
    }

    this.savingGeofenceHotspotId =
      hotspot.hotspotId;

    this.dashboardApiService.updateHotspotGeofence(
      hotspot.hotspotId,
      {
        geofenceRadiusMeters: radius
      }
    ).subscribe({
      next: (response) => {
        hotspot.geofenceRadiusMeters =
          response.geofenceRadiusMeters ?? radius;

        this.toastService.success(
          response.message ||
          'Geofence radius updated successfully.'
        );

        this.savingGeofenceHotspotId = null;
      },

      error: (error) => {
        console.error(error);

        this.toastService.error(
          'Unable to update geofence radius right now.'
        );

        this.savingGeofenceHotspotId = null;
        this.loadHotspots();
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