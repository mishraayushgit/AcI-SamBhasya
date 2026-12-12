import React from 'react';

/**
 * Global Demo Environment Indicator
 * Subtle, non-dominant banner communicating synthetic data.
 */
export const DemoEnvironmentBanner: React.FC = () => {
  return (
    <div className="bg-slate-900 text-slate-300 text-[11px] font-medium tracking-wide py-1 px-4 flex items-center justify-between border-b border-slate-800">
      <div className="flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-teal-400" />
        <span className="font-semibold text-slate-100">DEMO ENVIRONMENT</span>
        <span className="text-slate-500">·</span>
        <span className="text-slate-400">SYNTHETIC CLINICAL DATA ONLY</span>
      </div>
      <div className="hidden md:flex items-center gap-3 text-[10px] text-slate-400">
        <span>ASR ENGINE: DEEPGRAM NOVA-3 MEDICAL</span>
        <span className="text-slate-600">|</span>
        <span>FASTAPI BACKEND: LOCAL PORT 8000</span>
      </div>
    </div>
  );
};
