import React from 'react';
import { CheckCircle2, Loader2, AlertCircle, Clock } from 'lucide-react';
import { cn } from '../../utils/cn';

export type ExportStatusKind = 'READY' | 'GENERATING' | 'COMPLETED' | 'FAILED';

interface ExportStatusProps {
  format: 'PDF' | 'DOCX' | 'FHIR R4';
  status: ExportStatusKind;
  className?: string;
}

export const ExportStatus: React.FC<ExportStatusProps> = ({ format, status, className }) => {
  return (
    <div
      className={cn(
        'inline-flex items-center gap-1.5 text-xs font-medium px-2 py-0.5 rounded-lg border',
        status === 'READY' && 'bg-slate-50 text-slate-700 border-slate-200',
        status === 'GENERATING' && 'bg-teal-50 text-teal-800 border-teal-200 animate-pulse',
        status === 'COMPLETED' && 'bg-emerald-50 text-emerald-800 border-emerald-200 font-semibold',
        status === 'FAILED' && 'bg-rose-50 text-rose-800 border-rose-200',
        className
      )}
    >
      <span className="font-bold">{format}</span>
      <span className="text-slate-300">·</span>
      {status === 'READY' && (
        <span className="flex items-center gap-1 text-slate-600">
          <Clock className="w-3 h-3 text-slate-400" />
          Ready
        </span>
      )}
      {status === 'GENERATING' && (
        <span className="flex items-center gap-1 text-teal-700">
          <Loader2 className="w-3 h-3 animate-spin text-teal-600" />
          Generating...
        </span>
      )}
      {status === 'COMPLETED' && (
        <span className="flex items-center gap-1 text-emerald-700">
          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
          Ready
        </span>
      )}
      {status === 'FAILED' && (
        <span className="flex items-center gap-1 text-rose-700">
          <AlertCircle className="w-3 h-3 text-rose-600" />
          Failed
        </span>
      )}
    </div>
  );
};
