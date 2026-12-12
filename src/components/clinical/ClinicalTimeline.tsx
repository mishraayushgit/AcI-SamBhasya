import React from 'react';
import { Clock } from 'lucide-react';
import { ClinicalEvent } from '../../types/clinical';
import { cn } from '../../utils/cn';

export interface ClinicalTimelineProps {
  events: ClinicalEvent[];
  className?: string;
}

export const ClinicalTimeline: React.FC<ClinicalTimelineProps> = ({ events, className }) => {
  if (!events || events.length === 0) {
    return (
      <div className="text-xs text-slate-500 py-3 italic">
        No temporal milestones detected yet.
      </div>
    );
  }

  return (
    <div className={cn('relative pl-4 space-y-4 border-l border-slate-200 text-xs', className)}>
      {events.map((event) => (
        <div key={event.id} className="relative group">
          {/* Node marker */}
          <div className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-white border-2 border-teal-600" />

          <div>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-slate-800">{event.timestampDescription}</span>
              <span className="text-[10px] uppercase tracking-wider text-slate-400 font-mono">
                {event.category.replace('_', ' ')}
              </span>
            </div>
            <p className="text-slate-600 mt-0.5 leading-normal">{event.description}</p>
          </div>
        </div>
      ))}
    </div>
  );
};
