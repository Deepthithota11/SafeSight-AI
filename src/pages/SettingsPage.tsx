import { useState } from 'react';
import { Building2, Phone, Bell, ShieldCheck, Camera, FlaskConical, Save, Plus, Trash2, User, Mail } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Card, CardHeader, Badge } from '@/components/ui/Badge';
import { PageHeader } from '@/components/layout/DashboardLayout';
import type { EmergencyContact, AlertSettings, PrivacySettings } from '@/types';

export function SettingsPage() {
  const { currentUser, emergencyContacts, updateEmergencyContacts, alertSettings, updateAlertSettings, privacySettings, updatePrivacySettings, cameras } = useApp();
  const [contacts, setContacts] = useState<EmergencyContact[]>(emergencyContacts);
  const [alertForm, setAlertForm] = useState<AlertSettings>(alertSettings);
  const [retention, setRetention] = useState<PrivacySettings['retentionDays']>(privacySettings.retentionDays);

  const handleSaveContacts = () => updateEmergencyContacts(contacts);
  const handleSaveAlerts = () => updateAlertSettings(alertForm);
  const handleSaveRetention = () => updatePrivacySettings({ retentionDays: retention });

  const tierLabels: Record<EmergencyContact['tier'], string> = {
    primary: 'Primary',
    backup1: 'Backup 1',
    backup2: 'Backup 2',
  };

  const updateContact = (id: string, field: keyof EmergencyContact, value: string | boolean) => {
    setContacts((cs) => cs.map((c) => (c.id === id ? { ...c, [field]: value } : c)));
  };

  return (
    <div>
      <PageHeader title="Settings" subtitle="Configure your organization, alerts, privacy, and demo settings" />

      <div className="space-y-6">
        {/* Organization */}
        <Card>
          <CardHeader title="Organization" subtitle="Your organization details" icon={<Building2 size={18} />} />
          <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-slate-600 mb-1.5 block">Organization Name</label>
              <input
                type="text"
                value={currentUser?.organizationName || ''}
                readOnly
                className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600 mb-1.5 block">Organization Type</label>
              <input
                type="text"
                value={currentUser?.organizationType || ''}
                readOnly
                className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600 mb-1.5 block">Admin Name</label>
              <input
                type="text"
                value={currentUser?.fullName || ''}
                readOnly
                className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600 mb-1.5 block">Admin Email</label>
              <input
                type="text"
                value={currentUser?.email || ''}
                readOnly
                className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg"
              />
            </div>
          </div>
        </Card>

        {/* Emergency Contacts */}
        <Card>
          <CardHeader title="Emergency Contacts" subtitle="Primary → Backup 1 → Backup 2 escalation" icon={<Phone size={18} />} />
          <div className="p-5 space-y-4">
            {contacts.map((c) => (
              <div key={c.id} className="p-4 bg-slate-50 rounded-xl">
                <div className="flex items-center justify-between mb-3">
                  <Badge color={c.enabled ? 'green' : 'gray'}>{tierLabels[c.tier]} {c.enabled ? '— Enabled' : '— Disabled'}</Badge>
                  <button
                    onClick={() => updateContact(c.id, 'enabled', !c.enabled)}
                    className={`relative w-10 h-5 rounded-full transition-colors ${c.enabled ? 'bg-green-500' : 'bg-slate-300'}`}
                  >
                    <span className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${c.enabled ? 'translate-x-5' : ''}`} />
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="text-xs text-slate-500 mb-1 block">Name</label>
                    <input type="text" value={c.name} onChange={(e) => updateContact(c.id, 'name', e.target.value)} className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-100" />
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 mb-1 block">Phone</label>
                    <input type="tel" value={c.phone} onChange={(e) => updateContact(c.id, 'phone', e.target.value)} className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-100" />
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 mb-1 block">Email</label>
                    <input type="email" value={c.email} onChange={(e) => updateContact(c.id, 'email', e.target.value)} className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-100" />
                  </div>
                </div>
              </div>
            ))}
            <button onClick={handleSaveContacts} className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg transition-colors">
              <Save size={16} /> Save Contacts
            </button>
          </div>
        </Card>

        {/* Alert Settings */}
        <Card>
          <CardHeader title="Alert Settings" subtitle="Risk thresholds and notification preferences" icon={<Bell size={18} />} />
          <div className="p-5 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-medium text-slate-600 mb-1.5 block">Normal Threshold (0–{alertForm.normalThreshold})</label>
                <input type="range" min="10" max="50" value={alertForm.normalThreshold} onChange={(e) => setAlertForm({ ...alertForm, normalThreshold: Number(e.target.value) })} className="w-full" />
                <p className="text-xs text-slate-500 mt-1">0–{alertForm.normalThreshold} = Normal</p>
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600 mb-1.5 block">Monitoring Threshold ({alertForm.normalThreshold}–{alertForm.monitoringThreshold})</label>
                <input type="range" min="40" max="80" value={alertForm.monitoringThreshold} onChange={(e) => setAlertForm({ ...alertForm, monitoringThreshold: Number(e.target.value) })} className="w-full" />
                <p className="text-xs text-slate-500 mt-1">{alertForm.normalThreshold}–{alertForm.monitoringThreshold} = Monitor</p>
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600 mb-1.5 block">High-Risk Threshold ({alertForm.monitoringThreshold}–100)</label>
                <input type="range" min="60" max="95" value={alertForm.highRiskThreshold} onChange={(e) => setAlertForm({ ...alertForm, highRiskThreshold: Number(e.target.value) })} className="w-full" />
                <p className="text-xs text-slate-500 mt-1">{alertForm.highRiskThreshold}–100 = High Risk</p>
              </div>
            </div>
            <div className="flex items-center gap-6">
              <label className="flex items-center gap-2 text-sm text-slate-600">
                <input type="checkbox" checked={alertForm.smsEnabled} onChange={(e) => setAlertForm({ ...alertForm, smsEnabled: e.target.checked })} className="rounded" />
                SMS Notifications
              </label>
              <label className="flex items-center gap-2 text-sm text-slate-600">
                <input type="checkbox" checked={alertForm.emailEnabled} onChange={(e) => setAlertForm({ ...alertForm, emailEnabled: e.target.checked })} className="rounded" />
                Email Notifications
              </label>
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600 mb-1.5 block">Demo Frame Interval (seconds)</label>
              <input type="number" min="1" max="10" value={alertForm.demoFrameInterval} onChange={(e) => setAlertForm({ ...alertForm, demoFrameInterval: Number(e.target.value) })} className="w-32 px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-100" />
              <p className="text-xs text-slate-500 mt-1">Interval between simulated AI analysis frames</p>
            </div>
            <button onClick={handleSaveAlerts} className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg transition-colors">
              <Save size={16} /> Save Alert Settings
            </button>
          </div>
        </Card>

        {/* Privacy */}
        <Card>
          <CardHeader title="Privacy" subtitle="Evidence retention configuration" icon={<ShieldCheck size={18} />} />
          <div className="p-5">
            <label className="text-xs font-medium text-slate-600 mb-1.5 block">Evidence Retention Period</label>
            <div className="grid grid-cols-4 gap-3 mb-4">
              {([1, 7, 30, 90] as const).map((d) => (
                <button
                  key={d}
                  onClick={() => setRetention(d)}
                  className={`p-3 rounded-xl border-2 transition-all ${retention === d ? 'border-blue-500 bg-blue-50' : 'border-slate-200 hover:border-slate-300'}`}
                >
                  <p className="text-lg font-bold text-slate-800">{d}</p>
                  <p className="text-xs text-slate-500">{d === 1 ? 'day' : 'days'}</p>
                </button>
              ))}
            </div>
            <button onClick={handleSaveRetention} className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg transition-colors">
              <Save size={16} /> Save Retention Setting
            </button>
          </div>
        </Card>

        {/* Camera Settings */}
        <Card>
          <CardHeader title="Camera Settings" subtitle={`${cameras.length} demo cameras configured`} icon={<Camera size={18} />} />
          <div className="p-5">
            <div className="space-y-2">
              {cameras.map((c) => (
                <div key={c.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                  <div>
                    <p className="text-sm font-medium text-slate-700">{c.name}</p>
                    <p className="text-xs text-slate-500">{c.location}</p>
                  </div>
                  <Badge color={c.status === 'protected' ? 'green' : 'red'}>{c.status}</Badge>
                </div>
              ))}
            </div>
          </div>
        </Card>

        {/* Demo Mode */}
        <Card>
          <CardHeader title="Demo Mode" subtitle="Prototype information" icon={<FlaskConical size={18} />} />
          <div className="p-5">
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl">
              <p className="text-sm font-semibold text-blue-800 mb-1">DEMO MODE ACTIVE</p>
              <p className="text-xs text-blue-600 leading-relaxed">
                This prototype uses demonstration camera footage and simulated AI/notification responses. Real AI, CCTV and messaging services can be connected later.
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
