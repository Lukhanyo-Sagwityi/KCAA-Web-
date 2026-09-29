export interface PanicAlert {
  panicAlertId: number;
  studentId: number;
  studentName: string;
  studentNumber: string;
  studentEmail: string;
  residenceLocation: string;
  latitude: number;
  longitude: number;
  triggerMethod: string;
  alertStatus: string;
  createdAt: string;
}

export interface Hotspot {
  hotspotId: number;
  title: string;
  description: string;
  latitude: number;
  longitude: number;
  riskLevel: string;
  geofenceRadiusMeters: number;
  isActive?: boolean;
  createdAt?: string;
}

export interface SecurityOfficer {
  securityOfficerId: number;
  fullName: string;
  email: string;
  role: string;
  isActive: boolean;
}

export interface Student {
  studentId: number;
  studentNumber: string;
  firstName: string;
  surname: string;
  studentEmail: string;
  residenceLocation: string;
  createdAt: string;
  isActive: boolean;
}

export interface CreateHotspotRequest {
  title: string;
  description: string;
  latitude: number;
  longitude: number;
  riskLevel: string;
}

export interface UpdateHotspotStatusRequest {
  isActive: boolean;
}

export interface UpdateHotspotGeofenceRequest {
  geofenceRadiusMeters: number;
}
export interface RegisterSecurityOfficerRequest {
  fullName: string;
  email: string;
  password: string;
  role: string;
}

export interface UpdateSecurityOfficerStatusRequest {
  isActive: boolean;
}

export interface UpdateStudentStatusRequest {
  isActive: boolean;
}

export interface DigitalReport {
  digitalReportId: number;
  caseNumber: string;
  reporterFullName: string;
  reporterEmail: string;
  reporterPhone: string;
  incidentType: string;
  title: string;
  description: string;
  incidentLocation: string;
  evidenceFilePath?: string;
  caseStatus: string;
  assignedOfficerId?: number;
  assignedOfficerName?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface CreateDigitalReportRequest {
  reporterFullName: string;
  reporterEmail: string;
  reporterPhone: string;
  incidentType: string;
  title: string;
  description: string;
  incidentLocation: string;
  evidenceFile?: File | null;
}

export interface AssignDigitalReportRequest {
  assignedOfficerId: number;
}

export interface UpdateDigitalReportStatusRequest {
  caseStatus: string;
}

export interface InvestigationNote {
  investigationNoteId: number;
  digitalReportId: number;
  noteText: string;
  createdAt: string;
  officerId: number;
  officerName: string;
}

export interface CreateInvestigationNoteRequest {
  noteText: string;
}