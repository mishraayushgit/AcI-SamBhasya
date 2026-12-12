import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { cn } from '../../utils/cn';

export const ClinicalGovernanceBadge: React.FC<{ className?: string }> = ({ className }) => {
  return (
    <div
      className={cn(
        'inline-flex items-center gap-2 px-2.5 py-1 bg-teal-50/60 border border-teal-200/50 rounded text-[11px] text-teal-900',
        className
      )}
    >
      <ShieldCheck className="w-3.5 h-3.5 text-teal-700 shrink-0" />
      <div className="flex items-center gap-1 font-medium tracking-tight whitespace-nowrap">
        <span className="text-teal-800">AI ASSISTS</span>
        <span className="text-teal-400">→</span>
        <span className="text-amber-800">CLINICIAN REVIEWS</span>
        <span className="text-teal-400">→</span>
        <span className="text-emerald-800 font-semibold">CLINICIAN VALIDATES</span>
      </div>
    </div>
  );
};
