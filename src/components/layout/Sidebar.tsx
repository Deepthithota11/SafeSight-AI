import { LayoutDashboard, Camera, Bell, ShieldAlert, FileSearch, BarChart3, KeyRound, ShieldCheck, ScrollText, Bot, FlaskConical, Settings, Shield, LogOut, ChevronLeft } from 'lucide-react';
import { useApp } from '@/context/AppContext';

export type PageId =
  | 'dashboard'
  | 'cameras'
  | 'alerts'
  | 'incidents'
  | 'evidence'
  | 'analytics'
  | 'camera-access'
  | 'notifications'
  | 'privacy'
  | 'audit-logs'
  | 'assistant'
  | 'demo-control'
  | 'settings';

interface NavItem {
  id: PageId;
  label: string;
  icon: typeof LayoutDashboard;
}

const navItems: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'cameras', label: 'Cameras', icon: Camera },
  { id: 'alerts', label: 'Alerts', icon: Bell },
  { id: 'incidents', label: 'Incidents', icon: ShieldAlert },
  { id: 'evidence', label: 'Evidence', icon: FileSearch },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'camera-access', label: 'Camera Access', icon: KeyRound },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'privacy', label: 'Privacy Center', icon: ShieldCheck },
  { id: 'audit-logs', label: 'Audit Logs', icon: ScrollText },
  { id: 'assistant', label: 'Security Assistant', icon: Bot },
  { id: 'demo-control', label: 'Demo Control Center', icon: FlaskConical },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function Sidebar({ currentPage, onNavigate, collapsed, onToggleCollapse }: { currentPage: PageId; onNavigate: (page: PageId) => void; collapsed: boolean; onToggleCollapse: () => void }) {
  const { currentUser, logout, notifications } = useApp();
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <aside className={`h-full bg-white border-r border-slate-200 flex flex-col transition-all duration-200 ${collapsed ? 'w-16' : 'w-60'}`}>
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-4 h-16 border-b border-slate-100 shrink-0">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center shrink-0">
          <Shield size={20} className="text-white" />
        </div>
        {!collapsed && (
          <div>
            <p className="text-sm font-bold text-slate-800 leading-tight">SafeSight AI</p>
            <p className="text-[10px] text-slate-500 leading-tight">Smarter surveillance</p>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = currentPage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                active
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-800'
              }`}
              title={collapsed ? item.label : undefined}
            >
              <Icon size={18} className="shrink-0" />
              {!collapsed && <span className="flex-1 text-left">{item.label}</span>}
              {!collapsed && item.id === 'notifications' && unreadCount > 0 && (
                <span className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                  {unreadCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* User + Logout */}
      <div className="border-t border-slate-100 p-3 shrink-0">
        {!collapsed && currentUser && (
          <div className="mb-2 px-2">
            <p className="text-xs font-semibold text-slate-700 truncate">{currentUser.fullName}</p>
            <p className="text-[10px] text-slate-500 truncate">{currentUser.role.replace('_', ' ')}</p>
          </div>
        )}
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-600 hover:bg-red-50 hover:text-red-600 transition-colors"
          title={collapsed ? 'Logout' : undefined}
        >
          <LogOut size={18} className="shrink-0" />
          {!collapsed && <span>Logout</span>}
        </button>
        <button
          onClick={onToggleCollapse}
          className="w-full flex items-center gap-3 px-3 py-2 mt-1 rounded-lg text-xs text-slate-400 hover:bg-slate-50 transition-colors"
        >
          <ChevronLeft size={16} className={`shrink-0 transition-transform ${collapsed ? 'rotate-180' : ''}`} />
          {!collapsed && <span>Collapse</span>}
        </button>
      </div>
    </aside>
  );
}
