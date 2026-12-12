import React from 'react';
import { Check, Loader2, AlertCircle, Clock } from 'lucide-react';
import { PipelineStepState } from '../../types/clinical';
import { cn } from '../../utils/cn';

export interface PipelineStepProps {
  step: PipelineStepState;
  isActive?: boolean;
  onClick?: () => void;
  className?: string;
}

export const PipelineStep: React.FC<PipelineStepProps> = ({
  step,
  isActive = false,
  onClick,
  className,
}) => {
  const statusIcons = {
    idle: <Clock className="w-3.5 h-3.5 text-slate-400" />,
    queued: <Clock className="w-3.5 h-3.5 text-slate-500" />,
    processing: <Loader2 className="w-3.5 h-3.5 animate-spin text-teal-600" />,
    completed: <Check className="w-3.5 h-3.5 text-emerald-600" />,
    failed: <AlertCircle className="w-3.5 h-3.5 text-rose-600" />,
    requires_review: <AlertCircle className="w-3.5 h-3.5 text-amber-600" />,
  };

  const statusBorder = {
    idle: 'border-slate-200 bg-white text-slate-700',
    queued: 'border-slate-200 bg-slate-50/50 text-slate-700',
    processing: 'border-teal-400 bg-teal-50/40 text-teal-950 ring-1 ring-teal-400',
    completed: 'border-emerald-200 bg-emerald-50/20 text-slate-900',
    failed: 'border-rose-300 bg-rose-50/30 text-rose-950',
    requires_review: 'border-amber-300 bg-amber-50/30 text-amber-950',
  }[step.status];

  return (
    <div
      onClick={onClick}
      className={cn(
        'flex items-center gap-3 p-3 rounded-lg border transition-all text-xs select-none',
        statusBorder,
        isActive && 'ring-2 ring-slate-900',
        onClick && 'cursor-pointer hover:shadow-xs',
        className
      )}
    >
      {/* Module Code Badge */}
      <span className="w-7 h-7 rounded bg-slate-900 text-white font-mono font-bold text-xs flex items-center justify-center shrink-0">
        {step.id}
      </span>

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <h4 className="font-semibold text-slate-900 truncate tracking-tight">{step.name}</h4>
          <span className="shrink-0">{statusIcons[step.status]}</span>
        </div>
        <p className="text-[11px] text-slate-500 truncate mt-0.5">{step.description}</p>
      </div>

      {step.durationMs && (
        <span className="text-[10px] font-mono tabular-nums text-slate-400 shrink-0">
          {(step.durationMs / 1000).toFixed(1)}s
        </span>
      )}
    </div>
  );
};
