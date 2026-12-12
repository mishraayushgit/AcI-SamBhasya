import React from 'react';
import { ShieldCheck, AlertTriangle } from 'lucide-react';
import { ValidationGateStatus } from '../../types/clinical';
import { cn } from '../../utils/cn';

export interface ValidationStatusProps {
  status: ValidationGateStatus;
  onInitiateValidation?: () => void;
  className?: string;
}

export const ValidationStatus: React.FC<ValidationStatusProps> = ({
  status,
  onInitiateValidation,
  className,
}) => {
  const isReady = status.isEligibleForExport;

  return (
    <div
      className={cn(
        'p-4 rounded-lg border flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs',
        isReady
          ? 'bg-emerald-50/50 border-emerald-200 text-emerald-950'
          : 'bg-amber-50/50 border-amber-200 text-amber-950',
        className
      )}
    >
      <div className="flex items-start gap-3">
        <div
          className={cn(
            'w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5',
            isReady ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
          )}
        >
          {isReady ? <ShieldCheck className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
        </div>
        <div>
          <div className="flex items-center gap-2 font-bold tracking-tight">
            <span>{isReady ? 'Ready for EHR Export & Digital Sign-off' : 'Clinician Validation Incomplete'}</span>
            <span className="font-mono tabular-nums text-[11px] px-1.5 py-0.2 rounded bg-white/80 border border-black/5">
              {status.overallCompletenessScore}% Completeness
            </span>
          </div>
          <div className="text-[11px] text-slate-600 mt-1 flex flex-wrap gap-x-3 gap-y-0.5">
            <span>{status.unverifiedAssessmentsCount} unverified assessments</span>
            <span aria-hidden="true">·</span>
            <span>{status.unverifiedPlanItemsCount} unverified plan items</span>
            {status.unacknowledgedSafetyAlertsCount > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-rose-700 font-semibold">
                  {status.unacknowledgedSafetyAlertsCount} unacknowledged safety alerts
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      {onInitiateValidation && !isReady && (
        <button
          onClick={onInitiateValidation}
          className="px-3.5 py-1.5 bg-slate-900 text-white rounded text-xs font-semibold hover:bg-slate-800 transition-colors shrink-0 cursor-pointer"
        >
          Review & Sign
        </button>
      )}
    </div>
  );
};
