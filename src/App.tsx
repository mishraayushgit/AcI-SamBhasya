/**
 * ACI-SAMBHASYA
 * Ambient Clinical Intelligence & Automated SOAP Generation System
 */

import React, { Suspense, lazy, useEffect } from 'react';
import { RouterProvider, useRouter } from './context/RouterContext';
import { AuthProvider, useAuth, DEV_OPEN_ACCESS_MODE } from './context/AuthContext';
import { ClinicalStateProvider } from './context/ClinicalStateContext';
import { AppShell } from './components/shell/AppShell';
import { ClinicianAccessModal } from './components/auth/ClinicianAccessModal';

// Public Views
import { HomeLandingView } from './views/public/HomeLandingView';
import { AciSambhasyaOverviewView } from './views/public/AciSambhasyaOverviewView';
import { EnterpriseSolutionsView } from './views/public/EnterpriseSolutionsView';
import { ClinicalSafetyView } from './views/public/ClinicalSafetyView';
import { AboutUsView } from './views/public/AboutUsView';
import { LoginView } from './views/public/LoginView';
import { SignupView } from './views/public/SignupView';
import { ProfileCreationView } from './views/public/ProfileCreationView';

// Core Clinical Workflow Views (4-step consultation path)
import { DashboardPlaceholderView } from './views/app/DashboardPlaceholderView';
import { NewConsultationPlaceholderView } from './views/app/NewConsultationPlaceholderView';
import { NotesPlaceholderView } from './views/app/NotesPlaceholderView';
import { QueuesPlaceholderView } from './views/app/QueuesPlaceholderView';
import { PatientsPlaceholderView } from './views/app/PatientsPlaceholderView';

// Lazy-loaded Secondary / Admin Views
const ConsultationsPlaceholderView = lazy(() =>
  import('./views/app/ConsultationsPlaceholderView').then((m) => ({ default: m.ConsultationsPlaceholderView }))
);
const ActiveSessionView = lazy(() =>
  import('./views/app/ActiveSessionView').then((m) => ({ default: m.ActiveSessionView }))
);
const PatientProfileView = lazy(() =>
  import('./views/app/PatientProfileView').then((m) => ({ default: m.PatientProfileView }))
);
const CodingTimelinePlaceholderView = lazy(() =>
  import('./views/app/CodingTimelinePlaceholderView').then((m) => ({ default: m.CodingTimelinePlaceholderView }))
);
const ValidationGatePlaceholderView = lazy(() =>
  import('./views/app/ValidationGatePlaceholderView').then((m) => ({ default: m.ValidationGatePlaceholderView }))
);
const ConsultationPipelineMonitorView = lazy(() =>
  import('./views/app/ConsultationPipelineMonitorView').then((m) => ({ default: m.ConsultationPipelineMonitorView }))
);
const ReportsPlaceholderView = lazy(() =>
  import('./views/app/ReportsPlaceholderView').then((m) => ({ default: m.ReportsPlaceholderView }))
);
const ProfilePlaceholderView = lazy(() =>
  import('./views/app/ProfilePlaceholderView').then((m) => ({ default: m.ProfilePlaceholderView }))
);
const SettingsPlaceholderView = lazy(() =>
  import('./views/app/SettingsPlaceholderView').then((m) => ({ default: m.SettingsPlaceholderView }))
);
const HelpPlaceholderView = lazy(() =>
  import('./views/app/HelpPlaceholderView').then((m) => ({ default: m.HelpPlaceholderView }))
);

const ViewLoadingFallback: React.FC = () => (
  <div className="p-6 text-xs text-[#5B6673] bg-white">Loading workspace view...</div>
);

const AppRouterContent: React.FC = () => {
  const { currentPath, navigate } = useRouter();
  const { session } = useAuth();

  useEffect(() => {
    if (!DEV_OPEN_ACCESS_MODE && currentPath.startsWith('/app') && !session.isAuthenticated) {
      navigate('/login');
    }
  }, [currentPath, session.isAuthenticated, navigate]);

  useEffect(() => {
    if (
      session.isAuthenticated &&
      (currentPath === '/' || currentPath === '/app' || currentPath === '/login' || currentPath === '/signup')
    ) {
      navigate('/app/dashboard');
    }
  }, [currentPath, session.isAuthenticated, navigate]);

  // Public Route Rendering
  if (currentPath === '/') {
    if (session.isAuthenticated || DEV_OPEN_ACCESS_MODE) {
      return (
        <AppShell>
          <DashboardPlaceholderView />
        </AppShell>
      );
    }
    return <HomeLandingView />;
  }
  if (currentPath === '/aci-sambhasya') {
    return <AciSambhasyaOverviewView />;
  }
  if (currentPath === '/enterprise') {
    return <EnterpriseSolutionsView />;
  }
  if (currentPath === '/clinical-safety') {
    return <ClinicalSafetyView />;
  }
  if (currentPath === '/about') {
    return <AboutUsView />;
  }
  if (currentPath === '/login') {
    return <LoginView />;
  }
  if (currentPath === '/signup') {
    return <SignupView />;
  }
  if (currentPath === '/profile-setup') {
    return <ProfileCreationView />;
  }

  if (!session.isAuthenticated && !DEV_OPEN_ACCESS_MODE) {
    return <LoginView />;
  }

  const renderAuthenticatedView = () => {
    switch (currentPath) {
      case '/app':
      case '/app/dashboard':
        return <DashboardPlaceholderView />;
      case '/app/consultations':
        return <ConsultationsPlaceholderView />;
      case '/app/consultations/new':
        return <NewConsultationPlaceholderView />;
      case '/app/patients':
        return <PatientsPlaceholderView />;
      case '/app/notes':
        return <NotesPlaceholderView />;
      case '/app/queues':
        return <QueuesPlaceholderView />;
      case '/app/coding':
        return <CodingTimelinePlaceholderView />;
      case '/app/validation':
        return <ValidationGatePlaceholderView />;
      case '/app/pipeline':
        return <ConsultationPipelineMonitorView />;
      case '/app/reports':
        return <ReportsPlaceholderView />;
      case '/app/profile':
        return <ProfilePlaceholderView />;
      case '/app/settings':
        return <SettingsPlaceholderView />;
      case '/app/help':
        return <HelpPlaceholderView />;
      default: {
        const pathStr: string = currentPath;
        if (pathStr.startsWith('/app/patients/')) {
          const patientId = pathStr.replace('/app/patients/', '');
          return <PatientProfileView patientId={patientId} />;
        }
        if (pathStr.startsWith('/app/consultations/')) {
          if (pathStr.endsWith('/pipeline')) {
            const encounterId = pathStr.replace('/app/consultations/', '').replace('/pipeline', '');
            return <ConsultationPipelineMonitorView encounterId={encounterId} />;
          }
          const encounterId = pathStr.replace('/app/consultations/', '');
          return <ActiveSessionView encounterId={encounterId} />;
        }
        return <DashboardPlaceholderView />;
      }
    }
  };

  return (
    <AppShell>
      {session.requiresControlIdGate && !DEV_OPEN_ACCESS_MODE && <ClinicianAccessModal />}
      <Suspense fallback={<ViewLoadingFallback />}>{renderAuthenticatedView()}</Suspense>
    </AppShell>
  );
};

export default function App() {
  return (
    <RouterProvider>
      <AuthProvider>
        <ClinicalStateProvider>
          <AppRouterContent />
        </ClinicalStateProvider>
      </AuthProvider>
    </RouterProvider>
  );
}
