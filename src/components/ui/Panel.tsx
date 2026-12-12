import React, { HTMLAttributes } from 'react';
import { cn } from '../../utils/cn';

export interface PanelProps extends HTMLAttributes<HTMLDivElement> {
  title?: string;
  subtitle?: string;
  badge?: React.ReactNode;
  headerAction?: React.ReactNode;
  footer?: React.ReactNode;
}

export const Panel: React.FC<PanelProps> = ({
  className,
  title,
  subtitle,
  badge,
  headerAction,
  footer,
  children,
  ...props
}) => {
  return (
    <section
      className={cn(
        'bg-white border border-slate-200 rounded-lg flex flex-col overflow-hidden',
        className
      )}
      {...props}
    >
      {(title || headerAction || badge) && (
        <header className="px-4 py-3 border-b border-slate-100 flex items-center justify-between gap-3 bg-slate-50/50">
          <div className="flex items-center gap-2.5 min-w-0">
            {title && (
              <h2 className="text-xs font-semibold text-slate-800 uppercase tracking-wider truncate">
                {title}
              </h2>
            )}
            {subtitle && (
              <span className="text-xs text-slate-500 font-normal truncate hidden sm:inline">
                {subtitle}
              </span>
            )}
            {badge && <div className="shrink-0">{badge}</div>}
          </div>
          {headerAction && <div className="flex items-center gap-1.5 shrink-0">{headerAction}</div>}
        </header>
      )}

      <div className="p-4 flex-1 overflow-auto">{children}</div>

      {footer && (
        <footer className="px-4 py-2.5 bg-slate-50/60 border-t border-slate-100 text-xs text-slate-500">
          {footer}
        </footer>
      )}
    </section>
  );
};
