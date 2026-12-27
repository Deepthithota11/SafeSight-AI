import { useState, useEffect } from 'react';
import { AppProvider, useApp } from '@/context/AppContext';
import { ToastContainer } from '@/components/ui/Toast';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import type { PageId } from '@/components/layout/Sidebar';
import { LandingPage } from '@/pages/auth/LandingPage';
import { LoginPage } from '@/pages/auth/LoginPage';
import { SignupPage } from '@/pages/auth/SignupPage';
import { ForgotPasswordPage, ResetPasswordPage } from '@/pages/auth/ForgotPasswordPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { CameraPage } from '@/pages/CameraPage';
import { AlertsPage } from '@/pages/AlertsPage';
import { IncidentsPage } from '@/pages/IncidentsPage';
import { EvidencePage } from '@/pages/EvidencePage';
import { AnalyticsPage } from '@/pages/AnalyticsPage';
import { CameraAccessPage } from '@/pages/CameraAccessPage';
import { NotificationsPage } from '@/pages/NotificationsPage';
import { PrivacyPage } from '@/pages/PrivacyPage';
import { AuditLogsPage } from '@/pages/AuditLogsPage';
import { AssistantPage } from '@/pages/AssistantPage';
import { DemoControlPage } from '@/pages/DemoControlPage';
import { SettingsPage } from '@/pages/SettingsPage';

type AuthPage = 'landing' | 'login' | 'signup' | 'forgot' | 'reset' | 'dashboard';

function AppContent() {
  const { currentUser, login } = useApp();
  const [authPage, setAuthPage] = useState<AuthPage>('landing');
  const [dashboardPage, setDashboardPage] = useState<PageId>('dashboard');

  const handleNavigate = (page: string) => {
    if (page === 'dashboard') {
      if (!currentUser) {
        login('admin@safesight.ai', 'demo1234');
      }
      setAuthPage('dashboard');
    } else {
      setAuthPage(page as AuthPage);
    }
  };

  useEffect(() => {
    if (!currentUser && authPage === 'dashboard') {
      setAuthPage('landing');
    }
  }, [currentUser, authPage]);

  if (!currentUser || authPage !== 'dashboard') {
    return (
      <>
        {authPage === 'landing' && <LandingPage onNavigate={(p) => handleNavigate(p)} />}
        {authPage === 'login' && <LoginPage onNavigate={(p) => handleNavigate(p)} />}
        {authPage === 'signup' && <SignupPage onNavigate={(p) => handleNavigate(p)} />}
        {authPage === 'forgot' && <ForgotPasswordPage onNavigate={(p) => handleNavigate(p)} />}
        {authPage === 'reset' && <ResetPasswordPage onNavigate={(p) => handleNavigate(p)} />}
        <ToastContainer />
      </>
    );
  }

  const renderPage = () => {
    switch (dashboardPage) {
      case 'dashboard': return <DashboardPage onNavigate={setDashboardPage} />;
      case 'cameras': return <CameraPage />;
      case 'alerts': return <AlertsPage />;
      case 'incidents': return <IncidentsPage />;
      case 'evidence': return <EvidencePage />;
      case 'analytics': return <AnalyticsPage />;
      case 'camera-access': return <CameraAccessPage />;
      case 'notifications': return <NotificationsPage />;
      case 'privacy': return <PrivacyPage />;
      case 'audit-logs': return <AuditLogsPage />;
      case 'assistant': return <AssistantPage />;
      case 'demo-control': return <DemoControlPage />;
      case 'settings': return <SettingsPage />;
      default: return <DashboardPage onNavigate={setDashboardPage} />;
    }
  };

  return (
    <>
      <DashboardLayout currentPage={dashboardPage} onNavigate={setDashboardPage}>
        {renderPage()}
      </DashboardLayout>
      <ToastContainer />
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
