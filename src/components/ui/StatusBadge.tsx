import React from 'react';
import { cn } from '../../utils/cn';

export type ClinicalSemanticStatus =
  | 'active'          // active clinical workflow (Teal/Blue)
  | 'verified'        // completed / clinician verified (Emerald/Green)
  | 'review_required' // review required / attention (Amber)
  | 'error'           // critical errors only (Rose/Red)
  | 'idle';           // neutral / queued (Slate)

export interface StatusBadgeProps {
  status: ClinicalSemanticStatus;
  label?: string;
  className?: string;
  pulse?: boolean;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  label,
  className,
  pulse = false,
}) => {
  const statusConfig = {
    active: {
      defaultLabel: 'Active Workflow',
      dotColor: 'bg-teal-600',
      textColor: 'text-teal-800',
      bgColor: 'bg-teal-50/80 border-teal-200/60',
    },
    verified: {
      defaultLabel: 'Clinician Verified',
      dotColor: 'bg-emerald-600',
      textColor: 'text-emerald-800',
      bgColor: 'bg-emerald-50/80 border-emerald-200/60',
    },
    review_required: {
      defaultLabel: 'Review Required',
      dotColor: 'bg-amber-600',
      textColor: 'text-amber-900',
      bgColor: 'bg-amber-50/80 border-amber-200/60',
    },
    error: {
      defaultLabel: 'Alert / Error',
      dotColor: 'bg-rose-600',
      textColor: 'text-rose-800',
      bgColor: 'bg-rose-50/80 border-rose-200/60',
    },
    idle: {
      defaultLabel: 'Standby',
      dotColor: 'bg-slate-400',
      textColor: 'text-slate-700',
      bgColor: 'bg-slate-100/80 border-slate-200/60',
    },
  };

  const current = statusConfig[status];
  const displayLabel = label || current.defaultLabel;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2 py-0.5 text-xs font-medium border rounded',
        current.bgColor,
        current.textColor,
        className
      )}
    >
      <span
        className={cn(
          'w-1.5 h-1.5 rounded-full shrink-0',
          current.dotColor,
          pulse && status === 'active' && 'animate-ping'
        )}
      />
      <span className="truncate">{displayLabel}</span>
    </span>
  );
};
