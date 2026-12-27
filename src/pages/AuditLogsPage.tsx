import { useState } from 'react';
import { ScrollText, Filter, Download, Lock } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Card, CardHeader, Badge } from '@/components/ui/Badge';
import { PageHeader, EmptyState } from '@/components/layout/DashboardLayout';
import type { AuditAction } from '@/types';

const actionLabels: Record<AuditAction, string> = {
  login: 'Login',
  logout: 'Logout',
  camera_viewed: 'Camera Viewed',
  camera_session_start: 'Camera Session Start',
  camera_session_end: 'Camera Session End',
  camera_disabled: 'Camera Disabled',
  camera_restored: 'Camera Restored',
  permission_granted: 'Permission Granted',
  permission_revoked: 'Permission Revoked',
  ai_setting_changed: 'AI Setting Changed',
  privacy_setting_changed: 'Privacy Setting Changed',
  alert_generated: 'Alert Generated',
  incident_acknowledged: 'Incident Acknowledged',
  incident_resolved: 'Incident Resolved',
  evidence_accessed: 'Evidence Accessed',
  unauthorized_access_attempt: 'Unauthorized Access Attempt',
  admin_action: 'Admin Action',
  demo_sms: 'Demo SMS',
  demo_email: 'Demo Email',
  camera_connection_failure: 'Camera Connection Failure',
  notification_failure: 'Notification Failure',
  signup: 'Signup',
  password_reset: 'Password Reset',
};

export function AuditLogsPage() {
  const { auditLogs } = useApp();
  const [filter, setFilter] = useState<AuditAction | 'all'>('all');
  const [resultFilter, setResultFilter] = useState<'all' | 'success' | 'failure'>('all');

  const filtered = auditLogs.filter((l) => {
    if (filter !== 'all' && l.action !== filter) return false;
    if (resultFilter !== 'all' && l.result !== resultFilter) return false;
    return true;
  });

  const actionTypes = Array.from(new Set(auditLogs.map((l) => l.action)));

  return (
    <div>
      <PageHeader title="Audit Logs" subtitle="Complete, immutable record of all security actions and access attempts" />

      {/* Warning about immutability */}
      <div className="mb-6 p-4 bg-slate-50 border border-slate-200 rounded-2xl flex items-center gap-3">
        <Lock size={20} className="text-slate-600" />
        <div>
          <p className="text-sm font-semibold text-slate-700">Audit logs are immutable</p>
          <p className="text-xs text-slate-500">No casual edit or delete controls. Audit history must remain according to audit policy.</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2 mb-6">
        <div className="flex items-center gap-2">
          <Filter size={16} className="text-slate-400" />
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as AuditAction | 'all')}
            className="text-xs px-3 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-100"
          >
            <option value="all">All Actions</option>
            {actionTypes.map((a) => (
              <option key={a} value={a}>{actionLabels[a]}</option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-1">
          {(['all', 'success', 'failure'] as const).map((r) => (
            <button
              key={r}
              onClick={() => setResultFilter(r)}
              className={`px-3 py-2 text-xs font-medium rounded-lg transition-colors capitalize ${
                resultFilter === r ? 'bg-blue-600 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <Card>
        <CardHeader title="Audit Trail" subtitle={`${filtered.length} entries`} icon={<ScrollText size={18} />} />
        {filtered.length === 0 ? (
          <EmptyState icon={<ScrollText size={32} />} title="No audit entries" message="No audit logs match the selected filter" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="text-left text-xs font-medium text-slate-500 px-5 py-3">Timestamp</th>
                  <th className="text-left text-xs font-medium text-slate-500 px-3 py-3">Actor</th>
                  <th className="text-left text-xs font-medium text-slate-500 px-3 py-3">Role</th>
                  <th className="text-left text-xs font-medium text-slate-500 px-3 py-3">Action</th>
                  <th className="text-left text-xs font-medium text-slate-500 px-3 py-3">Resource</th>
                  <th className="text-left text-xs font-medium text-slate-500 px-3 py-3">Result</th>
                  <th className="text-left text-xs font-medium text-slate-500 px-5 py-3">Device</th>
                </tr>
              </thead>
              <tbody>
                {filtered.slice(0, 100).map((log) => (
                  <tr key={log.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                    <td className="px-5 py-3 text-xs text-slate-500 font-mono">{new Date(log.timestamp).toLocaleString('en-IN', { hour12: false })}</td>
                    <td className="px-3 py-3 text-sm font-medium text-slate-700">{log.actor}</td>
                    <td className="px-3 py-3 text-xs text-slate-500 capitalize">{log.role.replace('_', ' ')}</td>
                    <td className="px-3 py-3 text-xs text-slate-600">{actionLabels[log.action] || log.action}</td>
                    <td className="px-3 py-3 text-xs text-slate-600">{log.resource}</td>
                    <td className="px-3 py-3"><Badge color={log.result === 'success' ? 'green' : 'red'}>{log.result}</Badge></td>
                    <td className="px-5 py-3 text-xs text-slate-500">{log.device || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
