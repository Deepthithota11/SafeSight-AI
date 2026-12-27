import { type ReactNode } from 'react';
import { type CameraStatus, type AIStatus, type AlertStatus, type IncidentStatus, type RiskLevel, type AccessLevel } from '@/types';

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`bg-white rounded-2xl border border-slate-200 shadow-sm ${className}`}>
      {children}
    </div>
  );
}

export function CardHeader({ title, subtitle, icon, action }: { title: string; subtitle?: string; icon?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
      <div className="flex items-center gap-3">
        {icon && <div className="text-blue-600">{icon}</div>}
        <div>
          <h3 className="text-sm font-semibold text-slate-800">{title}</h3>
          {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
        </div>
      </div>
      {action}
    </div>
  );
}

const badgeColors: Record<string, string> = {
  green: 'bg-green-50 text-green-700 border-green-200',
  red: 'bg-red-50 text-red-700 border-red-200',
  yellow: 'bg-amber-50 text-amber-700 border-amber-200',
  blue: 'bg-blue-50 text-blue-700 border-blue-200',
  gray: 'bg-slate-50 text-slate-600 border-slate-200',
  purple: 'bg-purple-50 text-purple-700 border-purple-200',
};

export function Badge({ children, color = 'gray' }: { children: ReactNode; color?: keyof typeof badgeColors }) {
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border ${badgeColors[color]}`}>
      {children}
    </span>
  );
}

export function cameraStatusBadge(status: CameraStatus): { label: string; color: keyof typeof badgeColors } {
  const map: Record<CameraStatus, { label: string; color: keyof typeof badgeColors }> = {
    protected: { label: 'Protected', color: 'green' },
    connection_issue: { label: 'Connection Issue', color: 'yellow' },
    disabled: { label: 'Disabled', color: 'gray' },
    tamper_detected: { label: 'Tamper Detected', color: 'red' },
    offline: { label: 'Offline', color: 'red' },
    ai_paused: { label: 'AI Paused', color: 'yellow' },
  };
  return map[status];
}

export function aiStatusBadge(status: AIStatus): { label: string; color: keyof typeof badgeColors } {
  const map: Record<AIStatus, { label: string; color: keyof typeof badgeColors }> = {
    active: { label: 'AI Active', color: 'green' },
    monitoring: { label: 'AI Monitoring', color: 'yellow' },
    paused: { label: 'AI Paused', color: 'gray' },
    unavailable: { label: 'AI Unavailable', color: 'red' },
    high_risk: { label: 'High Risk', color: 'red' },
  };
  return map[status];
}

export function alertStatusBadge(status: AlertStatus): { label: string; color: keyof typeof badgeColors } {
  const map: Record<AlertStatus, { label: string; color: keyof typeof badgeColors }> = {
    new: { label: 'New', color: 'red' },
    acknowledged: { label: 'Acknowledged', color: 'blue' },
    investigating: { label: 'Investigating', color: 'yellow' },
    resolved: { label: 'Resolved', color: 'green' },
  };
  return map[status];
}

export function incidentStatusBadge(status: IncidentStatus): { label: string; color: keyof typeof badgeColors } {
  const map: Record<IncidentStatus, { label: string; color: keyof typeof badgeColors }> = {
    detected: { label: 'Detected', color: 'red' },
    investigating: { label: 'Investigating', color: 'yellow' },
    acknowledged: { label: 'Acknowledged', color: 'blue' },
    resolved: { label: 'Resolved', color: 'green' },
  };
  return map[status];
}

export function riskLevelBadge(level: RiskLevel): { label: string; color: keyof typeof badgeColors } {
  const map: Record<RiskLevel, { label: string; color: keyof typeof badgeColors }> = {
    normal: { label: 'Normal', color: 'green' },
    monitor: { label: 'Monitor', color: 'yellow' },
    high_risk: { label: 'High Risk', color: 'red' },
  };
  return map[level];
}

export function accessLevelBadge(level: AccessLevel): { label: string; color: keyof typeof badgeColors } {
  const map: Record<AccessLevel, { label: string; color: keyof typeof badgeColors }> = {
    full_control: { label: 'Full Control', color: 'red' },
    monitor_only: { label: 'Monitor Only', color: 'yellow' },
    view_only: { label: 'View Only', color: 'blue' },
    no_access: { label: 'No Access', color: 'gray' },
  };
  return map[level];
}

export function riskScoreColor(score: number): string {
  if (score <= 30) return 'text-green-600';
  if (score <= 70) return 'text-amber-600';
  return 'text-red-600';
}

export function riskScoreBg(score: number): string {
  if (score <= 30) return 'bg-green-500';
  if (score <= 70) return 'bg-amber-500';
  return 'bg-red-500';
}
