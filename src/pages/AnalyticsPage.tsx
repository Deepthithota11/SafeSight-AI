import { BarChart3, TrendingUp, Activity, Camera, Clock, CheckCircle2, AlertTriangle } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Card, CardHeader } from '@/components/ui/Badge';
import { PageHeader } from '@/components/layout/DashboardLayout';
import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';

const COLORS = ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export function AnalyticsPage() {
  const { analytics, cameras } = useApp();

  const stats = [
    { label: 'Total Events', value: analytics.totalEvents, icon: Activity, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Normal Events', value: analytics.normalEvents, icon: CheckCircle2, color: 'text-green-600', bg: 'bg-green-50' },
    { label: 'Monitored Events', value: analytics.monitoredEvents, icon: TrendingUp, color: 'text-amber-600', bg: 'bg-amber-50' },
    { label: 'High-Risk Events', value: analytics.highRiskEvents, icon: AlertTriangle, color: 'text-red-600', bg: 'bg-red-50' },
    { label: 'Resolved Incidents', value: analytics.resolvedIncidents, icon: CheckCircle2, color: 'text-green-600', bg: 'bg-green-50' },
    { label: 'Avg Response Time', value: `${analytics.averageResponseTime}m`, icon: Clock, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Camera Uptime', value: `${analytics.cameraUptime}%`, icon: Camera, color: 'text-green-600', bg: 'bg-green-50' },
    { label: 'AI Coverage', value: `${analytics.aiCoverage}%`, icon: Activity, color: 'text-blue-600', bg: 'bg-blue-50' },
  ];

  return (
    <div>
      <PageHeader title="Analytics" subtitle="Security metrics and trends across all cameras" />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Events by Day */}
        <Card>
          <CardHeader title="Events by Day" subtitle="Total vs high-risk events over 7 days" icon={<TrendingUp size={18} />} />
          <div className="p-5">
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={analytics.eventsByDay}>
                <defs>
                  <linearGradient id="evGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="hrGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Area type="monotone" dataKey="events" stroke="#3b82f6" strokeWidth={2} fill="url(#evGrad)" name="Total Events" />
                <Area type="monotone" dataKey="highRisk" stroke="#ef4444" strokeWidth={2} fill="url(#hrGrad)" name="High Risk" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Risk Distribution */}
        <Card>
          <CardHeader title="Risk Distribution" subtitle="Events by risk classification" icon={<Activity size={18} />} />
          <div className="p-5">
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={analytics.riskDistribution} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={4} label={(entry) => `${entry.name}: ${entry.value}`} labelLine={false}>
                  {analytics.riskDistribution.map((_, i) => (
                    <Cell key={i} fill={i === 0 ? '#22c55e' : i === 1 ? '#f59e0b' : '#ef4444'} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Incident Types */}
        <Card>
          <CardHeader title="Incident Types" subtitle="Breakdown by event category" icon={<AlertTriangle size={18} />} />
          <div className="p-5">
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={analytics.incidentTypes} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} width={120} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
                <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                  {analytics.incidentTypes.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Camera Activity */}
        <Card>
          <CardHeader title="Camera Activity" subtitle="Events and uptime per camera" icon={<Camera size={18} />} />
          <div className="p-5">
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={analytics.cameraActivity}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} angle={-15} textAnchor="end" height={50} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="events" fill="#3b82f6" name="Events" radius={[4, 4, 0, 0]} />
                <Bar dataKey="uptime" fill="#22c55e" name="Uptime %" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Camera Uptime Line Chart */}
      <Card>
        <CardHeader title="Camera Uptime Trends" subtitle="Uptime percentage across all cameras" icon={<TrendingUp size={18} />} />
        <div className="p-5">
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={analytics.cameraActivity}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} angle={-15} textAnchor="end" height={50} />
              <YAxis domain={[90, 100]} tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
              <Line type="monotone" dataKey="uptime" stroke="#3b82f6" strokeWidth={2} dot={{ fill: '#3b82f6', r: 4 }} name="Uptime %" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
}
