import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';

import {
  Hotspot,
  PanicAlert,
  SecurityOfficer,
  CreateHotspotRequest,
  UpdateHotspotStatusRequest,
  UpdateHotspotGeofenceRequest,
  RegisterSecurityOfficerRequest,
  UpdateSecurityOfficerStatusRequest,
  DigitalReport,
  AssignDigitalReportRequest,
  UpdateDigitalReportStatusRequest,
  CreateDigitalReportRequest,
  InvestigationNote,
  CreateInvestigationNoteRequest,
  UpdateStudentStatusRequest,
  Student
} from '../models/dashboard.models';

@Injectable({
  providedIn: 'root'
})
export class DashboardApiService {
  private readonly apiBaseUrl = `${environment.apiBaseUrl}/api`;

  constructor(private http: HttpClient) {}

  getPanicAlerts(): Observable<PanicAlert[]> {
    return this.http.get<PanicAlert[]>(
      `${this.apiBaseUrl}/PanicAlerts`
    );
  }

  getHotspots(): Observable<Hotspot[]> {
    return this.http.get<Hotspot[]>(
      `${this.apiBaseUrl}/Hotspots`
    );
  }

  getSecurityOfficers(): Observable<SecurityOfficer[]> {
    return this.http.get<SecurityOfficer[]>(
      `${this.apiBaseUrl}/SecurityOfficers`
    );
  }

  getStudents(): Observable<Student[]> {
    return this.http.get<Student[]>(
      `${this.apiBaseUrl}/Students`
    );
  }

  updateStudentStatus(
    studentId: number,
    request: UpdateStudentStatusRequest
  ): Observable<any> {
    return this.http.patch(
      `${this.apiBaseUrl}/Students/${studentId}/status`,
      request
    );
  }

  updatePanicAlertStatus(
    panicAlertId: number,
    alertStatus: string
  ): Observable<any> {
    return this.http.patch(
      `${this.apiBaseUrl}/PanicAlerts/${panicAlertId}/status`,
      { alertStatus }
    );
  }

  deletePanicAlert(panicAlertId: number): Observable<any> {
    return this.http.delete(
      `${this.apiBaseUrl}/PanicAlerts/${panicAlertId}`
    );
  }

  createHotspot(request: CreateHotspotRequest): Observable<any> {
    return this.http.post(
      `${this.apiBaseUrl}/Hotspots`,
      request
    );
  }

  updateHotspotStatus(
    hotspotId: number,
    request: UpdateHotspotStatusRequest
  ): Observable<any> {
    return this.http.patch(
      `${this.apiBaseUrl}/Hotspots/${hotspotId}/status`,
      request
    );
  }

  updateHotspotGeofence(
    hotspotId: number,
    request: UpdateHotspotGeofenceRequest
  ): Observable<any> {
    return this.http.patch(
      `${this.apiBaseUrl}/Hotspots/${hotspotId}/geofence`,
      request
    );
  }

  registerSecurityOfficer(
    request: RegisterSecurityOfficerRequest
  ): Observable<any> {
    return this.http.post(
      `${this.apiBaseUrl}/SecurityOfficers/register`,
      request
    );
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

  getDigitalReports(): Observable<DigitalReport[]> {
    return this.http.get<DigitalReport[]>(
      `${this.apiBaseUrl}/DigitalReports`
    );
  }

  getDigitalReportById(
    digitalReportId: number
  ): Observable<DigitalReport> {
    return this.http.get<DigitalReport>(
      `${this.apiBaseUrl}/DigitalReports/${digitalReportId}`
    );
  }

  createDigitalReport(
    request: CreateDigitalReportRequest
  ): Observable<any> {
    const formData = new FormData();

    formData.append('reporterFullName', request.reporterFullName);
    formData.append('reporterEmail', request.reporterEmail);
    formData.append('reporterPhone', request.reporterPhone);
    formData.append('incidentType', request.incidentType);
    formData.append('title', request.title);
    formData.append('description', request.description);
    formData.append('incidentLocation', request.incidentLocation);

    if (request.evidenceFile) {
      formData.append('evidenceFile', request.evidenceFile);
    }

    return this.http.post(
      `${this.apiBaseUrl}/DigitalReports`,
      formData
    );
  }

  trackDigitalReport(
    caseNumber: string,
    email: string
  ): Observable<any> {
    const encodedCaseNumber = encodeURIComponent(caseNumber);
    const encodedEmail = encodeURIComponent(email);

    return this.http.get(
      `${this.apiBaseUrl}/DigitalReports/track/${encodedCaseNumber}?email=${encodedEmail}`
    );
  }

  assignDigitalReport(
    digitalReportId: number,
    request: AssignDigitalReportRequest
  ): Observable<any> {
    return this.http.patch(
      `${this.apiBaseUrl}/DigitalReports/${digitalReportId}/assign`,
      request
    );
  }

  updateDigitalReportStatus(
    digitalReportId: number,
    request: UpdateDigitalReportStatusRequest
  ): Observable<any> {
    return this.http.patch(
      `${this.apiBaseUrl}/DigitalReports/${digitalReportId}/status`,
      request
    );
  }

  getInvestigationNotes(
    digitalReportId: number
  ): Observable<InvestigationNote[]> {
    return this.http.get<InvestigationNote[]>(
      `${this.apiBaseUrl}/DigitalReports/${digitalReportId}/notes`
    );
  }

  addInvestigationNote(
    digitalReportId: number,
    request: CreateInvestigationNoteRequest
  ): Observable<any> {
    return this.http.post(
      `${this.apiBaseUrl}/DigitalReports/${digitalReportId}/notes`,
      request
    );
  }

  getDigitalReportEvidence(
    digitalReportId: number
  ): Observable<Blob> {
    return this.http.get(
      `${this.apiBaseUrl}/DigitalReports/${digitalReportId}/evidence`,
      {
        responseType: 'blob'
      }
    );
  }
}