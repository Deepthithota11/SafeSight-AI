import { useState } from 'react';
import { FlaskConical, Play, Pause, AlertTriangle, Bell, Mail, MessageSquare, CameraOff, RefreshCw, Shield, Users, Eye, Activity, Zap } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Card, CardHeader, Badge } from '@/components/ui/Badge';
import { PageHeader } from '@/components/layout/DashboardLayout';
import { Modal } from '@/components/ui/Modal';

export function DemoControlPage() {
  const { cameras, triggerDemoEvent, updateCameraStatus, restoreCamera, testAlert, simulateUnauthorizedAccess, simulateMultipleViewers, sendDemoSMS, sendDemoEmail, emergencyContacts, securityScore, offlineCameraCount } = useApp();
  const [selectedCamera, setSelectedCamera] = useState(cameras[3]?.id || cameras[0]?.id || '');
  const [showSMS, setShowSMS] = useState(false);
  const [showEmail, setShowEmail] = useState(false);
  const [smsPhone, setSmsPhone] = useState(emergencyContacts[0]?.phone || '+91 98765 43210');
  const [emailAddr, setEmailAddr] = useState(emergencyContacts[0]?.email || 'security@safesight.ai');

  const cam = cameras.find((c) => c.id === selectedCamera);
  const isOffline = cam?.status === 'disabled' || cam?.status === 'offline';

  const actions = [
    {
      label: 'Normal Activity',
      desc: 'Simulate normal activity on selected camera',
      icon: Activity,
      color: 'bg-green-50 text-green-700 hover:bg-green-100',
      action: () => triggerDemoEvent(selectedCamera, 'normal'),
    },
    {
      label: 'Suspicious Activity',
      desc: 'Trigger monitoring-level event',
      icon: AlertTriangle,
      color: 'bg-amber-50 text-amber-700 hover:bg-amber-100',
      action: () => triggerDemoEvent(selectedCamera, 'suspicious'),
    },
    {
      label: 'High-Risk Event',
      desc: 'Trigger full alert + incident + evidence',
      icon: Zap,
      color: 'bg-red-50 text-red-700 hover:bg-red-100',
      action: () => triggerDemoEvent(selectedCamera, 'high_risk'),
    },
    {
      label: 'Turn Camera OFF',
      desc: 'Disable camera (requires reason)',
      icon: CameraOff,
      color: 'bg-slate-50 text-slate-700 hover:bg-slate-100',
      action: () => updateCameraStatus(selectedCamera, 'disabled', 'Testing'),
      disabled: isOffline,
    },
    {
      label: 'Restore Camera',
      desc: 'Bring camera back online',
      icon: RefreshCw,
      color: 'bg-green-50 text-green-700 hover:bg-green-100',
      action: () => restoreCamera(selectedCamera),
      disabled: !isOffline,
    },
    {
      label: 'Test Alert',
      desc: 'Generate a test alert notification',
      icon: Bell,
      color: 'bg-blue-50 text-blue-700 hover:bg-blue-100',
      action: () => testAlert(),
    },
    {
      label: 'Test Demo SMS',
      desc: 'Send a simulated SMS',
      icon: MessageSquare,
      color: 'bg-blue-50 text-blue-700 hover:bg-blue-100',
      action: () => setShowSMS(true),
    },
    {
      label: 'Test Demo Email',
      desc: 'Send a simulated email',
      icon: Mail,
      color: 'bg-blue-50 text-blue-700 hover:bg-blue-100',
      action: () => setShowEmail(true),
    },
    {
      label: 'Simulate Camera Access',
      desc: 'Simulate a user viewing a camera',
      icon: Eye,
      color: 'bg-blue-50 text-blue-700 hover:bg-blue-100',
      action: () => simulateMultipleViewers(),
    },
    {
      label: 'Simulate Unauthorized Access',
      desc: 'Block an unauthorized access attempt',
      icon: Shield,
      color: 'bg-red-50 text-red-700 hover:bg-red-100',
      action: () => simulateUnauthorizedAccess(),
    },
    {
      label: 'Simulate Multiple Viewers',
      desc: 'Start 3 simultaneous camera sessions',
      icon: Users,
      color: 'bg-blue-50 text-blue-700 hover:bg-blue-100',
      action: () => simulateMultipleViewers(),
    },
  ];

  return (
    <div>
      <PageHeader title="Demo Control Center" subtitle="One-click controls for live expo demonstrations" />

      {/* Demo mode banner */}
      <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-2xl flex items-center gap-3">
        <FlaskConical size={20} className="text-blue-600" />
        <div>
          <p className="text-sm font-semibold text-blue-800">DEMO MODE ACTIVE</p>
          <p className="text-xs text-blue-600">This prototype uses demonstration camera footage and simulated AI/notification responses. Real AI, CCTV and messaging services can be connected later.</p>
        </div>
      </div>

      {/* Status overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <Card className="p-4">
          <p className="text-xs text-slate-500">Security Score</p>
          <p className={`text-2xl font-bold mt-1 ${securityScore >= 80 ? 'text-green-600' : securityScore >= 60 ? 'text-amber-600' : 'text-red-600'}`}>{securityScore}/100</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-slate-500">Cameras Offline</p>
          <p className="text-2xl font-bold text-slate-800 mt-1">{offlineCameraCount}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-slate-500">Selected Camera</p>
          <p className="text-sm font-bold text-slate-800 mt-1">{cam?.name || '—'}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-slate-500">Camera Status</p>
          <div className="mt-1"><Badge color={isOffline ? 'red' : 'green'}>{isOffline ? 'Offline' : 'Online'}</Badge></div>
        </Card>
      </div>

      {/* Camera selector */}
      <Card className="mb-6">
        <CardHeader title="Select Camera" subtitle="Choose which camera to simulate events on" icon={<FlaskConical size={18} />} />
        <div className="p-4">
          <select
            value={selectedCamera}
            onChange={(e) => setSelectedCamera(e.target.value)}
            className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400"
          >
            {cameras.map((c) => (
              <option key={c.id} value={c.id}>{c.name} — {c.location}</option>
            ))}
          </select>
        </div>
      </Card>

      {/* Action grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {actions.map((a) => {
          const Icon = a.icon;
          return (
            <button
              key={a.label}
              onClick={a.action}
              disabled={a.disabled}
              className={`p-4 rounded-xl border border-slate-200 text-left transition-all hover:shadow-md disabled:opacity-40 disabled:cursor-not-allowed ${a.color}`}
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-white flex items-center justify-center shrink-0">
                  <Icon size={20} />
                </div>
                <div>
                  <p className="text-sm font-semibold">{a.label}</p>
                  <p className="text-xs opacity-70 mt-0.5">{a.desc}</p>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* SMS Modal */}
      <Modal open={showSMS} onClose={() => setShowSMS(false)} title="Test Demo SMS" subtitle="Simulated — NOT ACTUALLY DELIVERED">
        <div className="space-y-4">
          <input
            type="tel"
            value={smsPhone}
            onChange={(e) => setSmsPhone(e.target.value)}
            className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-100"
            placeholder="Emergency phone number"
          />
          <div className="p-3 bg-slate-50 rounded-lg text-xs text-slate-600">
            SafeSight AI Alert: Test alert from Demo Control Center. Please check the security dashboard.
          </div>
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-700">DEMO NOTIFICATION — NOT ACTUALLY DELIVERED</div>
          <button onClick={() => { sendDemoSMS(smsPhone, 'SafeSight AI Alert: Test alert from Demo Control Center. Please check the security dashboard.', 'Demo Control Center'); setShowSMS(false); }} className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg transition-colors">
            Send Test SMS
          </button>
        </div>
      </Modal>

      {/* Email Modal */}
      <Modal open={showEmail} onClose={() => setShowEmail(false)} title="Test Demo Email" subtitle="Simulated — NOT ACTUALLY DELIVERED">
        <div className="space-y-4">
          <input
            type="email"
            value={emailAddr}
            onChange={(e) => setEmailAddr(e.target.value)}
            className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-100"
            placeholder="Recipient email"
          />
          <div className="p-3 bg-slate-50 rounded-lg text-xs text-slate-600">
            <p className="font-semibold mb-1">Subject: SafeSight AI — Test Alert</p>
            <p>This is a test alert from the Demo Control Center. Please verify your security dashboard is functioning correctly.</p>
          </div>
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-700">DEMO — NOT ACTUALLY DELIVERED</div>
          <button onClick={() => { sendDemoEmail(emailAddr, 'SafeSight AI — Test Alert', 'This is a test alert from the Demo Control Center.', 'Demo Control Center'); setShowEmail(false); }} className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg transition-colors">
            Send Test Email
          </button>
        </div>
      </Modal>
    </div>
  );
}
