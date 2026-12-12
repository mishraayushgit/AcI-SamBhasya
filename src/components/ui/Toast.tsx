import React from 'react';
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from 'lucide-react';
import { cn } from '../../utils/cn';

export type ToastVariant = 'success' | 'warning' | 'error' | 'info';

export interface ToastProps {
  id?: string;
  variant?: ToastVariant;
  title: string;
  description?: string;
  onDismiss?: () => void;
  className?: string;
}

export const Toast: React.FC<ToastProps> = ({
  variant = 'info',
  title,
  description,
  onDismiss,
  className,
}) => {
  const icons = {
    success: <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />,
    warning: <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />,
    error: <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />,
    info: <Info className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />,
  };

  const borders = {
    success: 'border-emerald-200 bg-white shadow-sm',
    warning: 'border-amber-200 bg-white shadow-sm',
    error: 'border-rose-200 bg-white shadow-sm',
    info: 'border-teal-200 bg-white shadow-sm',
  };

  return (
    <div
      role="status"
      className={cn(
        'flex items-start gap-3 p-3.5 rounded-lg border max-w-sm w-full transition-all',
        borders[variant],
        className
      )}
    >
      {icons[variant]}
      <div className="flex-1 min-w-0">
        <h4 className="text-xs font-semibold text-slate-900 tracking-tight">{title}</h4>
        {description && <p className="text-[11px] text-slate-600 mt-0.5 leading-normal">{description}</p>}
      </div>
      {onDismiss && (
        <button
          onClick={onDismiss}
          className="text-slate-400 hover:text-slate-600 p-0.5 rounded cursor-pointer"
          aria-label="Dismiss toast"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
};
