import React from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '../../utils/cn';

export interface LoadingStateProps {
  title?: string;
  description?: string;
  variant?: 'inline' | 'card' | 'fullscreen';
  className?: string;
}

export const LoadingState: React.FC<LoadingStateProps> = ({
  title = 'Processing clinical data...',
  description = 'Connecting to ACI-SAMBHASYA clinical intelligence engine.',
  variant = 'card',
  className,
}) => {
  if (variant === 'inline') {
    return (
      <div className={cn('flex items-center gap-2 text-xs text-slate-500 py-2', className)}>
        <Loader2 className="w-3.5 h-3.5 animate-spin text-teal-600" />
        <span>{title}</span>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center text-center p-8 rounded-lg',
        variant === 'card' && 'bg-white border border-slate-200 min-h-[220px]',
        variant === 'fullscreen' && 'min-h-[400px]',
        className
      )}
    >
      <div className="w-9 h-9 rounded-full bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-700 mb-3">
        <Loader2 className="w-5 h-5 animate-spin" />
      </div>
      <h3 className="text-sm font-medium text-slate-900">{title}</h3>
      {description && <p className="text-xs text-slate-500 max-w-sm mt-1">{description}</p>}
    </div>
  );
};
