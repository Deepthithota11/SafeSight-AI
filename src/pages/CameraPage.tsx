import { useState } from 'react';
import { Camera, MapPin, Eye, Activity, Shield, ShieldOff, Power, PowerOff, AlertTriangle, Bot, Cpu, Target, Gauge, PlayCircle, RefreshCw, Video } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Card, CardHeader, Badge, cameraStatusBadge, aiStatusBadge, riskScoreColor, riskScoreBg } from '@/components/ui/Badge';
import { PageHeader } from '@/components/layout/DashboardLayout';
import { CameraFeed } from '@/components/CameraFeed';
import { CctvDemoPlayer, type DemoType } from '@/components/CctvDemoPlayer';

const CAMERA_VIDEOS: Record<string, { src: string; demoType: DemoType }> = {
  cam1: { src: '/videos/camera01-normal.mp4', demoType: 'normal' },
  cam2: { src: '/videos/camera02-parking.mp4', demoType: 'normal' },
  cam3: { src: '/videos/camera03-suspicious.mp4', demoType: 'suspicious_high' },
  cam4: { src: '/videos/camera04-loitering.mp4', demoType: 'loitering' },
  cam5: { src: '/videos/camera05-normal.mp4', demoType: 'normal' },
  cam6: { src: '/videos/camera06-suspicious.mp4', demoType: 'suspicious_moderate' },
};
import { Modal, ConfirmDialog } from '@/components/ui/Modal';
import type { Camera as CameraType, CameraStatus } from '@/types';

const disableReasons = ['Maintenance', 'Camera Replacement', 'Network Problem', 'Privacy Requirement', 'Testing', 'Other'];

export function CameraPage() {
  const { cameras, updateCameraStatus, restoreCamera, startCameraSession, sendDemoSMS, sendDemoEmail, emergencyContacts, currentUser } = useApp();
  const [selectedCamera, setSelectedCamera] = useState<CameraType | null>(null);
  const [showDisableModal, setShowDisableModal] = useState(false);
  const [disableReason, setDisableReason] = useState('');
  const [disableExplanation, setDisableExplanation] = useState('');
  const [showSMSModal, setShowSMSModal] = useState(false);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [smsPhone, setSmsPhone] = useState(emergencyContacts[0]?.phone || '+91 98765 43210');
  const [emailAddr, setEmailAddr] = useState(emergencyContacts[0]?.email || 'security@safesight.ai');

  const currentCam = selectedCamera ? cameras.find((c) => c.id === selectedCamera.id) || selectedCamera : null;

  const handleDisable = () => {
    if (!currentCam) return;
    const reason = disableReason === 'Other' ? disableExplanation || 'Other' : disableReason;
    updateCameraStatus(currentCam.id, 'disabled' as CameraStatus, reason);
    setShowDisableModal(false);
    setDisableReason('');
    setDisableExplanation('');
  };

  const handleSendSMS = () => {
    if (!currentCam) return;
    const message = `SafeSight AI Alert: High-risk activity detected at ${currentCam.name}. Risk Score: ${currentCam.riskScore}/100. Please check the security dashboard.`;
    sendDemoSMS(smsPhone, message, currentCam.name);
    setShowSMSModal(false);
  };

  const handleSendEmail = () => {
    if (!currentCam) return;
    const subject = 'SafeSight AI — High Risk Alert';
    const body = `Camera: ${currentCam.name}\nEvent: ${currentCam.eventLabel}\nRisk Score: ${currentCam.riskScore}/100\nTimestamp: ${new Date().toLocaleString('en-IN')}\n\nPlease check the security dashboard immediately.`;
    sendDemoEmail(emailAddr, subject, body, currentCam.name);
    setShowEmailModal(false);
  };

  const handleViewCamera = (cam: CameraType) => {
    setSelectedCamera(cam);
    startCameraSession(cam.id);
  };

  return (
    <div>
      <PageHeader title="Camera Center" subtitle="Live demo camera feeds with AI-powered risk analysis" />

      {/* Demo mode banner */}
      <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-2xl flex items-center gap-3">
        <Bot size={20} className="text-blue-600" />
        <div>
          <p className="text-sm font-semibold text-blue-800">DEMO MODE / AI ANALYSIS ACTIVE</p>
          <p className="text-xs text-blue-600">All camera feeds use demo footage with simulated AI analysis. Real CCTV and AI integrations can be connected later.</p>
        </div>
      </div>

      {/* Camera grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {cameras.map((cam) => {
          const cs = cameraStatusBadge(cam.status);
          const as = aiStatusBadge(cam.aiStatus);
          const isOffline = cam.status === 'offline' || cam.status === 'disabled';
          return (
            <Card key={cam.id} className="overflow-hidden">
              {/* Camera feed */}
              <div onClick={() => handleViewCamera(cam)} className="cursor-pointer">
                <CameraFeed camera={cam} compact />
              </div>

              {/* Info */}
              <div className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-800">{cam.name}</h3>
                    <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5"><MapPin size={12} /> {cam.location}</p>
                  </div>
                  <div className="flex gap-1.5">
                    <Badge color={cs.color}>{cs.label}</Badge>
                    <Badge color={as.color}>{as.label}</Badge>
                  </div>
                </div>

                {/* AI Analysis */}
                <div className="p-3 bg-slate-50 rounded-lg mb-3">
                  <div className="flex items-center gap-2 mb-2">
                    <Cpu size={14} className={cam.aiStatus === 'high_risk' ? 'text-red-500' : cam.aiStatus === 'monitoring' ? 'text-amber-500' : 'text-green-500'} />
                    <span className="text-xs font-semibold text-slate-700">{cam.aiLabel}</span>
                  </div>
                  <div className="flex items-center gap-2 mb-2">
                    <Target size={14} className="text-slate-400" />
                    <span className="text-xs text-slate-600">{cam.eventLabel}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Gauge size={14} className="text-slate-400" />
                      <span className="text-xs text-slate-500">Risk:</span>
                      <span className={`text-sm font-bold ${riskScoreColor(cam.riskScore)}`}>{cam.riskScore}/100</span>
                    </div>
                    <span className="text-xs text-slate-500">Conf: {cam.confidence}%</span>
                  </div>
                  {/* Risk bar */}
                  <div className="mt-2 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                    <div className={`h-full ${riskScoreBg(cam.riskScore)} rounded-full transition-all`} style={{ width: `${cam.riskScore}%` }} />
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleViewCamera(cam)}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
                  >
                    <Video size={14} /> View Demo Feed
                  </button>
                  {isOffline ? (
                    <button
                      onClick={() => restoreCamera(cam.id)}
                      className="flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-medium text-green-600 bg-green-50 hover:bg-green-100 rounded-lg transition-colors"
                    >
                      <RefreshCw size={14} /> Restore
                    </button>
                  ) : (
                    <button
                      onClick={() => { setSelectedCamera(cam); setShowDisableModal(true); }}
                      className="flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                    >
                      <PowerOff size={14} /> Disable
                    </button>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Camera Detail Modal */}
      {currentCam && (
        <Modal
          open={!!currentCam}
          onClose={() => setSelectedCamera(null)}
          title={currentCam.name}
          subtitle={currentCam.location}
          maxWidth="max-w-4xl"
        >
          <div className="space-y-4">
            {/* CCTV demo video player */}
            {(() => {
              const cfg = CAMERA_VIDEOS[currentCam.id];
              return cfg ? (
                <CctvDemoPlayer
                  videoSrc={cfg.src}
                  demoType={cfg.demoType}
                  cameraId={currentCam.id}
                  cameraName={currentCam.name}
                  cameraLocation={currentCam.location}
                />
              ) : (
                <CameraFeed camera={currentCam} />
              );
            })()}

            {/* AI Analysis Panel */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-slate-50 rounded-xl">
                <div className="flex items-center gap-2 mb-2">
                  <Cpu size={16} className={currentCam.aiStatus === 'high_risk' ? 'text-red-500' : currentCam.aiStatus === 'monitoring' ? 'text-amber-500' : 'text-green-500'} />
                  <span className="text-xs font-semibold text-slate-600">AI STATUS</span>
                </div>
                <p className="text-sm font-bold text-slate-800">{currentCam.aiLabel}</p>
                <p className="text-xs text-slate-500 mt-1">{currentCam.eventLabel}</p>
              </div>

              <div className="p-4 bg-slate-50 rounded-xl">
                <div className="flex items-center gap-2 mb-2">
                  <Gauge size={16} className="text-slate-400" />
                  <span className="text-xs font-semibold text-slate-600">RISK SCORE</span>
                </div>
                <p className={`text-2xl font-bold ${riskScoreColor(currentCam.riskScore)}`}>{currentCam.riskScore}<span className="text-sm text-slate-400">/100</span></p>
                <div className="mt-2 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                  <div className={`h-full ${riskScoreBg(currentCam.riskScore)} rounded-full`} style={{ width: `${currentCam.riskScore}%` }} />
                </div>
              </div>

              <div className="p-4 bg-slate-50 rounded-xl">
                <div className="flex items-center gap-2 mb-2">
                  <Target size={16} className="text-slate-400" />
                  <span className="text-xs font-semibold text-slate-600">CONFIDENCE</span>
                </div>
                <p className="text-2xl font-bold text-slate-800">{currentCam.confidence}<span className="text-sm text-slate-400">%</span></p>
                <p className="text-xs text-slate-500 mt-1">{currentCam.confidence >= 90 ? 'High confidence' : currentCam.confidence >= 75 ? 'Moderate confidence' : 'Low confidence'}</p>
              </div>
            </div>

            {/* Risk Classification */}
            <div className="p-4 border border-slate-200 rounded-xl">
              <h4 className="text-xs font-semibold text-slate-600 mb-3">RISK CLASSIFICATION</h4>
              <div className="flex items-center gap-2">
                {currentCam.riskScore <= 30 && <Badge color="green">NORMAL</Badge>}
                {currentCam.riskScore > 30 && currentCam.riskScore <= 70 && <Badge color="yellow">MINOR / UNUSUAL — MONITOR ONLY</Badge>}
                {currentCam.riskScore > 70 && <Badge color="red">SERIOUS / HIGH RISK</Badge>}
                <span className="text-xs text-slate-500">
                  {currentCam.riskScore <= 30 ? 'No alert generated' : currentCam.riskScore <= 70 ? 'No unnecessary SMS sent' : 'Alert + Incident + Evidence + Notification triggered'}
                </span>
              </div>
            </div>

            {/* Demo Notification Actions */}
            {currentCam.riskScore > 70 && (
              <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl">
                <h4 className="text-xs font-semibold text-amber-700 mb-3 flex items-center gap-2">
                  <AlertTriangle size={14} /> HIGH-RISK EVENT — DEMO NOTIFICATIONS
                </h4>
                <div className="flex flex-wrap gap-2">
                  <button onClick={() => setShowSMSModal(true)} className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors">
                    Send Demo SMS
                  </button>
                  <button onClick={() => setShowEmailModal(true)} className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors">
                    Send Demo Email
                  </button>
                </div>
                <p className="text-xs text-amber-600 mt-2">These are simulated notifications — NOT ACTUALLY DELIVERED</p>
              </div>
            )}

            {/* Camera Controls */}
            <div className="flex items-center gap-2">
              {currentCam.status === 'disabled' || currentCam.status === 'offline' ? (
                <button onClick={() => { restoreCamera(currentCam.id); }} className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-green-600 bg-green-50 hover:bg-green-100 rounded-lg transition-colors">
                  <RefreshCw size={16} /> Restore Camera
                </button>
              ) : (
                <button onClick={() => setShowDisableModal(true)} className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors">
                  <PowerOff size={16} /> Disable Camera
                </button>
              )}
            </div>

            {/* Camera meta */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-slate-500">Camera ID</p>
                <p className="font-semibold text-slate-700 mt-0.5">{currentCam.id}</p>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-slate-500">Last Seen</p>
                <p className="font-semibold text-slate-700 mt-0.5">{currentCam.lastSeen}</p>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-slate-500">Uptime</p>
                <p className="font-semibold text-slate-700 mt-0.5">{currentCam.uptime}%</p>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-slate-500">Current Viewers</p>
                <p className="font-semibold text-slate-700 mt-0.5">{currentCam.currentViewers}</p>
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* Disable Camera Modal */}
      <Modal open={showDisableModal} onClose={() => setShowDisableModal(false)} title="Disable Camera" subtitle={currentCam?.name} >
        <div className="space-y-4">
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-700">
            Disabling a camera will pause AI analysis, reduce security coverage, and notify the admin. A reason is required.
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600 mb-1.5 block">Reason for Disabling</label>
            <select
              value={disableReason}
              onChange={(e) => setDisableReason(e.target.value)}
              className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400"
            >
              <option value="">Select a reason...</option>
              {disableReasons.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          {disableReason === 'Other' && (
            <div>
              <label className="text-xs font-medium text-slate-600 mb-1.5 block">Explanation</label>
              <textarea
                value={disableExplanation}
                onChange={(e) => setDisableExplanation(e.target.value)}
                rows={3}
                className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400"
                placeholder="Please explain why this camera is being disabled..."
              />
            </div>
          )}
          <button
            onClick={handleDisable}
            disabled={!disableReason || (disableReason === 'Other' && !disableExplanation)}
            className="w-full py-2.5 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-lg transition-colors disabled:opacity-50"
          >
            Confirm Disable
          </button>
        </div>
      </Modal>

      {/* SMS Modal */}
      <Modal open={showSMSModal} onClose={() => setShowSMSModal(false)} title="Send Demo SMS" subtitle="Simulated notification — NOT ACTUALLY DELIVERED">
        <div className="space-y-4">
          <div>
            <label className="text-xs font-medium text-slate-600 mb-1.5 block">Emergency Phone Number</label>
            <input
              type="tel"
              value={smsPhone}
              onChange={(e) => setSmsPhone(e.target.value)}
              className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400"
            />
          </div>
          <div className="p-3 bg-slate-50 rounded-lg text-xs text-slate-600">
            <p className="font-semibold mb-1">Message Preview:</p>
            <p>SafeSight AI Alert: High-risk activity detected at {currentCam?.name}. Risk Score: {currentCam?.riskScore}/100. Please check the security dashboard.</p>
          </div>
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-700">
            DEMO NOTIFICATION — NOT ACTUALLY DELIVERED
          </div>
          <button onClick={handleSendSMS} className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg transition-colors">
            Send Demo SMS
          </button>
        </div>
      </Modal>

      {/* Email Modal */}
      <Modal open={showEmailModal} onClose={() => setShowEmailModal(false)} title="Send Demo Email" subtitle="Simulated notification — NOT ACTUALLY DELIVERED">
        <div className="space-y-4">
          <div>
            <label className="text-xs font-medium text-slate-600 mb-1.5 block">Recipient Email</label>
            <input
              type="email"
              value={emailAddr}
              onChange={(e) => setEmailAddr(e.target.value)}
              className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400"
            />
          </div>
          <div className="p-3 bg-slate-50 rounded-lg text-xs text-slate-600">
            <p className="font-semibold mb-1">Subject: SafeSight AI — High Risk Alert</p>
            <p className="mt-1">Camera: {currentCam?.name}</p>
            <p>Event: {currentCam?.eventLabel}</p>
            <p>Risk Score: {currentCam?.riskScore}/100</p>
            <p>Timestamp: {new Date().toLocaleString('en-IN')}</p>
            <p className="mt-1">Please check the security dashboard immediately.</p>
          </div>
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-700">
            DEMO — NOT ACTUALLY DELIVERED
          </div>
          <button onClick={handleSendEmail} className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg transition-colors">
            Send Demo Email
          </button>
        </div>
      </Modal>
    </div>
  );
}
