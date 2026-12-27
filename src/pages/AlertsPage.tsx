import { useState } from 'react';
import { AlertTriangle, CheckCircle2, Eye, Filter, Bell } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Card, CardHeader, Badge, alertStatusBadge, riskLevelBadge, riskScoreColor, riskScoreBg } from '@/components/ui/Badge';
import { PageHeader, EmptyState } from '@/components/layout/DashboardLayout';
import type { AlertStatus } from '@/types';

export function AlertsPage() {
  const { alerts, acknowledgeAlert, resolveAlert } = useApp();
  const [filter, setFilter] = useState<AlertStatus | 'all'>('all');

  const filtered = filter === 'all' ? alerts : alerts.filter((a) => a.status === filter);

  return (
    <div>
      <PageHeader title="Alerts" subtitle="AI-generated security alerts with risk classification" />

      {/* Filter tabs */}
      <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-1">
        {(['all', 'new', 'acknowledged', 'investigating', 'resolved'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 text-xs font-medium rounded-lg transition-colors capitalize ${
              filter === f ? 'bg-blue-600 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {f === 'all' ? 'All Alerts' : f} {f !== 'all' && `(${alerts.filter((a) => a.status === f).length})`}
          </button>
        ))}
      </div>

      <Card>
        {filtered.length === 0 ? (
          <EmptyState icon={<Bell size={32} />} title="No alerts found" message="No alerts match the selected filter" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="text-left text-xs font-medium text-slate-500 px-5 py-3">Alert ID</th>
                  <th className="text-left text-xs font-medium text-slate-500 px-3 py-3">Camera</th>
                  <th className="text-left text-xs font-medium text-slate-500 px-3 py-3">Event</th>
                  <th className="text-left text-xs font-medium text-slate-500 px-3 py-3">Risk</th>
                  <th className="text-left text-xs font-medium text-slate-500 px-3 py-3">Confidence</th>
                  <th className="text-left text-xs font-medium text-slate-500 px-3 py-3">Time</th>
                  <th className="text-left text-xs font-medium text-slate-500 px-3 py-3">Status</th>
                  <th className="text-right text-xs font-medium text-slate-500 px-5 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((a) => {
                  const status = alertStatusBadge(a.status);
                  const risk = riskLevelBadge(a.riskLevel);
                  return (
                    <tr key={a.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                      <td className="px-5 py-3 text-sm font-mono text-slate-600">{a.id}</td>
                      <td className="px-3 py-3 text-sm font-medium text-slate-700">{a.cameraName}</td>
                      <td className="px-3 py-3 text-sm text-slate-600">{a.event}</td>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-2">
                          <span className={`text-sm font-bold ${riskScoreColor(a.riskScore)}`}>{a.riskScore}</span>
                          <Badge color={risk.color}>{risk.label}</Badge>
                        </div>
                      </td>
                      <td className="px-3 py-3 text-sm text-slate-600">{a.confidence}%</td>
                      <td className="px-3 py-3 text-xs text-slate-500">{new Date(a.timestamp).toLocaleString('en-IN', { hour12: false })}</td>
                      <td className="px-3 py-3"><Badge color={status.color}>{status.label}</Badge></td>
                      <td className="px-5 py-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {a.status === 'new' && (
                            <button onClick={() => acknowledgeAlert(a.id)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Acknowledge">
                              <CheckCircle2 size={16} />
                            </button>
                          )}
                          {a.status !== 'resolved' && (
                            <button onClick={() => resolveAlert(a.id)} className="p-1.5 text-green-600 hover:bg-green-50 rounded-lg transition-colors" title="Resolve">
                              <CheckCircle2 size={16} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
