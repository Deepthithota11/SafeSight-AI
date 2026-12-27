import { useState } from 'react';
import { KeyRound, Eye, Monitor, MonitorOff, EyeOff, Shield, Users, Lock } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Card, CardHeader, Badge, accessLevelBadge } from '@/components/ui/Badge';
import { PageHeader, EmptyState } from '@/components/layout/DashboardLayout';
import type { AccessLevel, CameraPermission } from '@/types';

export function CameraAccessPage() {
  const { permissions, cameras, users, updatePermission, currentUser, sessions } = useApp();
  const [selectedUser, setSelectedUser] = useState<string>(users[1]?.id || users[0]?.id || '');

  const userPermissions = permissions.filter((p) => p.userId === selectedUser);
  const activeSessions = sessions.filter((s) => !s.endTime);

  const handleAccessChange = (cameraId: string, level: AccessLevel) => {
    updatePermission(selectedUser, cameraId, level);
  };

  const accessIcons: Record<AccessLevel, typeof Eye> = {
    full_control: Shield,
    monitor_only: Monitor,
    view_only: Eye,
    no_access: EyeOff,
  };

  return (
    <div>
      <PageHeader title="Camera Access Control" subtitle="Who can access your cameras? Configure and audit permissions" />

      {/* Banner */}
      <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-2xl flex items-center gap-3">
        <Lock size={20} className="text-blue-600" />
        <div>
          <p className="text-sm font-semibold text-blue-800">WHO CAN ACCESS YOUR CAMERAS?</p>
          <p className="text-xs text-blue-600">Every permission change is logged with who changed it, whose permission changed, camera, old/new permission, and timestamp.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* User selector */}
        <Card>
          <CardHeader title="Select User" subtitle="Choose a user to manage permissions" icon={<Users size={18} />} />
          <div className="p-3">
            {users.map((u) => (
              <button
                key={u.id}
                onClick={() => setSelectedUser(u.id)}
                className={`w-full flex items-center gap-3 p-3 rounded-lg transition-colors text-left ${
                  selectedUser === u.id ? 'bg-blue-50 border border-blue-200' : 'hover:bg-slate-50'
                }`}
              >
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white text-sm font-semibold">
                  {u.fullName.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-700 truncate">{u.fullName}</p>
                  <p className="text-xs text-slate-500 capitalize">{u.role.replace('_', ' ')}</p>
                </div>
              </button>
            ))}
          </div>
        </Card>

        {/* Permissions */}
        <Card className="lg:col-span-2">
          <CardHeader title="Camera Permissions" subtitle="Set access level per camera" icon={<KeyRound size={18} />} />
          <div className="p-4">
            {userPermissions.length === 0 ? (
              <EmptyState icon={<KeyRound size={32} />} title="No permissions" message="No camera permissions configured" />
            ) : (
              <div className="space-y-3">
                {cameras.map((cam) => {
                  const perm = userPermissions.find((p: CameraPermission) => p.cameraId === cam.id);
                  const currentLevel = perm?.accessLevel || 'no_access';
                  const Icon = accessIcons[currentLevel];
                  const sb = accessLevelBadge(currentLevel);
                  return (
                    <div key={cam.id} className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                      <div className="w-10 h-10 rounded-lg bg-white border border-slate-200 flex items-center justify-center shrink-0">
                        <Icon size={18} className="text-slate-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-slate-700">{cam.name}</p>
                        <p className="text-xs text-slate-500">{cam.location}</p>
                      </div>
                      <Badge color={sb.color}>{sb.label}</Badge>
                      <select
                        value={currentLevel}
                        onChange={(e) => handleAccessChange(cam.id, e.target.value as AccessLevel)}
                        disabled={currentUser?.role !== 'admin'}
                        className="text-xs px-3 py-1.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-100 disabled:opacity-50"
                      >
                        <option value="full_control">Full Control</option>
                        <option value="monitor_only">Monitor Only</option>
                        <option value="view_only">View Only</option>
                        <option value="no_access">No Access</option>
                      </select>
                    </div>
                  );
                })}
              </div>
            )}
            {currentUser?.role !== 'admin' && (
              <p className="text-xs text-amber-600 mt-4">Only admins can modify camera permissions.</p>
            )}
          </div>
        </Card>
      </div>

      {/* Live Camera Activity */}
      <Card className="mt-6">
        <CardHeader title="Live Camera Activity" subtitle="Active camera viewing sessions" icon={<Eye size={18} />}
          action={<span className="flex items-center gap-1.5 text-xs font-medium text-green-600"><span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" /> LIVE — {activeSessions.length} USERS</span>}
        />
        <div className="overflow-x-auto">
          {activeSessions.length === 0 ? (
            <EmptyState icon={<Eye size={32} />} title="No active sessions" message="No one is currently viewing cameras" />
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="text-left text-xs font-medium text-slate-500 px-5 py-3">User</th>
                  <th className="text-left text-xs font-medium text-slate-500 px-3 py-3">Role</th>
                  <th className="text-left text-xs font-medium text-slate-500 px-3 py-3">Device</th>
                  <th className="text-left text-xs font-medium text-slate-500 px-3 py-3">Camera</th>
                  <th className="text-left text-xs font-medium text-slate-500 px-3 py-3">Access</th>
                  <th className="text-left text-xs font-medium text-slate-500 px-3 py-3">Start</th>
                  <th className="text-left text-xs font-medium text-slate-500 px-5 py-3">Duration</th>
                </tr>
              </thead>
              <tbody>
                {activeSessions.map((s) => (
                  <tr key={s.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                    <td className="px-5 py-3 text-sm font-medium text-slate-700">
                      {s.userName}
                      {s.isAdminAction && <span className="ml-2 text-[10px] font-bold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">ADMIN ACTION RECORDED</span>}
                    </td>
                    <td className="px-3 py-3 text-xs text-slate-600 capitalize">{s.userRole.replace('_', ' ')}</td>
                    <td className="px-3 py-3 text-xs text-slate-600">{s.device}</td>
                    <td className="px-3 py-3 text-sm text-slate-700">{s.cameraName}</td>
                    <td className="px-3 py-3 text-xs text-slate-600">{s.accessType}</td>
                    <td className="px-3 py-3 text-xs text-slate-500">{new Date(s.startTime).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</td>
                    <td className="px-5 py-3 text-xs text-slate-500">{Math.round((Date.now() - new Date(s.startTime).getTime()) / 1000)}s</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </Card>
    </div>
  );
}
