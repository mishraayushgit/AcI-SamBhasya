import React from 'react';
import { useRouter } from '../../context/RouterContext';
import {
  Mic,
  Activity,
  Sparkles,
  FileText,
  Tag,
  Clock,
  ShieldCheck,
} from 'lucide-react';
import { cn } from '../../utils/cn';

export interface ConsultationWorkspaceTabsProps {
  encounterId: string;
  activeTab: 'transcript' | 'pipeline' | 'intelligence' | 'soap' | 'coding' | 'timeline' | 'validation';
  className?: string;
}

export const ConsultationWorkspaceTabs: React.FC<ConsultationWorkspaceTabsProps> = ({
  encounterId,
  activeTab = 'pipeline',
  className,
}) => {
  const { navigate } = useRouter();

  const tabs = [
    {
      id: 'transcript',
      label: 'Live Transcript',
      icon: Mic,
      route: `/app/consultations/${encounterId}`,
    },
    {
      id: 'pipeline',
      label: 'Pipeline',
      icon: Activity,
      route: `/app/consultations/${encounterId}/pipeline`,
      badge: 'M1–M12',
    },
    {
      id: 'intelligence',
      label: 'Clinical Intelligence',
      icon: Sparkles,
      route: '/app/notes',
    },
    {
      id: 'soap',
      label: 'SOAP Note',
      icon: FileText,
      route: '/app/notes',
    },
    {
      id: 'coding',
      label: 'Coding',
      icon: Tag,
      route: '/app/coding',
    },
    {
      id: 'timeline',
      label: 'Timeline',
      icon: Clock,
      route: '/app/coding',
    },
    {
      id: 'validation',
      label: 'Validation',
      icon: ShieldCheck,
      route: '/app/validation',
    },
  ] as const;

  return (
    <div
      className={cn(
        'bg-white rounded-2xl border border-slate-200/90 p-1.5 shadow-2xs overflow-x-auto select-none',
        className
      )}
    >
      <div className="flex items-center gap-1 min-w-max">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => navigate(tab.route as any)}
              className={cn(
                'flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap',
                isActive
                  ? 'bg-blue-600 text-white shadow-xs shadow-blue-500/25 font-bold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
              )}
            >
              <Icon className={cn('w-3.5 h-3.5', isActive ? 'text-white' : 'text-slate-400')} />
              <span>{tab.label}</span>
              {'badge' in tab && tab.badge && (
                <span
                  className={cn(
                    'text-[10px] px-1.5 py-0.2 rounded-md font-mono font-bold',
                    isActive
                      ? 'bg-blue-700 text-white'
                      : 'bg-slate-100 text-slate-500 border border-slate-200/60'
                  )}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
