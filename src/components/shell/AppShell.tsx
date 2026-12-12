import React, { useState } from 'react';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';

export interface AppShellProps {
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-white font-sans selection:bg-teal-100 selection:text-teal-900">
      <div className="flex flex-1 overflow-hidden relative">
        {/* Desktop Left Sidebar: ACI-SAMBHASYA */}
        <div className="hidden md:flex h-full">
          <Sidebar
            collapsed={sidebarCollapsed}
            onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
          />
        </div>

        {/* Mobile / Responsive Sidebar Drawer */}
        {mobileSidebarOpen && (
          <div
            className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs md:hidden"
            onClick={() => setMobileSidebarOpen(false)}
          >
            <div
              className="w-64 h-full bg-white shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <Sidebar onToggleCollapse={() => setMobileSidebarOpen(false)} />
            </div>
          </div>
        )}

        {/* Workstation Main Area: 1440x900 & 1920x1080 optimized */}
        <div className="flex flex-col flex-1 min-w-0 overflow-hidden bg-white">
          <Topbar onToggleSidebar={() => setMobileSidebarOpen(!mobileSidebarOpen)} />
          <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 max-w-[1920px] w-full mx-auto">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
};
