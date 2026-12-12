import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { AppRoute, BreadcrumbItem } from '../types/navigation';

interface RouterContextType {
  currentPath: AppRoute;
  navigate: (path: AppRoute) => void;
  breadcrumbs: BreadcrumbItem[];
  isPublicRoute: boolean;
}

const RouterContext = createContext<RouterContextType | undefined>(undefined);

export function getBreadcrumbsForRoute(route: AppRoute): BreadcrumbItem[] {
  if (route.startsWith('/app/consultations/') && route !== '/app/consultations/new') {
    if (route.endsWith('/pipeline')) {
      const encId = route.replace('/app/consultations/', '').replace('/pipeline', '');
      return [
        { label: 'Workspace', href: '/app/dashboard' },
        { label: 'Consultations', href: '/app/consultations' },
        { label: encId, href: `/app/consultations/${encId}` },
        { label: 'Pipeline Monitor', active: true },
      ];
    }
    return [
      { label: 'Workspace', href: '/app/dashboard' },
      { label: 'Consultations', href: '/app/consultations' },
      { label: 'Active Session', active: true },
    ];
  }

  switch (route) {
    case '/':
      return [{ label: 'Home', href: '/' }];
    case '/aci-sambhasya':
      return [{ label: 'Home', href: '/' }, { label: 'ACI-SAMBHASYA', href: '/aci-sambhasya', active: true }];
    case '/login':
      return [{ label: 'Home', href: '/' }, { label: 'Clinician Sign In', active: true }];
    case '/signup':
      return [{ label: 'Home', href: '/' }, { label: 'Request Access', active: true }];
    case '/profile-setup':
      return [{ label: 'Home', href: '/' }, { label: 'Clinician Profile Setup', active: true }];
    case '/app':
    case '/app/dashboard':
      return [{ label: 'Workspace', href: '/app/dashboard' }, { label: 'Clinical Dashboard', active: true }];
    case '/app/consultations':
      return [{ label: 'Workspace', href: '/app/dashboard' }, { label: 'Consultations', active: true }];
    case '/app/consultations/new':
      return [
        { label: 'Workspace', href: '/app/dashboard' },
        { label: 'Consultations', href: '/app/consultations' },
        { label: 'New Encounter Setup', active: true },
      ];
    case '/app/patients':
      return [{ label: 'Workspace', href: '/app/dashboard' }, { label: 'Patients', active: true }];
    case '/app/notes':
      return [{ label: 'Workspace', href: '/app/dashboard' }, { label: 'Clinical Intelligence (SOAP & Entities)', active: true }];
    case '/app/queues':
      return [{ label: 'Workspace', href: '/app/dashboard' }, { label: 'Queues', active: true }];
    case '/app/coding':
      return [{ label: 'Workspace', href: '/app/dashboard' }, { label: 'Clinical Coding & Timeline', active: true }];
    case '/app/validation':
      return [{ label: 'Workspace', href: '/app/dashboard' }, { label: 'Physician Validation Gate', active: true }];
    case '/app/pipeline':
      return [{ label: 'Workspace', href: '/app/dashboard' }, { label: 'Pipeline Monitor (M1–M12)', active: true }];
    case '/app/reports':
      return [{ label: 'Workspace', href: '/app/dashboard' }, { label: 'Clinical Reports', active: true }];
    case '/app/profile':
      return [{ label: 'Workspace', href: '/app/dashboard' }, { label: 'Physician Profile', active: true }];
    case '/app/settings':
      return [{ label: 'Workspace', href: '/app/dashboard' }, { label: 'Settings', active: true }];
    case '/app/help':
      return [{ label: 'Workspace', href: '/app/dashboard' }, { label: 'Help & Support', active: true }];
    default:
      if (route.startsWith('/app/patients/')) {
        return [
          { label: 'Workspace', href: '/app/dashboard' },
          { label: 'Patients', href: '/app/patients' },
          { label: 'Patient Profile', active: true },
        ];
      }
      return [{ label: 'Workspace', href: '/app/dashboard' }];
  }
}

export function RouterProvider({ children }: { children: ReactNode }) {
  const [currentPath, setCurrentPath] = useState<AppRoute>(() => {
    if (typeof window !== 'undefined') {
      const path = window.location.pathname as AppRoute;
      const validPaths: string[] = [
        '/',
        '/aci-sambhasya',
        '/enterprise',
        '/clinical-safety',
        '/about',
        '/login',
        '/signup',
        '/profile-setup',
        '/app',
        '/app/dashboard',
        '/app/consultations',
        '/app/consultations/new',
        '/app/patients',
        '/app/notes',
        '/app/queues',
        '/app/coding',
        '/app/validation',
        '/app/pipeline',
        '/app/reports',
        '/app/profile',
        '/app/settings',
        '/app/help',
      ];

      if (path && path !== '/' && (validPaths.includes(path) || path.startsWith('/app/consultations/') || path.startsWith('/app/patients/'))) {
        return path;
      }
    }
    return '/app/dashboard';
  });

  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname as AppRoute;
      setCurrentPath(path || '/');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback((path: AppRoute) => {
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', path);
    }
    setCurrentPath(path);
  }, []);

  const isPublicRoute = currentPath === '/' || currentPath === '/aci-sambhasya' || currentPath === '/login' || currentPath === '/signup' || currentPath === '/profile-setup';
  const breadcrumbs = getBreadcrumbsForRoute(currentPath);

  return (
    <RouterContext.Provider value={{ currentPath, navigate, breadcrumbs, isPublicRoute }}>
      {children}
    </RouterContext.Provider>
  );
}

export function useRouter() {
  const context = useContext(RouterContext);
  if (!context) {
    throw new Error('useRouter must be used within a RouterProvider');
  }
  return context;
}
