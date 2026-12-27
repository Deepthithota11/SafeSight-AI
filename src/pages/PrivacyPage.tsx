import { ShieldCheck, Eye, UserX, Database, Clock, Lock, ScrollText, FileLock, ScanFace, Users } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Card, CardHeader, Badge } from '@/components/ui/Badge';
import { PageHeader } from '@/components/layout/DashboardLayout';
import type { PrivacySettings as PS } from '@/types';

export function PrivacyPage() {
  const { privacySettings, updatePrivacySettings, currentUser } = useApp();

  const settings: { key: keyof PS; label: string; desc: string; defaultOff: boolean }[] = [
    { key: 'faceRecognition', label: 'Face Recognition', desc: 'Identify individuals by facial features', defaultOff: true },
    { key: 'facialIdentification', label: 'Facial Identification', desc: 'Match faces against databases', defaultOff: true },
    { key: 'personTracking', label: 'Unnecessary Person Tracking', desc: 'Track individuals across cameras', defaultOff: true },
    { key: 'personalProfiling', label: 'Personal Profiling', desc: 'Build profiles of individuals', defaultOff: true },
    { key: 'eventFocusedAnalysis', label: 'Event-Focused Analysis', desc: 'Analyze only significant security events', defaultOff: false },
    { key: 'evidenceCapture', label: 'Evidence Capture for Significant Events', desc: 'Capture evidence only for high-risk events', defaultOff: false },
    { key: 'authorizedEvidenceAccess', label: 'Authorized Evidence Access', desc: 'Restrict evidence to authorized users only', defaultOff: false },
    { key: 'auditLogging', label: 'Audit Logging', desc: 'Log all actions and access attempts', defaultOff: false },
    { key: 'configurableRetention', label: 'Configurable Retention', desc: 'Automatically expire evidence based on retention policy', defaultOff: false },
  ];

  const cards = [
    { icon: ScanFace, title: 'Face Recognition', status: privacySettings.faceRecognition ? 'ON' : 'OFF', color: privacySettings.faceRecognition ? 'red' : 'green' as const },
    { icon: Users, title: 'Person Tracking', status: privacySettings.personTracking ? 'ON' : 'OFF', color: privacySettings.personTracking ? 'red' : 'green' as const },
    { icon: Database, title: 'Data Minimization', status: 'ACTIVE', color: 'green' as const },
    { icon: Clock, title: 'Evidence Retention', status: `${privacySettings.retentionDays} days`, color: 'blue' as const },
    { icon: Lock, title: 'Authorized Access', status: privacySettings.authorizedEvidenceAccess ? 'ON' : 'OFF', color: privacySettings.authorizedEvidenceAccess ? 'green' : 'red' as const },
    { icon: ScrollText, title: 'Audit Logging', status: privacySettings.auditLogging ? 'ON' : 'OFF', color: privacySettings.auditLogging ? 'green' : 'red' as const },
  ];

  const retentionOptions: PS['retentionDays'][] = [1, 7, 30, 90];

  return (
    <div>
      <PageHeader title="Privacy Center" subtitle="AI watches for safety, not for people." />

      {/* Main message */}
      <div className="mb-6 p-6 bg-gradient-to-br from-blue-600 to-blue-800 rounded-2xl text-white">
        <div className="flex items-center gap-3 mb-3">
          <ShieldCheck size={28} />
          <h2 className="text-lg font-bold">AI watches for safety, not for people.</h2>
        </div>
        <p className="text-blue-100 text-sm leading-relaxed">
          SafeSight AI is designed to detect safety risks, not to track individuals. Face recognition is OFF by default.
          No personal profiling. No unnecessary tracking. Only event-focused analysis that respects everyone's privacy.
        </p>
        <div className="mt-4 inline-flex items-center gap-2 px-3 py-1.5 bg-white/10 rounded-full text-sm font-medium">
          <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          Privacy Protection: ACTIVE
        </div>
      </div>

      {/* Privacy cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Card key={c.title} className="p-4">
              <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center mb-3">
                <Icon size={20} className="text-blue-600" />
              </div>
              <p className="text-xs font-medium text-slate-500 mb-1">{c.title}</p>
              <Badge color={c.color}>{c.status}</Badge>
            </Card>
          );
        })}
      </div>

      {/* Settings */}
      <Card className="mb-6">
        <CardHeader title="Privacy Settings" subtitle="Every change is logged in the audit trail" icon={<ShieldCheck size={18} />} />
        <div className="p-4 space-y-1">
          {settings.map((s) => (
            <div key={s.key} className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 transition-colors">
              <div className="flex items-center gap-3">
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${s.defaultOff ? 'bg-slate-100' : 'bg-green-50'}`}>
                  {s.defaultOff ? <UserX size={16} className="text-slate-500" /> : <Eye size={16} className="text-green-600" />}
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-700">{s.label}</p>
                  <p className="text-xs text-slate-500">{s.desc}</p>
                </div>
              </div>
              <button
                onClick={() => updatePrivacySettings({ [s.key]: !privacySettings[s.key] } as Partial<PS>)}
                disabled={currentUser?.role !== 'admin'}
                className={`relative w-11 h-6 rounded-full transition-colors disabled:opacity-50 ${
                  privacySettings[s.key] ? 'bg-green-500' : 'bg-slate-300'
                }`}
              >
                <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${
                  privacySettings[s.key] ? 'translate-x-5' : ''
                }`} />
              </button>
            </div>
          ))}
        </div>
      </Card>

      {/* Retention */}
      <Card>
        <CardHeader title="Evidence Retention" subtitle="Automatically expire evidence based on policy" icon={<Clock size={18} />} />
        <div className="p-5">
          <p className="text-sm text-slate-600 mb-4">
            Evidence may expire according to retention settings, while audit accountability remains according to audit policy.
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {retentionOptions.map((days) => (
              <button
                key={days}
                onClick={() => updatePrivacySettings({ retentionDays: days })}
                disabled={currentUser?.role !== 'admin'}
                className={`p-4 rounded-xl border-2 transition-all disabled:opacity-50 ${
                  privacySettings.retentionDays === days
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <p className="text-2xl font-bold text-slate-800">{days}</p>
                <p className="text-xs text-slate-500 mt-1">{days === 1 ? 'day' : 'days'}</p>
              </button>
            ))}
          </div>
        </div>
      </Card>
    </div>
  );
}
