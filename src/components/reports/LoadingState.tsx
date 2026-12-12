import React from 'react';
import { Loader2 } from 'lucide-react';

interface LoadingStateProps {
  message?: string;
}

export const LoadingState: React.FC<LoadingStateProps> = ({
  message = 'Loading finalized clinical documentation...',
}) => {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 p-16 text-center shadow-2xs space-y-3">
      <Loader2 className="w-8 h-8 animate-spin text-teal-700 mx-auto" />
      <p className="text-xs font-semibold text-slate-700">{message}</p>
      <p className="text-[11px] text-slate-400 font-mono">ACI-SAMBHASYA REPORT ENGINE</p>
    </div>
  );
};
