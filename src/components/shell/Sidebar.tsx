import React from 'react';
import {
  LayoutDashboard,
  PlusCircle,
  FileText,
  Users,
  Layers,
  Settings,
  UserCheck,
  ShieldCheck,
  BarChart3,
  LogOut,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useRouter } from '../../context/RouterContext';
import { useAuth } from '../../context/AuthContext';
import { AppRoute } from '../../types/navigation';
import { cn } from '../../utils/cn';

export interface SidebarProps {
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  className?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({
  collapsed = false,
  onToggleCollapse,
  className,
}) => {
  const { currentPath, navigate } = useRouter();
  const { session, logout } = useAuth();

  const isAdmin = session.user?.role?.toLowerCase() === 'admin';

  // Navigation Items Grouped per Enterprise Specification
  const workNav = [
    { label: 'Dashboard', path: '/app/dashboard' as AppRoute, icon: LayoutDashboard },
    { label: 'New consultation', path: '/app/consultations/new' as AppRoute, icon: PlusCircle },
    { label: 'Notes', path: '/app/notes' as AppRoute, icon: FileText, count: 3, hasOverdue: true },
    { label: 'Queues', path: '/app/queues' as AppRoute, icon: Layers, count: 7 },
    { label: 'Patients', path: '/app/patients' as AppRoute, icon: Users },
  ];

  const setupNav = [
    { label: 'Settings', path: '/app/settings' as AppRoute, icon: Settings },
  ];

  const adminNav = [
    { label: 'Users', path: '/app/reports' as AppRoute, icon: UserCheck },
    { label: 'Audit log', path: '/app/pipeline' as AppRoute, icon: ShieldCheck },
    { label: 'Reports', path: '/app/reports' as AppRoute, icon: BarChart3 },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const renderNavItem = (item: {
    label: string;
    path: AppRoute;
    icon: React.ComponentType<{ className?: string }>;
    count?: number;
    hasOverdue?: boolean;
  }) => {
    const isActive =
      currentPath === item.path ||
      (item.path === '/app/dashboard' && currentPath === '/app') ||
      (item.path === '/app/consultations/new' && currentPath.startsWith('/app/consultations/'));
    const Icon = item.icon;

    return (
      <button
        key={item.label}
        type="button"
        onClick={() => navigate(item.path)}
        title={collapsed ? item.label : undefined}
        className={cn(
          'w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium transition-colors cursor-pointer text-left rounded-r-[4px]',
          isActive
            ? 'bg-[#F6F7F9] border-l-2 border-l-[#0B5E6B] text-[#0B5E6B] font-semibold'
            : 'text-[#1B2430] hover:bg-[#F6F7F9] hover:text-[#1B2430] border-l-2 border-l-transparent',
          collapsed && 'justify-center px-0 border-l-0'
        )}
      >
        <Icon
          className={cn(
            'w-4 h-4 shrink-0 transition-colors',
            isActive ? 'text-[#0B5E6B]' : 'text-[#5B6673]'
          )}
        />
        {!collapsed && (
          <div className="flex items-center justify-between flex-1 min-w-0">
            <span className="truncate">{item.label}</span>
            {typeof item.count === 'number' && (
              <span
                className={cn(
                  'text-[11px] font-medium tabular-nums ml-1',
                  item.hasOverdue ? 'text-[#B42318] font-semibold' : 'text-[#5B6673]'
                )}
              >
                {item.count}
              </span>
            )}
          </div>
        )}
      </button>
    );
  };

  return (
    <aside
      className={cn(
        'h-full bg-white text-[#1B2430] flex flex-col border-r border-[#E3E6EA] select-none z-10 shrink-0 font-sans',
        collapsed ? 'w-14' : 'w-60',
        className
      )}
    >
      {/* Sidebar Header / Collapse Button */}
      <div className="h-14 px-3 flex items-center justify-between border-b border-[#E3E6EA] shrink-0">
        {!collapsed ? (
          <span className="text-xs font-semibold text-[#5B6673] tracking-wide uppercase px-1">
            Navigation
          </span>
        ) : null}

        {onToggleCollapse && (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className={cn(
              'p-1.5 text-[#5B6673] hover:text-[#1B2430] hover:bg-[#F6F7F9] rounded-[4px] transition-colors cursor-pointer',
              collapsed && 'mx-auto'
            )}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        )}
      </div>

      {/* Navigation Body */}
      <div className="flex-1 py-3 px-2 flex flex-col justify-between overflow-y-auto space-y-4">
        <div className="space-y-4">
          {/* Work Group */}
          <div className="space-y-0.5">
            {!collapsed && (
              <div className="px-3 pb-1 text-[11px] font-medium text-[#5B6673]">
                Work
              </div>
            )}
            {workNav.map(renderNavItem)}
          </div>

          {/* Setup Group */}
          <div className="space-y-0.5 pt-2 border-t border-[#E3E6EA]">
            {!collapsed && (
              <div className="px-3 pb-1 text-[11px] font-medium text-[#5B6673]">
                Setup
              </div>
            )}
            {setupNav.map(renderNavItem)}
          </div>

          {/* Admin Group (Conditional) */}
          {isAdmin && (
            <div className="space-y-0.5 pt-2 border-t border-[#E3E6EA]">
              {!collapsed && (
                <div className="px-3 pb-1 text-[11px] font-medium text-[#5B6673]">
                  Admin
                </div>
              )}
              {adminNav.map(renderNavItem)}
            </div>
          )}
        </div>

        {/* Bottom Section: Version & Sign out */}
        <div className="pt-2 border-t border-[#E3E6EA] space-y-1">
          <button
            type="button"
            onClick={handleLogout}
            title={collapsed ? 'Sign out' : undefined}
            className={cn(
              'w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-[#5B6673] hover:text-[#B42318] hover:bg-[#F6F7F9] rounded-[4px] transition-colors cursor-pointer text-left',
              collapsed && 'justify-center px-0'
            )}
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!collapsed && <span>Sign out</span>}
          </button>

          {!collapsed && (
            <div className="px-3 pt-2 text-[11px] text-[#5B6673] font-mono">
              v2.4.0 · ACI-SAMBHASYA
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};
