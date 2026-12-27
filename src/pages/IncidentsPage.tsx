import { useState } from 'react';
import { ShieldAlert, User, Clock, FileText, ChevronRight } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Card, CardHeader, Badge, incidentStatusBadge, riskScoreColor, riskScoreBg } from '@/components/ui/Badge';
import { PageHeader, EmptyState } from '@/components/layout/DashboardLayout';
import { Modal } from '@/components/ui/Modal';
import type { Incident, IncidentStatus } from '@/types';

export function IncidentsPage() {
  const { incidents, updateIncidentStatus, users } = useApp();
  const [selected, setSelected] = useState<Incident | null>(null);
  const [notes, setNotes] = useState('');
  const [assignTo, setAssignTo] = useState('');

  const currentIncident = selected ? incidents.find((i) => i.id === selected.id) || selected : null;
  const officers = users.filter((u) => u.role === 'security_officer');

  const handleStatusChange = (status: IncidentStatus) => {
    if (!currentIncident) return;
    updateIncidentStatus(currentIncident.id, status, notes);
    setNotes('');
  };

  const lifecycleSteps: IncidentStatus[] = ['detected', 'investigating', 'acknowledged', 'resolved'];

  return (
    <div>
      <PageHeader title="Incidents" subtitle="Track and manage security incidents from detection to resolution" />

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        {lifecycleSteps.map((step) => {
          const count = incidents.filter((i) => i.status === step).length;
          const sb = incidentStatusBadge(step);
          return (
            <Card key={step} className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-slate-800">{count}</p>
                  <p className="text-xs text-slate-500 capitalize mt-0.5">{step}</p>
                </div>
                <Badge color={sb.color}>{sb.label}</Badge>
              </div>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader title="All Incidents" subtitle={`${incidents.length} total incidents`} icon={<ShieldAlert size={18} />} />
        {incidents.length === 0 ? (
          <EmptyState icon={<ShieldAlert size={32} />} title="No incidents" message="No security incidents to display" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="text-left text-xs font-medium text-slate-500 px-5 py-3">ID</th>
                  <th className="text-left text-xs font-medium text-slate-500 px-3 py-3">Camera</th>
                  <th className="text-left text-xs font-medium text-slate-500 px-3 py-3">Event</th>
                  <th className="text-left text-xs font-medium text-slate-500 px-3 py-3">Risk</th>
                  <th className="text-left text-xs font-medium text-slate-500 px-3 py-3">Assigned</th>
                  <th className="text-left text-xs font-medium text-slate-500 px-3 py-3">Status</th>
                  <th className="text-right text-xs font-medium text-slate-500 px-5 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {incidents.map((inc) => {
                  const sb = incidentStatusBadge(inc.status);
                  return (
                    <tr key={inc.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors cursor-pointer" onClick={() => setSelected(inc)}>
                      <td className="px-5 py-3 text-sm font-mono text-slate-600">{inc.id}</td>
                      <td className="px-3 py-3 text-sm font-medium text-slate-700">{inc.cameraName}</td>
                      <td className="px-3 py-3 text-sm text-slate-600">{inc.event}</td>
                      <td className="px-3 py-3">
                        <span className={`text-sm font-bold ${riskScoreColor(inc.riskScore)}`}>{inc.riskScore}/100</span>
                      </td>
                      <td className="px-3 py-3 text-sm text-slate-600">{inc.assignedOfficer}</td>
                      <td className="px-3 py-3"><Badge color={sb.color}>{sb.label}</Badge></td>
                      <td className="px-5 py-3 text-right"><ChevronRight size={16} className="text-slate-400" /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {currentIncident && (
        <Modal open={!!currentIncident} onClose={() => setSelected(null)} title={`Incident ${currentIncident.id}`} subtitle={currentIncident.event} maxWidth="max-w-2xl">
          <div className="space-y-5">
            {/* Lifecycle */}
            <div>
              <h4 className="text-xs font-semibold text-slate-600 mb-3">INCIDENT LIFECYCLE</h4>
              <div className="flex items-center gap-2">
                {lifecycleSteps.map((step, idx) => {
                  const currentIdx = lifecycleSteps.indexOf(currentIncident.status);
                  const isDone = idx <= currentIdx;
                  const isCurrent = idx === currentIdx;
                  return (
                    <div key={step} className="flex items-center flex-1">
                      <div className={`flex flex-col items-center gap-1 flex-1`}>
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                          isDone ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-400'
                        } ${isCurrent ? 'ring-2 ring-blue-300' : ''}`}>
                          {idx + 1}
                        </div>
                        <span className={`text-xs capitalize ${isDone ? 'text-slate-700 font-medium' : 'text-slate-400'}`}>{step}</span>
                      </div>
                      {idx < lifecycleSteps.length - 1 && <div className={`h-0.5 flex-1 ${idx < currentIdx ? 'bg-blue-600' : 'bg-slate-200'}`} />}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Details */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-xs text-slate-500">Camera</p>
                <p className="text-sm font-semibold text-slate-700 mt-0.5">{currentIncident.cameraName}</p>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-xs text-slate-500">Risk Score</p>
                <p className={`text-sm font-bold mt-0.5 ${riskScoreColor(currentIncident.riskScore)}`}>{currentIncident.riskScore}/100</p>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-xs text-slate-500">Confidence</p>
                <p className="text-sm font-semibold text-slate-700 mt-0.5">{currentIncident.confidence}%</p>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-xs text-slate-500">Evidence ID</p>
                <p className="text-sm font-semibold text-slate-700 mt-0.5">{currentIncident.evidenceId}</p>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-xs text-slate-500">Assigned Officer</p>
                <p className="text-sm font-semibold text-slate-700 mt-0.5">{currentIncident.assignedOfficer}</p>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-xs text-slate-500">Timestamp</p>
                <p className="text-sm font-semibold text-slate-700 mt-0.5">{new Date(currentIncident.timestamp).toLocaleString('en-IN', { hour12: false })}</p>
              </div>
            </div>

            {/* History */}
            <div>
              <h4 className="text-xs font-semibold text-slate-600 mb-3">INCIDENT HISTORY</h4>
              <div className="space-y-2">
                {currentIncident.history.map((h, idx) => (
                  <div key={idx} className="flex items-start gap-3 p-3 bg-slate-50 rounded-lg">
                    <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
                      <User size={14} className="text-blue-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-slate-700"><span className="font-medium">{h.actor}</span> — {h.action}</p>
                      {h.notes && <p className="text-xs text-slate-500 mt-0.5">{h.notes}</p>}
                      <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1"><Clock size={11} /> {new Date(h.timestamp).toLocaleString('en-IN', { hour12: false })}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Resolution notes */}
            <div>
              <label className="text-xs font-medium text-slate-600 mb-1.5 block">Add Resolution Notes</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={2}
                className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400"
                placeholder="Add notes about this action..."
              />
            </div>

            {/* Actions */}
            <div className="flex flex-wrap gap-2">
              {currentIncident.status === 'detected' && (
                <button onClick={() => handleStatusChange('investigating')} className="px-4 py-2 text-sm font-medium text-amber-700 bg-amber-50 hover:bg-amber-100 rounded-lg transition-colors">
                  Start Investigating
                </button>
              )}
              {currentIncident.status === 'investigating' && (
                <button onClick={() => handleStatusChange('acknowledged')} className="px-4 py-2 text-sm font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors">
                  Acknowledge
                </button>
              )}
              {currentIncident.status !== 'resolved' && (
                <button onClick={() => handleStatusChange('resolved')} className="px-4 py-2 text-sm font-medium text-green-700 bg-green-50 hover:bg-green-100 rounded-lg transition-colors">
                  Resolve
                </button>
              )}
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
