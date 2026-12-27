import { useState } from 'react';
import { FileSearch, Lock, Eye, Clock, Download, Film, Image as ImageIcon, ShieldCheck } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Card, CardHeader, Badge, riskScoreColor, riskScoreBg } from '@/components/ui/Badge';
import { PageHeader, EmptyState } from '@/components/layout/DashboardLayout';
import { Modal } from '@/components/ui/Modal';
import type { Evidence as EvidenceType } from '@/types';

function EvidenceThumbnail({ camera, event }: { camera: string; event: string }) {
  const colors: Record<string, string> = {
    warehouse: 'from-slate-700 to-slate-900',
    retail: 'from-blue-800 to-blue-950',
    emergency: 'from-red-800 to-red-950',
  };
  const key = camera.toLowerCase().replace(/\s/g, '-');
  const gradient = colors[key] || 'from-slate-700 to-slate-900';

  return (
    <div className={`relative h-32 rounded-lg bg-gradient-to-br ${gradient} overflow-hidden flex items-center justify-center`}>
      <div className="absolute inset-0 opacity-20">
        <div className="absolute top-0 left-0 right-0 h-0.5 bg-white/30 animate-scan-line" />
      </div>
      <div className="text-center text-white">
        <ImageIcon size={28} className="mx-auto opacity-50" />
        <p className="text-xs mt-2 opacity-70 font-mono">DEMO EVIDENCE</p>
        <p className="text-[10px] opacity-50">{event}</p>
      </div>
      <div className="absolute top-2 right-2">
        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-red-500/80 text-white">CAPTURED</span>
      </div>
    </div>
  );
}

export function EvidencePage() {
  const { evidence, accessEvidence, currentUser } = useApp();
  const [selected, setSelected] = useState<EvidenceType | null>(null);
  const [accessed, setAccessed] = useState(false);

  const handleAccess = (ev: EvidenceType) => {
    setSelected(ev);
    setAccessed(false);
  };

  const handleConfirmAccess = () => {
    if (!selected) return;
    accessEvidence(selected.id);
    setAccessed(true);
  };

  return (
    <div>
      <PageHeader title="Evidence Center" subtitle="Secure, access-controlled evidence for significant security events" />

      <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-2xl flex items-center gap-3">
        <ShieldCheck size={20} className="text-green-600" />
        <div>
          <p className="text-sm font-semibold text-green-800">Authorized Evidence Access Only</p>
          <p className="text-xs text-green-600">Every evidence access is logged in the audit trail. Evidence is only captured for significant/high-risk events.</p>
        </div>
      </div>

      {evidence.length === 0 ? (
        <Card>
          <EmptyState icon={<FileSearch size={32} />} title="No evidence" message="No evidence has been captured. Evidence is only stored for high-risk events." />
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {evidence.map((ev) => (
            <Card key={ev.id} className="overflow-hidden">
              <div className="p-4">
                <EvidenceThumbnail camera={ev.cameraName} event={ev.event} />
                <div className="mt-3">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="text-sm font-semibold text-slate-800">{ev.id}</p>
                      <p className="text-xs text-slate-500">{ev.cameraName} • {ev.event}</p>
                    </div>
                    <Badge color={ev.riskScore > 70 ? 'red' : 'yellow'}>{ev.riskScore > 70 ? 'High Risk' : 'Monitor'}</Badge>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-slate-500 mb-3">
                    <span className={`font-bold ${riskScoreColor(ev.riskScore)}`}>Risk: {ev.riskScore}/100</span>
                    <span>Conf: {ev.confidence}%</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-400 mb-3">
                    <Clock size={12} /> {new Date(ev.timestamp).toLocaleString('en-IN', { hour12: false })}
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => handleAccess(ev)} className="flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors">
                      <Lock size={14} /> Request Access
                    </button>
                    {ev.clipAvailable && (
                      <span className="flex items-center gap-1 px-2 py-2 text-xs text-slate-500 bg-slate-50 rounded-lg">
                        <Film size={14} /> Clip
                      </span>
                    )}
                  </div>
                  {ev.accessedBy.length > 0 && (
                    <p className="text-xs text-slate-400 mt-2">Accessed by: {ev.accessedBy.join(', ')}</p>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {selected && (
        <Modal open={!!selected} onClose={() => setSelected(null)} title={`Evidence ${selected.id}`} subtitle="Secure evidence access" maxWidth="max-w-2xl">
          {!accessed ? (
            <div className="space-y-4">
              <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Lock size={18} className="text-amber-600" />
                  <p className="text-sm font-semibold text-amber-800">Authorization Required</p>
                </div>
                <p className="text-xs text-amber-700">You are about to access secure evidence. This action will be logged in the audit trail with your name, role, device, and timestamp.</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-slate-50 rounded-lg">
                  <p className="text-xs text-slate-500">Evidence ID</p>
                  <p className="text-sm font-semibold text-slate-700">{selected.id}</p>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg">
                  <p className="text-xs text-slate-500">Camera</p>
                  <p className="text-sm font-semibold text-slate-700">{selected.cameraName}</p>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg">
                  <p className="text-xs text-slate-500">Event</p>
                  <p className="text-sm font-semibold text-slate-700">{selected.event}</p>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg">
                  <p className="text-xs text-slate-500">Risk Score</p>
                  <p className={`text-sm font-bold ${riskScoreColor(selected.riskScore)}`}>{selected.riskScore}/100</p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Eye size={14} /> Requesting access as: <span className="font-semibold text-slate-700">{currentUser?.fullName}</span> ({currentUser?.role})
              </div>
              <button onClick={handleConfirmAccess} className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg transition-colors">
                Confirm & Access Evidence
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="p-3 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2">
                <ShieldCheck size={18} className="text-green-600" />
                <p className="text-sm font-semibold text-green-800">Access Granted — Audit Log Updated</p>
              </div>
              <EvidenceThumbnail camera={selected.cameraName} event={selected.event} />
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="p-3 bg-slate-50 rounded-lg">
                  <p className="text-xs text-slate-500">Evidence ID</p>
                  <p className="text-sm font-semibold text-slate-700">{selected.id}</p>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg">
                  <p className="text-xs text-slate-500">Camera</p>
                  <p className="text-sm font-semibold text-slate-700">{selected.cameraName}</p>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg">
                  <p className="text-xs text-slate-500">Risk Score</p>
                  <p className={`text-sm font-bold ${riskScoreColor(selected.riskScore)}`}>{selected.riskScore}/100</p>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg">
                  <p className="text-xs text-slate-500">Confidence</p>
                  <p className="text-sm font-semibold text-slate-700">{selected.confidence}%</p>
                </div>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-xs text-slate-500 mb-1">Timestamp</p>
                <p className="text-sm text-slate-700">{new Date(selected.timestamp).toLocaleString('en-IN')}</p>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-xs text-slate-500 mb-2">Accessed By</p>
                <div className="flex flex-wrap gap-1.5">
                  {selected.accessedBy.map((a, i) => (
                    <Badge key={i} color="blue">{a}</Badge>
                  ))}
                </div>
              </div>
              <p className="text-xs text-slate-400 text-center">This is demo evidence — a simulated snapshot from demo camera footage. Real CCTV integration can be added later.</p>
            </div>
          )}
        </Modal>
      )}
    </div>
  );
}
