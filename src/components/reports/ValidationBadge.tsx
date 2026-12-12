import React from 'react';
import { ShieldCheck, Clock } from 'lucide-react';
import { ReportValidationStatus } from '../../types/reports';
import { cn } from '../../utils/cn';

interface ValidationBadgeProps {
  status: ReportValidationStatus;
  className?: string;
  variant?: 'badge' | 'detailed';
}

export const ValidationBadge: React.FC<ValidationBadgeProps> = ({
  status,
  className,
  variant = 'badge',
}) => {
  const isApproved = status === 'APPROVED';

  if (variant === 'detailed') {
    return (
      <div
        className={cn(
          'inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-semibold border',
          isApproved
            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
            : 'bg-amber-50 text-amber-900 border-amber-200',
          className
        )}
      >
        {isApproved ? (
          <>
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span>CLINICIAN VERIFIED</span>
          </>
        ) : (
          <>
            <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
            <span>PENDING PHYSICIAN VALIDATION</span>
          </>
        )}
      </div>
    );
  }

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 text-[11px] font-mono font-bold px-2 py-0.5 rounded-full border',
        isApproved
          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
          : 'bg-amber-50 text-amber-900 border-amber-200',
        className
      )}
    >
      {isApproved ? (
        <>
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
          <span>APPROVED</span>
        </>
      ) : (
        <>
          <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
          <span>PENDING</span>
        </>
      )}
    </span>
  );
};
