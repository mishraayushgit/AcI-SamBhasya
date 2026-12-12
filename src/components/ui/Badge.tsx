import React, { HTMLAttributes } from 'react';
import { cn } from '../../utils/cn';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: 'neutral' | 'teal' | 'emerald' | 'amber' | 'rose' | 'slate';
  size?: 'sm' | 'md';
}

export const Badge: React.FC<BadgeProps> = ({
  className,
  variant = 'neutral',
  size = 'md',
  children,
  ...props
}) => {
  const baseStyles = 'inline-flex items-center font-medium rounded tracking-normal whitespace-nowrap';

  const sizeStyles = {
    sm: 'text-[11px] px-1.5 py-0.5 gap-1',
    md: 'text-xs px-2 py-0.5 gap-1.5',
  };

  const variantStyles = {
    neutral: 'bg-slate-100 text-slate-700 border border-slate-200/60',
    teal: 'bg-teal-50 text-teal-800 border border-teal-200/60',
    emerald: 'bg-emerald-50 text-emerald-800 border border-emerald-200/60',
    amber: 'bg-amber-50 text-amber-900 border border-amber-200/60',
    rose: 'bg-rose-50 text-rose-800 border border-rose-200/60',
    slate: 'bg-slate-800 text-slate-100',
  };

  return (
    <span className={cn(baseStyles, sizeStyles[size], variantStyles[variant], className)} {...props}>
      {children}
    </span>
  );
};
