import { Camera, CameraOff, AlertTriangle, ShieldAlert, Eye, Activity, Shield, TrendingUp, Users, Clock, ChevronRight } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Card, CardHeader, Badge, cameraStatusBadge, aiStatusBadge, alertStatusBadge, riskScoreColor, riskScoreBg } from '@/components/ui/Badge';
import { PageHeader, EmptyState } from '@/components/layout/DashboardLayout';
import type { PageId } from '@/components/layout/Sidebar';
import { AreaChart, Area, ResponsiveContainer, XAxis, YAxis, Tooltip, BarChart, Bar, PieChart, Pie, Cell, RadialBarChart, RadialBar } from 'recharts';

export function DashboardPage({ onNavigate }: { onNavigate: (page: PageId) => void }) {
  const { cameras, alerts, incidents, sessions, auditLogs, securityScore, offlineCameraCount, analytics } = useApp();

  const onlineCount = cameras.filter((c) => c.status === 'protected' || c.status === 'connection_issue').length;
  const offlineCount = cameras.filter((c) => c.status === 'offline' || c.status === 'disabled' || c.status === 'tamper_detected').length;
  const activeAlerts = alerts.filter((a) => a.status === 'new' || a.status === 'acknowledged').length;
  const highRiskIncidents = incidents.filter((i) => i.riskScore >= 71 && i.status !== 'resolved').length;
  const activeSessions = sessions.filter((s) => !s.endTime).length;
  const aiCoverage = (cameras.filter((c) => c.aiStatus === 'active' || c.aiStatus === 'monitoring' || c.aiStatus === 'high_risk').length / cameras.length) * 100;

  const stats = [
    { label: 'Cameras Online', value: onlineCount, icon: Camera, color: 'text-green-600', bg: 'bg-green-50' },
    { label: 'Cameras Offline', value: offlineCount, icon: CameraOff, color: 'text-red-600', bg: 'bg-red-50' },
    { label: 'Active Alerts', value: activeAlerts, icon: AlertTriangle, color: 'text-amber-600', bg: 'bg-amber-50' },
    { label: 'High-Risk Incidents', value: highRiskIncidents, icon: ShieldAlert, color: 'text-red-600', bg: 'bg-red-50' },
    { label: 'Active Sessions', value: activeSessions, icon: Eye, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'AI Coverage', value: `${aiCoverage.toFixed(0)}%`, icon: Activity, color: 'text-blue-600', bg: 'bg-blue-50' },
  ];

  const scoreData = [{ name: 'Score', value: securityScore, fill: securityScore >= 80 ? '#22c55e' : securityScore >= 60 ? '#f59e0b' : '#ef4444' }];

  return (
    <div>
      <PageHeader title="Dashboard" subtitle="Real-time security overview and system health" />

      {/* Security Coverage Banner */}
      <div className={`mb-6 p-4 rounded-2xl border flex items-center gap-3 ${
        offlineCameraCount > 0
          ? 'bg-amber-50 border-amber-200'
          : 'bg-green-50 border-green-200'
      }`}>
        <Shield size={24} className={offlineCameraCount > 0 ? 'text-amber-600' : 'text-green-600'} />
        <div className="flex-1">
          <p className="text-sm font-semibold text-slate-800">
            {offlineCameraCount > 0
              ? `⚠ SECURITY COVERAGE REDUCED — ${offlineCameraCount} ${offlineCameraCount === 1 ? 'camera is' : 'cameras are'} offline`
              : 'SECURITY COVERAGE: ACTIVE'}
          </p>
          <p className="text-xs text-slate-500 mt-0.5">
            {offlineCameraCount > 0
              ? 'Some cameras are offline. AI analysis paused for affected feeds.'
              : 'All cameras operational. AI analysis running on all feeds.'}
          </p>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <Card key={s.label} className="p-4">
              <div className={`w-10 h-10 rounded-xl ${s.bg} flex items-center justify-center mb-3`}>
                <Icon size={20} className={s.color} />
              </div>
              <p className="text-2xl font-bold text-slate-800">{s.value}</p>
              <p className="text-xs text-slate-500 mt-0.5">{s.label}</p>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Security Score */}
        <Card>
          <CardHeader title="Security Score" subtitle="Based on uptime, incidents, and access" icon={<Shield size={18} />} />
          <div className="p-5">
            <div className="relative h-48 flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <RadialBarChart innerRadius="65%" outerRadius="100%" data={scoreData} startAngle={90} endAngle={-270}>
                  <RadialBar background dataKey="value" cornerRadius={12} />
                </RadialBarChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <p className={`text-4xl font-bold ${securityScore >= 80 ? 'text-green-600' : securityScore >= 60 ? 'text-amber-600' : 'text-red-600'}`}>
                  {securityScore}
                </p>
                <p className="text-xs text-slate-500">out of 100</p>
              </div>
            </div>
            <div className="space-y-2 mt-4">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500">Camera Uptime</span>
                <span className="font-semibold text-slate-700">{analytics.cameraUptime}%</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500">Unresolved Incidents</span>
                <span className="font-semibold text-slate-700">{incidents.filter((i) => i.status !== 'resolved').length}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500">Unauthorized Attempts</span>
                <span className="font-semibold text-slate-700">{auditLogs.filter((l) => l.action === 'unauthorized_access_attempt').length}</span>
              </div>
            </div>
          </div>
        </Card>

        {/* Events by Day chart */}
        <Card className="lg:col-span-2">
          <CardHeader title="Events by Day" subtitle="Last 7 days of security events" icon={<TrendingUp size={18} />} />
          <div className="p-5">
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={analytics.eventsByDay}>
                <defs>
                  <linearGradient id="eventGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="riskGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
                <Area type="monotone" dataKey="events" stroke="#3b82f6" strokeWidth={2} fill="url(#eventGrad)" name="Total Events" />
                <Area type="monotone" dataKey="highRisk" stroke="#ef4444" strokeWidth={2} fill="url(#riskGrad)" name="High Risk" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Camera Health */}
        <Card>
          <CardHeader
            title="Camera Health"
            subtitle={`${cameras.length} cameras monitored`}
            icon={<Camera size={18} />}
            action={<button onClick={() => onNavigate('cameras')} className="text-xs text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1">View All <ChevronRight size={14} /></button>}
          />
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="text-left text-xs font-medium text-slate-500 px-5 py-2.5">Camera</th>
                  <th className="text-left text-xs font-medium text-slate-500 px-3 py-2.5">Status</th>
                  <th className="text-left text-xs font-medium text-slate-500 px-3 py-2.5">AI</th>
                  <th className="text-right text-xs font-medium text-slate-500 px-5 py-2.5">Uptime</th>
                </tr>
              </thead>
              <tbody>
                {cameras.map((c) => {
                  const cs = cameraStatusBadge(c.status);
                  const as = aiStatusBadge(c.aiStatus);
                  return (
                    <tr key={c.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors cursor-pointer" onClick={() => onNavigate('cameras')}>
                      <td className="px-5 py-3">
                        <p className="text-sm font-medium text-slate-700">{c.name}</p>
                        <p className="text-xs text-slate-400">{c.location}</p>
                      </td>
                      <td className="px-3 py-3"><Badge color={cs.color}>{cs.label}</Badge></td>
                      <td className="px-3 py-3"><Badge color={as.color}>{as.label}</Badge></td>
                      <td className="px-5 py-3 text-right text-sm font-medium text-slate-600">{c.uptime}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Recent Alerts */}
        <Card>
          <CardHeader
            title="Recent Alerts"
            subtitle={`${alerts.length} total alerts`}
            icon={<AlertTriangle size={18} />}
            action={<button onClick={() => onNavigate('alerts')} className="text-xs text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1">View All <ChevronRight size={14} /></button>}
          />
          <div className="p-3">
            {alerts.length === 0 ? (
              <EmptyState icon={<AlertTriangle size={32} />} title="No alerts" message="All clear — no alerts to display" />
            ) : (
              alerts.slice(0, 5).map((a) => {
                const status = alertStatusBadge(a.status);
                return (
                  <div key={a.id} className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer" onClick={() => onNavigate('alerts')}>
                    <div className={`w-1 h-10 rounded-full ${riskScoreBg(a.riskScore)}`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-700 truncate">{a.event}</p>
                      <p className="text-xs text-slate-400">{a.cameraName} • {new Date(a.timestamp).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</p>
                    </div>
                    <div className="text-right">
                      <p className={`text-sm font-bold ${riskScoreColor(a.riskScore)}`}>{a.riskScore}</p>
                      <Badge color={status.color}>{status.label}</Badge>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </Card>
      </div>

      {/* Recent Activity + Risk Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader title="Recent Security Activity" subtitle="User actions and system events" icon={<Users size={18} />} action={<button onClick={() => onNavigate('audit-logs')} className="text-xs text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1">View All <ChevronRight size={14} /></button>} />
          <div className="p-3">
            {auditLogs.slice(0, 6).map((log) => (
              <div key={log.id} className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 transition-colors">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold ${log.result === 'success' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                  {log.actor.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-slate-700">
                    <span className="font-medium">{log.actor}</span> <span className="text-slate-500">{log.action.replace(/_/g, ' ')}</span>
                  </p>
                  <p className="text-xs text-slate-400">{log.resource}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xs text-slate-400 flex items-center gap-1"><Clock size={12} /> {new Date(log.timestamp).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</p>
                  <Badge color={log.result === 'success' ? 'green' : 'red'}>{log.result}</Badge>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <CardHeader title="Risk Distribution" subtitle="Events by risk level" icon={<Activity size={18} />} />
          <div className="p-5">
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie data={analytics.riskDistribution} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={45} outerRadius={75} paddingAngle={3}>
                  {analytics.riskDistribution.map((entry, i) => (
                    <Cell key={i} fill={entry.name === 'Normal' ? '#22c55e' : entry.name === 'Monitor' ? '#f59e0b' : '#ef4444'} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-2 mt-2">
              {analytics.riskDistribution.map((r) => (
                <div key={r.name} className="flex items-center justify-between text-xs">
                  <span className="text-slate-500">{r.name}</span>
                  <span className="font-semibold text-slate-700">{r.value}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
