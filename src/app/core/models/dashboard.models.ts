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

export interface RegisterSecurityOfficerRequest {
  fullName: string;
  email: string;
  password: string;
  role: string;
}

export interface UpdateSecurityOfficerStatusRequest {
  isActive: boolean;
}