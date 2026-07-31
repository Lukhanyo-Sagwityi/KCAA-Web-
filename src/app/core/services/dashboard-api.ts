import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  Hotspot,
  PanicAlert,
  SecurityOfficer,
  CreateHotspotRequest,
  UpdateHotspotStatusRequest,
  RegisterSecurityOfficerRequest,
  UpdateSecurityOfficerStatusRequest
} from '../models/dashboard.models';

@Injectable({
  providedIn: 'root'
})
export class DashboardApiService {
  private readonly apiBaseUrl = 'https://localhost:5001/api';

  constructor(private http: HttpClient) {}

  getPanicAlerts(): Observable<PanicAlert[]> {
    return this.http.get<PanicAlert[]>(`${this.apiBaseUrl}/PanicAlerts`);
  }

  getHotspots(): Observable<Hotspot[]> {
    return this.http.get<Hotspot[]>(`${this.apiBaseUrl}/Hotspots`);
  }

  getSecurityOfficers(): Observable<SecurityOfficer[]> {
    return this.http.get<SecurityOfficer[]>(`${this.apiBaseUrl}/SecurityOfficers`);
  }
  updatePanicAlertStatus(panicAlertId: number, alertStatus: string): Observable<any> {
  return this.http.patch(`${this.apiBaseUrl}/PanicAlerts/${panicAlertId}/status`,
    { alertStatus }
  );
}
createHotspot(request: CreateHotspotRequest): Observable<any> {
  return this.http.post(`${this.apiBaseUrl}/Hotspots`, request);
}

updateHotspotStatus(hotspotId: number, request: UpdateHotspotStatusRequest): Observable<any> {
  return this.http.patch( `${this.apiBaseUrl}/Hotspots/${hotspotId}/status`, request
  );
}
registerSecurityOfficer(request: RegisterSecurityOfficerRequest): Observable<any> {
  return this.http.post(`${this.apiBaseUrl}/SecurityOfficers/register`, request);
}

updateSecurityOfficerStatus(
  securityOfficerId: number,
  request: UpdateSecurityOfficerStatusRequest
): Observable<any> {
  return this.http.patch(
    `${this.apiBaseUrl}/SecurityOfficers/${securityOfficerId}/status`,
    request
  );
}
}