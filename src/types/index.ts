export type Role = 'admin' | 'security_officer' | 'viewer';

export type OrganizationType =
  | 'School'
  | 'College'
  | 'Office'
  | 'Apartment'
  | 'Hospital'
  | 'Retail'
  | 'Warehouse'
  | 'Factory'
  | 'Hotel'
  | 'Government'
  | 'Public Facility'
  | 'Other';

export interface User {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: Role;
  organizationId: string;
  organizationName: string;
  organizationType: OrganizationType;
  password: string;
}

export type CameraStatus =
  | 'protected'
  | 'connection_issue'
  | 'disabled'
  | 'tamper_detected'
  | 'offline'
  | 'ai_paused';

export type AIStatus = 'active' | 'monitoring' | 'paused' | 'unavailable' | 'high_risk';

export type RiskLevel = 'normal' | 'monitor' | 'high_risk';

export interface Camera {
  id: string;
  name: string;
  location: string;
  status: CameraStatus;
  aiStatus: AIStatus;
  lastSeen: string;
  uptime: number;
  videoUrl: string;
  scenario: CameraScenario;
  currentViewers: number;
  disabledReason?: string;
  disabledBy?: string;
  disabledAt?: string;
  offlineDuration?: number;
  riskScore: number;
  aiLabel: string;
  eventLabel: string;
  confidence: number;
  detectionBox?: { x: number; y: number; w: number; h: number };
}

export type CameraScenario =
  | 'normal_entrance'
  | 'normal_corridor'
  | 'unusual_parking'
  | 'suspicious_warehouse'
  | 'suspicious_retail'
  | 'danger_emergency';

export type AlertStatus = 'new' | 'acknowledged' | 'investigating' | 'resolved';

export interface Alert {
  id: string;
  cameraId: string;
  cameraName: string;
  event: string;
  riskScore: number;
  confidence: number;
  timestamp: string;
  status: AlertStatus;
  riskLevel: RiskLevel;
}

export type IncidentStatus = 'detected' | 'investigating' | 'acknowledged' | 'resolved';

export interface IncidentHistory {
  actor: string;
  action: string;
  timestamp: string;
  notes: string;
}

export interface Incident {
  id: string;
  cameraId: string;
  cameraName: string;
  event: string;
  riskScore: number;
  confidence: number;
  timestamp: string;
  evidenceId: string;
  assignedOfficer: string;
  status: IncidentStatus;
  resolutionNotes: string;
  history: IncidentHistory[];
}

export interface Evidence {
  id: string;
  cameraId: string;
  cameraName: string;
  event: string;
  riskScore: number;
  confidence: number;
  timestamp: string;
  thumbnail: string;
  clipAvailable: boolean;
  accessedBy: string[];
}

export type NotificationType =
  | 'high_risk_event'
  | 'demo_sms'
  | 'demo_email'
  | 'camera_offline'
  | 'camera_restored'
  | 'unauthorized_camera_access'
  | 'admin_action'
  | 'incident_created'
  | 'notification_failure';

export type NotificationSeverity = 'critical' | 'warning' | 'info' | 'success';

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  severity: NotificationSeverity;
  cameraId?: string;
  cameraName?: string;
}

export type AuditAction =
  | 'login'
  | 'logout'
  | 'camera_viewed'
  | 'camera_session_start'
  | 'camera_session_end'
  | 'camera_disabled'
  | 'camera_restored'
  | 'permission_granted'
  | 'permission_revoked'
  | 'ai_setting_changed'
  | 'privacy_setting_changed'
  | 'alert_generated'
  | 'incident_acknowledged'
  | 'incident_resolved'
  | 'evidence_accessed'
  | 'unauthorized_access_attempt'
  | 'admin_action'
  | 'demo_sms'
  | 'demo_email'
  | 'camera_connection_failure'
  | 'notification_failure'
  | 'signup'
  | 'password_reset';

export interface AuditLog {
  id: string;
  timestamp: string;
  actor: string;
  role: string;
  action: AuditAction;
  resource: string;
  result: 'success' | 'failure';
  device?: string;
}

export type AccessLevel = 'full_control' | 'monitor_only' | 'view_only' | 'no_access';

export interface CameraPermission {
  cameraId: string;
  cameraName: string;
  userId: string;
  userName: string;
  userRole: Role;
  accessLevel: AccessLevel;
}

export interface CameraSession {
  id: string;
  userId: string;
  userName: string;
  userRole: Role;
  device: string;
  cameraId: string;
  cameraName: string;
  accessType: string;
  startTime: string;
  endTime?: string;
  duration: number;
  isAdminAction: boolean;
}

export interface EmergencyContact {
  id: string;
  tier: 'primary' | 'backup1' | 'backup2';
  name: string;
  phone: string;
  email: string;
  enabled: boolean;
}

export interface PrivacySettings {
  faceRecognition: boolean;
  facialIdentification: boolean;
  personTracking: boolean;
  personalProfiling: boolean;
  eventFocusedAnalysis: boolean;
  evidenceCapture: boolean;
  authorizedEvidenceAccess: boolean;
  auditLogging: boolean;
  configurableRetention: boolean;
  retentionDays: 1 | 7 | 30 | 90;
}

export interface AlertSettings {
  normalThreshold: number;
  monitoringThreshold: number;
  highRiskThreshold: number;
  smsEnabled: boolean;
  emailEnabled: boolean;
  demoFrameInterval: number;
}

export interface AnalyticsData {
  totalEvents: number;
  normalEvents: number;
  monitoredEvents: number;
  highRiskEvents: number;
  resolvedIncidents: number;
  averageResponseTime: number;
  cameraUptime: number;
  aiCoverage: number;
  eventsByDay: { day: string; events: number; highRisk: number }[];
  riskDistribution: { name: string; value: number }[];
  incidentTypes: { name: string; value: number }[];
  cameraActivity: { name: string; uptime: number; events: number }[];
}
