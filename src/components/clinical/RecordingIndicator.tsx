import React from 'react';
import { Mic, MicOff, Square, Play, Pause } from 'lucide-react';
import { motion } from 'motion/react';
import { RecordingState } from '../../context/ClinicalStateContext';
import { cn } from '../../utils/cn';

export interface RecordingIndicatorProps {
  state: RecordingState;
  durationSeconds?: number;
  onToggleRecord?: () => void;
  onStop?: () => void;
  className?: string;
}

export const RecordingIndicator: React.FC<RecordingIndicatorProps> = ({
  state,
  durationSeconds = 0,
  onToggleRecord,
  onStop,
  className,
}) => {
  const formatDuration = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const isRecording = state === 'recording';

  return (
    <div
      className={cn(
        'inline-flex items-center gap-3 px-3 py-1.5 rounded-lg border transition-all bg-white',
        isRecording
          ? 'border-rose-300 shadow-xs bg-rose-50/20'
          : 'border-slate-200 text-slate-600',
        className
      )}
    >
      <div className="flex items-center gap-2">
        {isRecording ? (
          <motion.div
            animate={{ scale: [1, 1.25, 1], opacity: [1, 0.6, 1] }}
            transition={{ repeat: Infinity, duration: 1.6, ease: 'easeInOut' }}
            className="w-2.5 h-2.5 rounded-full bg-rose-600"
          />
        ) : (
          <div className="w-2.5 h-2.5 rounded-full bg-slate-300" />
        )}

        <span className="text-xs font-semibold tracking-tight text-slate-800 uppercase">
          {isRecording ? 'Deepgram Nova-3 Active' : state === 'paused' ? 'Paused' : 'Mic Ready'}
        </span>
      </div>

      {/* Subtle simulated audio waveform bars */}
      {isRecording && (
        <div className="flex items-center gap-0.5 h-4 px-1" aria-hidden="true">
          {[0.6, 1, 0.4, 0.9, 0.5, 0.8, 0.3].map((heightScale, idx) => (
            <motion.div
              key={idx}
              animate={{ height: [`${heightScale * 40}%`, `${heightScale * 100}%`, `${heightScale * 40}%`] }}
              transition={{ repeat: Infinity, duration: 0.8 + idx * 0.15, ease: 'easeInOut' }}
              className="w-0.5 bg-rose-500 rounded-full min-h-[4px]"
            />
          ))}
        </div>
      )}

      {/* Duration Counter */}
      <span className="text-xs font-mono tabular-nums font-medium text-slate-700">
        {formatDuration(durationSeconds)}
      </span>

      {/* Action Controls */}
      <div className="flex items-center gap-1 border-l border-slate-200 pl-2">
        {onToggleRecord && (
          <button
            type="button"
            onClick={onToggleRecord}
            title={isRecording ? 'Pause Recording' : 'Start Recording'}
            className={cn(
              'p-1 rounded cursor-pointer transition-colors',
              isRecording
                ? 'text-amber-700 hover:bg-amber-100'
                : 'text-teal-700 hover:bg-teal-100'
            )}
          >
            {isRecording ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          </button>
        )}

        {onStop && isRecording && (
          <button
            type="button"
            onClick={onStop}
            title="Stop & Process"
            className="p-1 rounded text-rose-700 hover:bg-rose-100 cursor-pointer transition-colors"
          >
            <Square className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
};
