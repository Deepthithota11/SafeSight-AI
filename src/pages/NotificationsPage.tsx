import { useState } from 'react';
import { Bell, CheckCheck, AlertTriangle, Info, CheckCircle2, XCircle, BellOff } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Card, Badge } from '@/components/ui/Badge';
import { PageHeader, EmptyState } from '@/components/layout/DashboardLayout';
import type { NotificationSeverity, NotificationType } from '@/types';

const severityConfig: Record<NotificationSeverity, { icon: typeof Bell; color: string; bg: string; text: string }> = {
  critical: { icon: XCircle, color: 'text-red-600', bg: 'bg-red-50', text: 'Critical' },
  warning: { icon: AlertTriangle, color: 'text-amber-600', bg: 'bg-amber-50', text: 'Warning' },
  info: { icon: Info, color: 'text-blue-600', bg: 'bg-blue-50', text: 'Info' },
  success: { icon: CheckCircle2, color: 'text-green-600', bg: 'bg-green-50', text: 'Success' },
};

const typeLabels: Record<NotificationType, string> = {
  high_risk_event: 'High Risk Event',
  demo_sms: 'Demo SMS',
  demo_email: 'Demo Email',
  camera_offline: 'Camera Offline',
  camera_restored: 'Camera Restored',
  unauthorized_camera_access: 'Unauthorized Camera Access',
  admin_action: 'Admin Action',
  incident_created: 'Incident Created',
  notification_failure: 'Notification Failure',
};

export function NotificationsPage() {
  const { notifications, markNotificationRead, markAllNotificationsRead } = useApp();
  const [filter, setFilter] = useState<NotificationType | 'all'>('all');

  const filtered = filter === 'all' ? notifications : notifications.filter((n) => n.type === filter);
  const unreadCount = notifications.filter((n) => !n.read).length;
  const types = Array.from(new Set(notifications.map((n) => n.type)));

  return (
    <div>
      <PageHeader
        title="Notification Center"
        subtitle={`${unreadCount} unread of ${notifications.length} total notifications`}
        action={unreadCount > 0 ? (
          <button onClick={markAllNotificationsRead} className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors">
            <CheckCheck size={16} /> Mark All Read
          </button>
        ) : undefined}
      />

      {/* Filter tabs */}
      <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-1">
        <button
          onClick={() => setFilter('all')}
          className={`px-4 py-2 text-xs font-medium rounded-lg transition-colors shrink-0 ${
            filter === 'all' ? 'bg-blue-600 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          All ({notifications.length})
        </button>
        {types.map((t) => (
          <button
            key={t}
            onClick={() => setFilter(t)}
            className={`px-4 py-2 text-xs font-medium rounded-lg transition-colors shrink-0 ${
              filter === t ? 'bg-blue-600 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {typeLabels[t]} ({notifications.filter((n) => n.type === t).length})
          </button>
        ))}
      </div>

      <Card>
        {filtered.length === 0 ? (
          <EmptyState icon={<BellOff size={32} />} title="No notifications" message="No notifications match the selected filter" />
        ) : (
          <div className="divide-y divide-slate-50">
            {filtered.map((n) => {
              const config = severityConfig[n.severity];
              const Icon = config.icon;
              return (
                <div
                  key={n.id}
                  className={`flex items-start gap-3 p-4 hover:bg-slate-50 transition-colors cursor-pointer ${!n.read ? 'bg-blue-50/30' : ''}`}
                  onClick={() => markNotificationRead(n.id)}
                >
                  <div className={`w-10 h-10 rounded-xl ${config.bg} flex items-center justify-center shrink-0`}>
                    <Icon size={18} className={config.color} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-slate-800">{n.title}</p>
                      {!n.read && <span className="w-2 h-2 rounded-full bg-blue-500" />}
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5">{n.message}</p>
                    <div className="flex items-center gap-3 mt-1.5">
                      <span className="text-xs text-slate-400">{new Date(n.timestamp).toLocaleString('en-IN', { hour12: false })}</span>
                      <Badge color={n.severity === 'critical' ? 'red' : n.severity === 'warning' ? 'yellow' : n.severity === 'success' ? 'green' : 'blue'}>
                        {config.text}
                      </Badge>
                      {n.cameraName && <span className="text-xs text-slate-400">{n.cameraName}</span>}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}
