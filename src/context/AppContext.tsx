import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import type {
  User,
  Camera,
  Alert,
  Incident,
  Evidence,
  AppNotification,
  AuditLog,
  CameraPermission,
  CameraSession,
  EmergencyContact,
  PrivacySettings,
  AlertSettings,
  AnalyticsData,
  AuditAction,
  IncidentStatus,
  AlertStatus,
  AccessLevel,
  CameraStatus,
  AIStatus,
} from '@/types';
import {
  demoUser,
  demoUsers,
  demoCameras,
  demoAlerts,
  demoIncidents,
  demoEvidence,
  demoNotifications,
  demoAuditLogs,
  demoPermissions,
  demoSessions,
  demoEmergencyContacts,
  defaultPrivacySettings,
  defaultAlertSettings,
  demoAnalytics,
} from '@/data/demoData';

export interface Toast {
  id: string;
  title: string;
  message: string;
  severity: 'critical' | 'warning' | 'info' | 'success';
}

interface AppState {
  currentUser: User | null;
  users: User[];
  cameras: Camera[];
  alerts: Alert[];
  incidents: Incident[];
  evidence: Evidence[];
  notifications: AppNotification[];
  auditLogs: AuditLog[];
  permissions: CameraPermission[];
  sessions: CameraSession[];
  emergencyContacts: EmergencyContact[];
  privacySettings: PrivacySettings;
  alertSettings: AlertSettings;
  analytics: AnalyticsData;
  toasts: Toast[];
}

interface AppContextType extends AppState {
  login: (email: string, password: string) => boolean;
  signup: (data: Partial<User> & { password: string }) => boolean;
  logout: () => void;
  addToast: (toast: Omit<Toast, 'id'>) => void;
  removeToast: (id: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  addAuditLog: (actor: string, role: string, action: AuditAction, resource: string, result: 'success' | 'failure', device?: string) => void;
  updateCameraStatus: (cameraId: string, status: CameraStatus, reason?: string) => void;
  restoreCamera: (cameraId: string) => void;
  acknowledgeAlert: (alertId: string) => void;
  resolveAlert: (alertId: string) => void;
  updateIncidentStatus: (incidentId: string, status: IncidentStatus, notes?: string) => void;
  accessEvidence: (evidenceId: string) => void;
  updatePermission: (userId: string, cameraId: string, accessLevel: AccessLevel) => void;
  updatePrivacySettings: (settings: Partial<PrivacySettings>) => void;
  updateAlertSettings: (settings: Partial<AlertSettings>) => void;
  updateEmergencyContacts: (contacts: EmergencyContact[]) => void;
  triggerDemoEvent: (cameraId: string, eventType: 'normal' | 'suspicious' | 'high_risk') => void;
  sendDemoSMS: (phone: string, message: string, cameraName: string) => void;
  sendDemoEmail: (email: string, subject: string, body: string, cameraName: string) => void;
  testAlert: () => void;
  simulateUnauthorizedAccess: () => void;
  simulateMultipleViewers: () => void;
  startCameraSession: (cameraId: string) => void;
  endCameraSession: (sessionId: string) => void;
  securityScore: number;
  offlineCameraCount: number;
}

const AppContext = createContext<AppContextType | null>(null);

const STORAGE_KEY = 'safesight_state_v1';
const AUTH_KEY = 'safesight_auth_v1';

function genId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
}

function getDevice(): string {
  const ua = navigator.userAgent;
  const isMobile = /Mobile|Android|iPhone/i.test(ua);
  const browser = /Chrome/.test(ua) ? 'Chrome' : /Safari/.test(ua) ? 'Safari' : /Firefox/.test(ua) ? 'Firefox' : 'Browser';
  return `${isMobile ? 'Mobile' : 'Laptop'} — ${browser}`;
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return {
          currentUser: null,
          users: demoUsers,
          cameras: parsed.cameras || demoCameras,
          alerts: parsed.alerts || demoAlerts,
          incidents: parsed.incidents || demoIncidents,
          evidence: parsed.evidence || demoEvidence,
          notifications: parsed.notifications || demoNotifications,
          auditLogs: parsed.auditLogs || demoAuditLogs,
          permissions: parsed.permissions || demoPermissions,
          sessions: parsed.sessions || demoSessions,
          emergencyContacts: parsed.emergencyContacts || demoEmergencyContacts,
          privacySettings: parsed.privacySettings || defaultPrivacySettings,
          alertSettings: parsed.alertSettings || defaultAlertSettings,
          analytics: demoAnalytics,
          toasts: [],
        };
      } catch {
        // fall through to defaults
      }
    }
    return {
      currentUser: null,
      users: demoUsers,
      cameras: demoCameras,
      alerts: demoAlerts,
      incidents: demoIncidents,
      evidence: demoEvidence,
      notifications: demoNotifications,
      auditLogs: demoAuditLogs,
      permissions: demoPermissions,
      sessions: demoSessions,
      emergencyContacts: demoEmergencyContacts,
      privacySettings: defaultPrivacySettings,
      alertSettings: defaultAlertSettings,
      analytics: demoAnalytics,
      toasts: [],
    };
  });

  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const savedAuth = localStorage.getItem(AUTH_KEY);
    if (savedAuth) {
      try {
        return JSON.parse(savedAuth);
      } catch {
        return null;
      }
    }
    return null;
  });

  // Persist state (without toasts) to localStorage
  useEffect(() => {
    const { toasts, ...persistable } = state;
    void toasts;
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...persistable, currentUser: undefined }));
  }, [state]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(AUTH_KEY, JSON.stringify(currentUser));
    } else {
      localStorage.removeItem(AUTH_KEY);
    }
  }, [currentUser]);

  const addToast = useCallback((toast: Omit<Toast, 'id'>) => {
    const id = genId('T');
    setState((s) => ({ ...s, toasts: [...s.toasts, { ...toast, id }] }));
    setTimeout(() => {
      setState((s) => ({ ...s, toasts: s.toasts.filter((t) => t.id !== id) }));
    }, 6000);
  }, []);

  const removeToast = useCallback((id: string) => {
    setState((s) => ({ ...s, toasts: s.toasts.filter((t) => t.id !== id) }));
  }, []);

  const addAuditLog = useCallback((actor: string, role: string, action: AuditAction, resource: string, result: 'success' | 'failure', device?: string) => {
    const log: AuditLog = {
      id: genId('AL'),
      timestamp: new Date().toISOString(),
      actor,
      role,
      action,
      resource,
      result,
      device,
    };
    setState((s) => ({ ...s, auditLogs: [log, ...s.auditLogs] }));
  }, []);

  const login = useCallback((email: string, password: string): boolean => {
    const user = state.users.find((u) => u.email === email && u.password === password);
    if (user) {
      setCurrentUser(user);
      addAuditLog(user.fullName, user.role, 'login', 'Web Dashboard', 'success', getDevice());
      addToast({ title: 'Welcome back', message: `Logged in as ${user.fullName}`, severity: 'success' });
      return true;
    }
    return false;
  }, [state.users, addAuditLog, addToast]);

  const signup = useCallback((data: Partial<User> & { password: string }): boolean => {
    if (state.users.some((u) => u.email === data.email)) {
      addToast({ title: 'Signup Failed', message: 'Email already registered', severity: 'warning' });
      return false;
    }
    const newUser: User = {
      id: genId('u'),
      fullName: data.fullName || '',
      email: data.email || '',
      phone: data.phone || '',
      role: 'admin',
      organizationId: genId('org'),
      organizationName: data.organizationName || '',
      organizationType: data.organizationType || 'Other',
      password: data.password,
    };
    setState((s) => ({ ...s, users: [...s.users, newUser] }));
    setCurrentUser(newUser);
    addAuditLog(newUser.fullName, newUser.role, 'signup', newUser.organizationName, 'success', getDevice());
    addToast({ title: 'Account Created', message: `Welcome to SafeSight AI, ${newUser.fullName}`, severity: 'success' });
    return true;
  }, [state.users, addAuditLog, addToast]);

  const logout = useCallback(() => {
    if (currentUser) {
      addAuditLog(currentUser.fullName, currentUser.role, 'logout', 'Web Dashboard', 'success', getDevice());
    }
    setCurrentUser(null);
  }, [currentUser, addAuditLog]);

  const markNotificationRead = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((s) => ({
      ...s,
      notifications: s.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, []);

  const addNotification = useCallback((notif: Omit<AppNotification, 'id' | 'timestamp' | 'read'>) => {
    const n: AppNotification = {
      ...notif,
      id: genId('N'),
      timestamp: new Date().toISOString(),
      read: false,
    };
    setState((s) => ({ ...s, notifications: [n, ...s.notifications] }));
  }, []);

  const updateCameraStatus = useCallback((cameraId: string, status: CameraStatus, reason?: string) => {
    setState((s) => {
      const camera = s.cameras.find((c) => c.id === cameraId);
      if (!camera) return s;
      const updatedCameras = s.cameras.map((c) =>
        c.id === cameraId
          ? {
              ...c,
              status,
              aiStatus: (status === 'disabled' || status === 'offline' ? 'paused' : c.aiStatus) as AIStatus,
              disabledReason: reason,
              disabledBy: currentUser?.fullName,
              disabledAt: new Date().toISOString(),
              lastSeen: status === 'disabled' || status === 'offline' ? new Date().toISOString() : 'Live',
            }
          : c
      );
      const notif: AppNotification = {
        id: genId('N'),
        type: 'camera_offline',
        title: 'Camera Offline',
        message: `${camera.name} has been ${status === 'disabled' ? 'disabled' : 'marked offline'}${reason ? ` — Reason: ${reason}` : ''}`,
        timestamp: new Date().toISOString(),
        read: false,
        severity: 'warning',
        cameraId,
        cameraName: camera.name,
      };
      return {
        ...s,
        cameras: updatedCameras,
        notifications: [notif, ...s.notifications],
      };
    });
    if (currentUser) {
      addAuditLog(currentUser.fullName, currentUser.role, 'camera_disabled', cameraId, 'success', getDevice());
    }
    addToast({ title: 'Camera Disabled', message: 'Security coverage reduced. AI analysis paused.', severity: 'warning' });
  }, [currentUser, addAuditLog, addToast]);

  const restoreCamera = useCallback((cameraId: string) => {
    setState((s) => {
      const camera = s.cameras.find((c) => c.id === cameraId);
      if (!camera) return s;
      const offlineSince = camera.disabledAt ? new Date(camera.disabledAt).getTime() : Date.now() - 600000;
      const duration = Math.round((Date.now() - offlineSince) / 1000);
      const updatedCameras = s.cameras.map((c) =>
        c.id === cameraId
          ? {
              ...c,
              status: 'protected' as CameraStatus,
              aiStatus: (c.scenario === 'suspicious_warehouse' || c.scenario === 'suspicious_retail' || c.scenario === 'danger_emergency'
                ? 'high_risk'
                : c.scenario === 'unusual_parking' ? 'monitoring' : 'active') as AIStatus,
              lastSeen: 'Live',
              disabledReason: undefined,
              disabledBy: undefined,
              disabledAt: undefined,
              offlineDuration: duration,
            }
          : c
      );
      const notif: AppNotification = {
        id: genId('N'),
        type: 'camera_restored',
        title: 'Camera Restored',
        message: `${camera.name} is back online. AI analysis resumed.`,
        timestamp: new Date().toISOString(),
        read: false,
        severity: 'success',
        cameraId,
        cameraName: camera.name,
      };
      return {
        ...s,
        cameras: updatedCameras,
        notifications: [notif, ...s.notifications],
      };
    });
    if (currentUser) {
      addAuditLog(currentUser.fullName, currentUser.role, 'camera_restored', cameraId, 'success', getDevice());
    }
    addToast({ title: 'Camera Restored', message: 'AI analysis resumed. Security coverage restored.', severity: 'success' });
  }, [currentUser, addAuditLog, addToast]);

  const acknowledgeAlert = useCallback((alertId: string) => {
    setState((s) => ({
      ...s,
      alerts: s.alerts.map((a) => (a.id === alertId ? { ...a, status: 'acknowledged' as AlertStatus } : a)),
    }));
    if (currentUser) {
      addAuditLog(currentUser.fullName, currentUser.role, 'admin_action', alertId, 'success', getDevice());
    }
    addToast({ title: 'Alert Acknowledged', message: `Alert ${alertId} has been acknowledged`, severity: 'info' });
  }, [currentUser, addAuditLog, addToast]);

  const resolveAlert = useCallback((alertId: string) => {
    setState((s) => ({
      ...s,
      alerts: s.alerts.map((a) => (a.id === alertId ? { ...a, status: 'resolved' as AlertStatus } : a)),
    }));
    if (currentUser) {
      addAuditLog(currentUser.fullName, currentUser.role, 'admin_action', alertId, 'success', getDevice());
    }
    addToast({ title: 'Alert Resolved', message: `Alert ${alertId} has been resolved`, severity: 'success' });
  }, [currentUser, addAuditLog, addToast]);

  const updateIncidentStatus = useCallback((incidentId: string, status: IncidentStatus, notes?: string) => {
    setState((s) => {
      const incident = s.incidents.find((i) => i.id === incidentId);
      if (!incident) return s;
      const historyEntry = {
        actor: currentUser?.fullName || 'System',
        action: status.charAt(0).toUpperCase() + status.slice(1),
        timestamp: new Date().toISOString(),
        notes: notes || '',
      };
      return {
        ...s,
        incidents: s.incidents.map((i) =>
          i.id === incidentId
            ? {
                ...i,
                status,
                resolutionNotes: notes || i.resolutionNotes,
                history: [...i.history, historyEntry],
              }
            : i
        ),
      };
    });
    const action: AuditAction = status === 'resolved' ? 'incident_resolved' : status === 'acknowledged' ? 'incident_acknowledged' : 'admin_action';
    if (currentUser) {
      addAuditLog(currentUser.fullName, currentUser.role, action, incidentId, 'success', getDevice());
    }
    addToast({ title: 'Incident Updated', message: `Incident ${incidentId} marked as ${status}`, severity: 'info' });
  }, [currentUser, addAuditLog, addToast]);

  const accessEvidence = useCallback((evidenceId: string) => {
    setState((s) => ({
      ...s,
      evidence: s.evidence.map((e) =>
        e.id === evidenceId && currentUser && !e.accessedBy.includes(currentUser.fullName)
          ? { ...e, accessedBy: [...e.accessedBy, currentUser.fullName] }
          : e
      ),
    }));
    if (currentUser) {
      addAuditLog(currentUser.fullName, currentUser.role, 'evidence_accessed', evidenceId, 'success', getDevice());
    }
  }, [currentUser, addAuditLog]);

  const updatePermission = useCallback((userId: string, cameraId: string, accessLevel: AccessLevel) => {
    setState((s) => {
      const perm = s.permissions.find((p) => p.userId === userId && p.cameraId === cameraId);
      const oldLevel = perm?.accessLevel || 'no_access';
      const user = s.users.find((u) => u.id === userId);
      const camera = s.cameras.find((c) => c.id === cameraId);
      const log: AuditLog = {
        id: genId('AL'),
        timestamp: new Date().toISOString(),
        actor: currentUser?.fullName || 'System',
        role: currentUser?.role || 'admin',
        action: accessLevel === 'no_access' ? 'permission_revoked' : 'permission_granted',
        resource: `${user?.fullName || userId} → ${camera?.name || cameraId}: ${oldLevel} → ${accessLevel}`,
        result: 'success',
        device: getDevice(),
      };
      const updatedPermissions = perm
        ? s.permissions.map((p) => (p.userId === userId && p.cameraId === cameraId ? { ...p, accessLevel } : p))
        : [...s.permissions, {
            cameraId,
            cameraName: camera?.name || '',
            userId,
            userName: user?.fullName || '',
            userRole: user?.role || 'viewer',
            accessLevel,
          }];
      return {
        ...s,
        permissions: updatedPermissions,
        auditLogs: [log, ...s.auditLogs],
      };
    });
    addToast({ title: 'Permission Updated', message: 'Camera access level changed and logged', severity: 'info' });
  }, [currentUser, addToast]);

  const updatePrivacySettings = useCallback((settings: Partial<PrivacySettings>) => {
    setState((s) => {
      const oldSettings = s.privacySettings;
      const newSettings = { ...oldSettings, ...settings };
      const changes = Object.keys(settings).filter((k) => oldSettings[k as keyof PrivacySettings] !== settings[k as keyof PrivacySettings]);
      const logs: AuditLog[] = changes.map((k) => ({
        id: genId('AL'),
        timestamp: new Date().toISOString(),
        actor: currentUser?.fullName || 'System',
        role: currentUser?.role || 'admin',
        action: 'privacy_setting_changed',
        resource: `${k}: ${String(oldSettings[k as keyof PrivacySettings])} → ${String(settings[k as keyof PrivacySettings])}`,
        result: 'success',
        device: getDevice(),
      }));
      return {
        ...s,
        privacySettings: newSettings,
        auditLogs: [...logs, ...s.auditLogs],
      };
    });
    addToast({ title: 'Privacy Settings Updated', message: 'All changes have been logged in the audit trail', severity: 'info' });
  }, [currentUser, addToast]);

  const updateAlertSettings = useCallback((settings: Partial<AlertSettings>) => {
    setState((s) => ({ ...s, alertSettings: { ...s.alertSettings, ...settings } }));
    if (currentUser) {
      addAuditLog(currentUser.fullName, currentUser.role, 'ai_setting_changed', 'Alert Settings', 'success', getDevice());
    }
    addToast({ title: 'Alert Settings Updated', message: 'Risk thresholds and notification settings saved', severity: 'info' });
  }, [currentUser, addAuditLog, addToast]);

  const updateEmergencyContacts = useCallback((contacts: EmergencyContact[]) => {
    setState((s) => ({ ...s, emergencyContacts: contacts }));
    if (currentUser) {
      addAuditLog(currentUser.fullName, currentUser.role, 'admin_action', 'Emergency Contacts', 'success', getDevice());
    }
    addToast({ title: 'Emergency Contacts Updated', message: 'Escalation chain updated successfully', severity: 'success' });
  }, [currentUser, addAuditLog, addToast]);

  const triggerDemoEvent = useCallback((cameraId: string, eventType: 'normal' | 'suspicious' | 'high_risk') => {
    setState((s) => {
      const camera = s.cameras.find((c) => c.id === cameraId);
      if (!camera) return s;

      let riskScore = 0;
      let aiLabel = '';
      let eventLabel = '';
      let confidence = 0;
      let aiStatus: AIStatus = 'active';
      let detectionBox: { x: number; y: number; w: number; h: number } | undefined;
      let riskLevel: 'normal' | 'monitor' | 'high_risk' = 'normal';

      if (eventType === 'normal') {
        riskScore = 15;
        aiLabel = 'NORMAL ACTIVITY';
        eventLabel = 'Routine movement';
        confidence = 95;
        aiStatus = 'active';
        detectionBox = undefined;
        riskLevel = 'normal';
      } else if (eventType === 'suspicious') {
        riskScore = 55;
        aiLabel = 'MONITORING';
        eventLabel = 'Suspicious-looking activity';
        confidence = 80;
        aiStatus = 'monitoring';
        detectionBox = { x: 30, y: 30, w: 30, h: 40 };
        riskLevel = 'monitor';
      } else {
        riskScore = 85;
        aiLabel = 'SUSPICIOUS ACTIVITY DETECTED';
        eventLabel = 'High-Risk Event';
        confidence = 90;
        aiStatus = 'high_risk';
        detectionBox = { x: 30, y: 30, w: 35, h: 45 };
        riskLevel = 'high_risk';
      }

      const updatedCameras = s.cameras.map((c) =>
        c.id === cameraId ? { ...c, riskScore, aiLabel, eventLabel, confidence, aiStatus, detectionBox } : c
      );

      let newAlerts = s.alerts;
      let newIncidents = s.incidents;
      let newEvidence = s.evidence;
      let newNotifications = s.notifications;
      let newAuditLogs = s.auditLogs;

      if (eventType === 'high_risk') {
        const alertId = `ALT-${String(s.alerts.length + 1).padStart(3, '0')}`;
        const incidentId = `INC-${String(s.incidents.length + 1).padStart(3, '0')}`;
        const evidenceId = `EV-${String(s.evidence.length + 1).padStart(3, '0')}`;

        const newAlert: Alert = {
          id: alertId,
          cameraId,
          cameraName: camera.name,
          event: eventLabel,
          riskScore,
          confidence,
          timestamp: new Date().toISOString(),
          status: 'new',
          riskLevel: 'high_risk',
        };
        newAlerts = [newAlert, ...s.alerts];

        const newIncident: Incident = {
          id: incidentId,
          cameraId,
          cameraName: camera.name,
          event: eventLabel,
          riskScore,
          confidence,
          timestamp: new Date().toISOString(),
          evidenceId,
          assignedOfficer: 'Unassigned',
          status: 'detected',
          resolutionNotes: '',
          history: [{ actor: 'AI Risk Engine', action: 'Incident Detected', timestamp: new Date().toISOString(), notes: 'High-risk event auto-created' }],
        };
        newIncidents = [newIncident, ...s.incidents];

        const newEv: Evidence = {
          id: evidenceId,
          cameraId,
          cameraName: camera.name,
          event: eventLabel,
          riskScore,
          confidence,
          timestamp: new Date().toISOString(),
          thumbnail: camera.name.toLowerCase().replace(/\s/g, '-'),
          clipAvailable: true,
          accessedBy: [],
        };
        newEvidence = [newEv, ...s.evidence];

        const notif1: AppNotification = {
          id: genId('N'),
          type: 'high_risk_event',
          title: 'High-Risk Event Detected',
          message: `${eventLabel} at ${camera.name} — Risk Score: ${riskScore}/100`,
          timestamp: new Date().toISOString(),
          read: false,
          severity: 'critical',
          cameraId,
          cameraName: camera.name,
        };
        const notif2: AppNotification = {
          id: genId('N'),
          type: 'incident_created',
          title: 'Incident Created',
          message: `Incident ${incidentId} created for ${camera.name}`,
          timestamp: new Date().toISOString(),
          read: false,
          severity: 'warning',
          cameraId,
          cameraName: camera.name,
        };
        newNotifications = [notif1, notif2, ...s.notifications];

        const log1: AuditLog = {
          id: genId('AL'),
          timestamp: new Date().toISOString(),
          actor: 'AI Risk Engine',
          role: 'system',
          action: 'alert_generated',
          resource: `${camera.name} Camera`,
          result: 'success',
        };
        const log2: AuditLog = {
          id: genId('AL'),
          timestamp: new Date().toISOString(),
          actor: 'AI Risk Engine',
          role: 'system',
          action: 'admin_action',
          resource: incidentId,
          result: 'success',
        };
        newAuditLogs = [log1, log2, ...s.auditLogs];
      }

      return {
        ...s,
        cameras: updatedCameras,
        alerts: newAlerts,
        incidents: newIncidents,
        evidence: newEvidence,
        notifications: newNotifications,
        auditLogs: newAuditLogs,
      };
    });

    if (eventType === 'high_risk') {
      const camera = state.cameras.find((c) => c.id === cameraId);
      addToast({ title: 'HIGH RISK DETECTED', message: `${camera?.name}: Risk Score ${eventType === 'high_risk' ? '85' : ''}/100`, severity: 'critical' });
    } else if (eventType === 'suspicious') {
      addToast({ title: 'Monitoring', message: 'Suspicious activity detected — monitoring only', severity: 'warning' });
    } else {
      addToast({ title: 'Normal Activity', message: 'No alert generated — routine activity', severity: 'info' });
    }
  }, [state.cameras, addToast]);

  const sendDemoSMS = useCallback((phone: string, message: string, cameraName: string) => {
    const maskedPhone = phone.replace(/(\d{2})\d{4}(\d{4})/, '$1****$2');
    const notif: AppNotification = {
      id: genId('N'),
      type: 'demo_sms',
      title: 'Demo SMS Sent',
      message: `Demo notification sent to ${maskedPhone} for ${cameraName} alert`,
      timestamp: new Date().toISOString(),
      read: false,
      severity: 'info',
      cameraName,
    };
    setState((s) => ({
      ...s,
      notifications: [notif, ...s.notifications],
      auditLogs: [{
        id: genId('AL'),
        timestamp: new Date().toISOString(),
        actor: 'System',
        role: 'system',
        action: 'demo_sms',
        resource: maskedPhone,
        result: 'success',
      }, ...s.auditLogs],
    }));
    addToast({ title: 'DEMO SMS SENT', message: `To: ${maskedPhone} — DEMO NOTIFICATION, NOT ACTUALLY DELIVERED`, severity: 'info' });
  }, [addToast]);

  const sendDemoEmail = useCallback((email: string, subject: string, body: string, cameraName: string) => {
    const maskedEmail = email.replace(/(.{2}).*(@.*)/, '$1***$2');
    const notif: AppNotification = {
      id: genId('N'),
      type: 'demo_email',
      title: 'Demo Email Sent',
      message: `Demo email sent to ${maskedEmail} — ${subject}`,
      timestamp: new Date().toISOString(),
      read: false,
      severity: 'info',
      cameraName,
    };
    setState((s) => ({
      ...s,
      notifications: [notif, ...s.notifications],
      auditLogs: [{
        id: genId('AL'),
        timestamp: new Date().toISOString(),
        actor: 'System',
        role: 'system',
        action: 'demo_email',
        resource: maskedEmail,
        result: 'success',
      }, ...s.auditLogs],
    }));
    addToast({ title: 'DEMO EMAIL SENT', message: `To: ${maskedEmail} — DEMO, NOT ACTUALLY DELIVERED`, severity: 'info' });
  }, [addToast]);

  const testAlert = useCallback(() => {
    const notif: AppNotification = {
      id: genId('N'),
      type: 'high_risk_event',
      title: 'Test Alert Generated',
      message: 'This is a test alert from the Demo Control Center',
      timestamp: new Date().toISOString(),
      read: false,
      severity: 'warning',
    };
    setState((s) => ({
      ...s,
      notifications: [notif, ...s.notifications],
      auditLogs: [{
        id: genId('AL'),
        timestamp: new Date().toISOString(),
        actor: currentUser?.fullName || 'System',
        role: currentUser?.role || 'admin',
        action: 'alert_generated',
        resource: 'Test Alert',
        result: 'success',
        device: getDevice(),
      }, ...s.auditLogs],
    }));
    addToast({ title: 'Test Alert Sent', message: 'Test alert has been generated successfully', severity: 'warning' });
  }, [currentUser, addToast]);

  const simulateUnauthorizedAccess = useCallback(() => {
    const notif: AppNotification = {
      id: genId('N'),
      type: 'unauthorized_camera_access',
      title: 'Unauthorized Access Attempt',
      message: 'Rohan Mehta (Viewer) attempted to access Warehouse Camera — ACCESS BLOCKED',
      timestamp: new Date().toISOString(),
      read: false,
      severity: 'critical',
      cameraId: 'cam4',
      cameraName: 'Warehouse',
    };
    setState((s) => ({
      ...s,
      notifications: [notif, ...s.notifications],
      auditLogs: [{
        id: genId('AL'),
        timestamp: new Date().toISOString(),
        actor: 'Rohan Mehta',
        role: 'viewer',
        action: 'unauthorized_access_attempt',
        resource: 'Warehouse Camera',
        result: 'failure',
        device: 'Mobile — Safari',
      }, ...s.auditLogs],
    }));
    addToast({ title: 'ACCESS BLOCKED', message: 'Unauthorized camera access attempt blocked and logged', severity: 'critical' });
  }, [addToast]);

  const simulateMultipleViewers = useCallback(() => {
    const newSessions: CameraSession[] = [
      {
        id: genId('S'),
        userId: 'u1',
        userName: 'Arjun Sharma',
        userRole: 'admin',
        device: 'Laptop — Chrome',
        cameraId: 'cam1',
        cameraName: 'Main Entrance',
        accessType: 'View',
        startTime: new Date().toISOString(),
        duration: 0,
        isAdminAction: true,
      },
      {
        id: genId('S'),
        userId: 'u2',
        userName: 'Priya Verma',
        userRole: 'security_officer',
        device: 'Mobile — Safari',
        cameraId: 'cam4',
        cameraName: 'Warehouse',
        accessType: 'Monitor',
        startTime: new Date().toISOString(),
        duration: 0,
        isAdminAction: false,
      },
      {
        id: genId('S'),
        userId: 'u3',
        userName: 'Rohan Mehta',
        userRole: 'viewer',
        device: 'Tablet — Chrome',
        cameraId: 'cam2',
        cameraName: 'Corridor',
        accessType: 'View',
        startTime: new Date().toISOString(),
        duration: 0,
        isAdminAction: false,
      },
    ];
    setState((s) => ({
      ...s,
      sessions: [...newSessions, ...s.sessions],
      cameras: s.cameras.map((c) => ({
        ...c,
        currentViewers: c.id === 'cam1' ? 1 : c.id === 'cam4' ? 1 : c.id === 'cam2' ? 1 : c.currentViewers,
      })),
      auditLogs: newSessions.map((sess): AuditLog => ({
        id: genId('AL'),
        timestamp: new Date().toISOString(),
        actor: sess.userName,
        role: sess.userRole,
        action: 'camera_session_start' as AuditAction,
        resource: `${sess.cameraName} Camera`,
        result: 'success' as const,
        device: sess.device,
      })).concat(s.auditLogs),
    }));
    addToast({ title: 'Simulated Multiple Viewers', message: '3 active camera sessions started — all logged', severity: 'info' });
  }, [addToast]);

  const startCameraSession = useCallback((cameraId: string) => {
    if (!currentUser) return;
    const camera = state.cameras.find((c) => c.id === cameraId);
    if (!camera) return;
    const session: CameraSession = {
      id: genId('S'),
      userId: currentUser.id,
      userName: currentUser.fullName,
      userRole: currentUser.role,
      device: getDevice(),
      cameraId,
      cameraName: camera.name,
      accessType: currentUser.role === 'admin' ? 'Full Control' : currentUser.role === 'security_officer' ? 'Monitor' : 'View',
      startTime: new Date().toISOString(),
      duration: 0,
      isAdminAction: currentUser.role === 'admin',
    };
    setState((s) => ({
      ...s,
      sessions: [session, ...s.sessions],
      cameras: s.cameras.map((c) => (c.id === cameraId ? { ...c, currentViewers: c.currentViewers + 1 } : c)),
      auditLogs: [{
        id: genId('AL'),
        timestamp: new Date().toISOString(),
        actor: currentUser.fullName,
        role: currentUser.role,
        action: 'camera_session_start',
        resource: `${camera.name} Camera`,
        result: 'success',
        device: getDevice(),
      }, ...s.auditLogs],
    }));
  }, [currentUser, state.cameras]);

  const endCameraSession = useCallback((sessionId: string) => {
    setState((s) => {
      const session = s.sessions.find((sess) => sess.id === sessionId);
      if (!session) return s;
      const duration = Math.round((Date.now() - new Date(session.startTime).getTime()) / 1000);
      return {
        ...s,
        sessions: s.sessions.map((sess) =>
          sess.id === sessionId ? { ...sess, endTime: new Date().toISOString(), duration } : sess
        ),
        cameras: s.cameras.map((c) =>
          c.id === session.cameraId ? { ...c, currentViewers: Math.max(0, c.currentViewers - 1) } : c
        ),
        auditLogs: [{
          id: genId('AL'),
          timestamp: new Date().toISOString(),
          actor: session.userName,
          role: session.userRole,
          action: 'camera_session_end',
          resource: `${session.cameraName} Camera`,
          result: 'success',
          device: session.device,
        }, ...s.auditLogs],
      };
    });
  }, []);

  // Security score calculation
  const offlineCameraCount = state.cameras.filter((c) => c.status === 'offline' || c.status === 'disabled' || c.status === 'tamper_detected').length;
  const totalCameras = state.cameras.length;
  const uptimeAvg = state.cameras.reduce((sum, c) => sum + c.uptime, 0) / totalCameras;
  const unresolvedIncidents = state.incidents.filter((i) => i.status !== 'resolved').length;
  const unauthorizedAttempts = state.auditLogs.filter((l) => l.action === 'unauthorized_access_attempt').length;
  const securityScore = Math.max(0, Math.min(100, Math.round(
    uptimeAvg * 0.3 +
    (100 - (offlineCameraCount / totalCameras) * 100) * 0.25 +
    (100 - Math.min(unresolvedIncidents * 5, 100)) * 0.2 +
    (100 - Math.min(unauthorizedAttempts * 3, 100)) * 0.15 +
    (state.privacySettings.auditLogging ? 10 : 0)
  )));

  const value: AppContextType = {
    ...state,
    currentUser,
    login,
    signup,
    logout,
    addToast,
    removeToast,
    markNotificationRead,
    markAllNotificationsRead,
    addAuditLog,
    updateCameraStatus,
    restoreCamera,
    acknowledgeAlert,
    resolveAlert,
    updateIncidentStatus,
    accessEvidence,
    updatePermission,
    updatePrivacySettings,
    updateAlertSettings,
    updateEmergencyContacts,
    triggerDemoEvent,
    sendDemoSMS,
    sendDemoEmail,
    testAlert,
    simulateUnauthorizedAccess,
    simulateMultipleViewers,
    startCameraSession,
    endCameraSession,
    securityScore,
    offlineCameraCount,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
