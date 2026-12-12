import React from 'react';
import { SpeakerTurn } from '../../types/clinical';
import { cn } from '../../utils/cn';

export interface TranscriptRowProps {
  turn: SpeakerTurn;
  className?: string;
}

export const TranscriptRow: React.FC<TranscriptRowProps> = ({ turn, className }) => {
  const roleStyles = {
    doctor: {
      label: 'Doctor',
      color: 'text-teal-700 font-semibold',
      barColor: 'bg-teal-600',
    },
    patient: {
      label: 'Patient',
      color: 'text-sky-700 font-semibold',
      barColor: 'bg-sky-600',
    },
    caregiver: {
      label: 'Caregiver',
      color: 'text-amber-800 font-semibold',
      barColor: 'bg-amber-600',
    },
    unknown: {
      label: `Speaker ${turn.speakerId}`,
      color: 'text-slate-600 font-medium',
      barColor: 'bg-slate-400',
    },
  }[turn.role];

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = Math.floor(secs % 60);
    return `${mins.toString().padStart(2, '0')}:${remainingSecs.toString().padStart(2, '0')}`;
  };

  return (
    <div
      className={cn(
        'group flex items-start gap-3 py-2.5 px-3 rounded hover:bg-slate-50 transition-colors text-xs',
        className
      )}
    >
      {/* Role Accent Line */}
      <div className={cn('w-1 self-stretch rounded-full shrink-0', roleStyles.barColor)} />

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className={roleStyles.color}>{roleStyles.label}</span>
          <span className="text-slate-300">·</span>
          <span className="text-[11px] font-mono tabular-nums text-slate-400">
            {formatTime(turn.startTime)} - {formatTime(turn.endTime)}
          </span>
          {turn.confidence < 0.85 && (
            <>
              <span className="text-slate-300">·</span>
              <span className="text-[10px] text-amber-700 font-medium">Low ASR Confidence</span>
            </>
          )}
        </div>

        <p className="text-slate-800 leading-relaxed text-xs">{turn.text}</p>
      </div>
    </div>
  );
};
