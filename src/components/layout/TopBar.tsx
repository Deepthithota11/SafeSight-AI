import { useState } from 'react';
import { Search, Bell, ChevronDown, LogOut, User as UserIcon, Settings as SettingsIcon, Shield } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import type { PageId } from '@/components/layout/Sidebar';

export function TopBar({ onNavigate }: { onNavigate: (page: PageId) => void }) {
  const { currentUser, notifications, markAllNotificationsRead, logout } = useApp();
  const [showNotifs, setShowNotifs] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const unread = notifications.filter((n) => !n.read);

  return (
    <header className="hidden md:flex h-16 bg-white border-b border-slate-200 items-center justify-between px-6 shrink-0 z-30">
      {/* Org name */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <Shield size={18} className="text-blue-600" />
          <span className="text-sm font-semibold text-slate-800">{currentUser?.organizationName || 'SafeSight AI'}</span>
        </div>
        <span className="text-xs text-slate-400 hidden sm:inline">|</span>
        <span className="text-xs text-slate-500 hidden sm:inline">{currentUser?.organizationType}</span>
      </div>

      {/* Search */}
      <div className="hidden md:flex flex-1 max-w-xs mx-6">
        <div className="relative w-full">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search cameras, alerts, incidents..."
            className="w-full pl-9 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 transition-all"
          />
        </div>
      </div>

      {/* Right actions */}
      <div className="flex items-center gap-3">
        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setShowNotifs(!showNotifs)}
            className="relative p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <Bell size={20} />
            {unread.length > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                {unread.length > 9 ? '9+' : unread.length}
              </span>
            )}
          </button>
          {showNotifs && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setShowNotifs(false)} />
              <div className="absolute right-0 top-12 w-80 bg-white rounded-xl shadow-xl border border-slate-200 z-20 animate-fade-in">
                <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
                  <p className="text-sm font-semibold text-slate-800">Notifications</p>
                  {unread.length > 0 && (
                    <button onClick={markAllNotificationsRead} className="text-xs text-blue-600 hover:text-blue-700 font-medium">
                      Mark all read
                    </button>
                  )}
                </div>
                <div className="max-h-80 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <p className="text-sm text-slate-500 text-center py-6">No notifications</p>
                  ) : (
                    notifications.slice(0, 8).map((n) => (
                      <div
                        key={n.id}
                        className={`px-4 py-3 border-b border-slate-50 cursor-pointer hover:bg-slate-50 transition-colors ${!n.read ? 'bg-blue-50/50' : ''}`}
                        onClick={() => { onNavigate('notifications'); setShowNotifs(false); }}
                      >
                        <div className="flex items-start gap-2">
                          <span className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                            n.severity === 'critical' ? 'bg-red-500' :
                            n.severity === 'warning' ? 'bg-amber-500' :
                            n.severity === 'success' ? 'bg-green-500' : 'bg-blue-500'
                          }`} />
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-semibold text-slate-800">{n.title}</p>
                            <p className="text-xs text-slate-500 mt-0.5 truncate">{n.message}</p>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
                <button
                  onClick={() => { onNavigate('notifications'); setShowNotifs(false); }}
                  className="w-full px-4 py-3 text-sm text-blue-600 hover:bg-blue-50 font-medium transition-colors"
                >
                  View all notifications
                </button>
              </div>
            </>
          )}
        </div>

        {/* Profile */}
        <div className="relative">
          <button
            onClick={() => setShowProfile(!showProfile)}
            className="flex items-center gap-2 p-1 pr-2 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white text-sm font-semibold">
              {currentUser?.fullName.charAt(0)}
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-xs font-semibold text-slate-800">{currentUser?.fullName}</p>
              <p className="text-[10px] text-slate-500 capitalize">{currentUser?.role.replace('_', ' ')}</p>
            </div>
            <ChevronDown size={16} className="text-slate-400 hidden sm:block" />
          </button>
          {showProfile && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setShowProfile(false)} />
              <div className="absolute right-0 top-12 w-56 bg-white rounded-xl shadow-xl border border-slate-200 z-20 animate-fade-in py-2">
                <div className="px-4 py-3 border-b border-slate-100">
                  <p className="text-sm font-semibold text-slate-800">{currentUser?.fullName}</p>
                  <p className="text-xs text-slate-500">{currentUser?.email}</p>
                </div>
                <button onClick={() => { onNavigate('settings'); setShowProfile(false); }} className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-50 transition-colors">
                  <SettingsIcon size={16} /> Settings
                </button>
                <button onClick={logout} className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors">
                  <LogOut size={16} /> Logout
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
