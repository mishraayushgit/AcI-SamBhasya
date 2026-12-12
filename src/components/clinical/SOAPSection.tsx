import React from 'react';
import { Check, Edit2, ShieldAlert } from 'lucide-react';
import { cn } from '../../utils/cn';

export interface SOAPSectionProps {
  sectionKey: 'S' | 'O' | 'A' | 'P';
  title: string;
  subtitle?: string;
  isVerified?: boolean;
  onVerify?: () => void;
  onEdit?: () => void;
  children: React.ReactNode;
  className?: string;
}

export const SOAPSection: React.FC<SOAPSectionProps> = ({
  sectionKey,
  title,
  subtitle,
  isVerified = false,
  onVerify,
  onEdit,
  children,
  className,
}) => {
  const sectionColors = {
    S: 'border-l-sky-600 bg-sky-50/20',
    O: 'border-l-teal-600 bg-teal-50/20',
    A: 'border-l-indigo-600 bg-indigo-50/20',
    P: 'border-l-emerald-600 bg-emerald-50/20',
  };

  return (
    <section
      className={cn(
        'bg-white border border-slate-200 border-l-4 rounded-lg overflow-hidden transition-all',
        sectionColors[sectionKey],
        className
      )}
    >
      <header className="px-4 py-3 border-b border-slate-100 flex items-center justify-between gap-3 bg-slate-50/40">
        <div className="flex items-center gap-2.5">
          <span className="w-6 h-6 rounded bg-slate-900 text-white font-bold text-xs flex items-center justify-center shrink-0">
            {sectionKey}
          </span>
          <div>
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">{title}</h3>
            {subtitle && <p className="text-[11px] text-slate-500">{subtitle}</p>}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isVerified ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200/60">
              <Check className="w-3 h-3 text-emerald-600" />
              <span>CLINICIAN VERIFIED</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-900 bg-amber-50 px-2 py-0.5 rounded border border-amber-200/60">
              <ShieldAlert className="w-3 h-3 text-amber-600" />
              <span>REVIEW REQUIRED</span>
            </span>
          )}

          {onEdit && (
            <button
              onClick={onEdit}
              title="Edit Section"
              className="p-1 text-slate-500 hover:text-slate-800 rounded hover:bg-slate-100 cursor-pointer"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>
          )}

          {onVerify && !isVerified && (
            <button
              onClick={onVerify}
              className="px-2 py-0.5 text-[11px] font-medium text-emerald-800 bg-emerald-100/70 hover:bg-emerald-200/70 rounded cursor-pointer transition-colors"
            >
              Verify
            </button>
          )}
        </div>
      </header>

      <div className="p-4 text-xs text-slate-800 space-y-3 leading-relaxed">{children}</div>
    </section>
  );
};
