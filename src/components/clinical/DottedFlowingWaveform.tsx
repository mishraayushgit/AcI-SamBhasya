import React, { useState } from 'react';
import { motion } from 'motion/react';
import { AmbientAcousticVisualizer, VisualizerMode } from './AmbientAcousticVisualizer';
import { Activity, Sparkles, Waves } from 'lucide-react';
import { cn } from '../../utils/cn';

export interface DottedFlowingWaveformProps {
  isRecording?: boolean;
  isPaused?: boolean;
  volumeLevel?: number; // 0.0 to 1.0
  className?: string;
  doctorActive?: boolean;
  patientActive?: boolean;
  defaultMode?: VisualizerMode;
}

export const DottedFlowingWaveform: React.FC<DottedFlowingWaveformProps> = ({
  isRecording = true,
  isPaused = false,
  volumeLevel = 0.45,
  className,
  doctorActive = false,
  patientActive = false,
  defaultMode = 'ribbon',
}) => {
  // Mode toggle matching Reference Image 2: Ribbon Wave vs 3D Particle Orb
  const [visualMode, setVisualMode] = useState<VisualizerMode>(defaultMode);

  return (
    <div
      className={cn(
        'relative w-full h-56 bg-[#06060c] rounded-2xl border border-slate-800 shadow-xl overflow-hidden flex flex-col justify-between p-4 select-none',
        className
      )}
    >
      {/* ─────────────────────────────────────────────────────────────
          TOP TOOLBAR: Speaker Diarization Badges + Visualizer Mode Switcher
         ───────────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between text-xs z-10">
        <div className="flex items-center gap-2">
          {/* Doctor Pin Badge */}
          <div
            className={cn(
              'flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold transition-all border',
              doctorActive
                ? 'bg-blue-600/30 text-blue-300 border-blue-500/60 shadow-xs shadow-blue-500/20'
                : 'bg-white/5 text-slate-400 border-white/10'
            )}
          >
            <span
              className={cn(
                'w-1.5 h-1.5 rounded-full',
                doctorActive ? 'bg-blue-400 animate-ping' : 'bg-slate-500'
              )}
            />
            <span className="font-bold">PHYSICIAN</span>
          </div>

          {/* Patient Pin Badge */}
          <div
            className={cn(
              'flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold transition-all border',
              patientActive
                ? 'bg-emerald-600/30 text-emerald-300 border-emerald-500/60 shadow-xs shadow-emerald-500/20'
                : 'bg-white/5 text-slate-400 border-white/10'
            )}
          >
            <span
              className={cn(
                'w-1.5 h-1.5 rounded-full',
                patientActive ? 'bg-emerald-400 animate-ping' : 'bg-slate-500'
              )}
            />
            <span className="font-bold">PATIENT</span>
          </div>

          {/* Mode Switcher Buttons (Ref Img 2 styles: Ribbon Wave vs 3D Particle Orb) */}
          <div className="hidden sm:flex items-center gap-1 p-0.5 bg-white/5 rounded-xl border border-white/10 ml-2">
            <button
              type="button"
              onClick={() => setVisualMode('ribbon')}
              className={cn(
                'px-2.5 py-1 rounded-lg text-[10px] font-semibold transition-all cursor-pointer flex items-center gap-1',
                visualMode === 'ribbon'
                  ? 'bg-gradient-to-r from-violet-600 to-cyan-600 text-white font-bold shadow-xs'
                  : 'text-slate-400 hover:text-white'
              )}
              title="Harmonic Ribbon Wave (Ref Image 2 Right)"
            >
              <Waves className="w-3 h-3" />
              <span>Ribbon Wave</span>
            </button>

            <button
              type="button"
              onClick={() => setVisualMode('orb')}
              className={cn(
                'px-2.5 py-1 rounded-lg text-[10px] font-semibold transition-all cursor-pointer flex items-center gap-1',
                visualMode === 'orb'
                  ? 'bg-gradient-to-r from-amber-500 to-fuchsia-600 text-white font-bold shadow-xs'
                  : 'text-slate-400 hover:text-white'
              )}
              title="3D Particle Neural Orb (Ref Image 2 Left)"
            >
              <Sparkles className="w-3 h-3" />
              <span>Particle Orb</span>
            </button>
          </div>
        </div>

        {/* Telemetry info */}
        <div className="flex items-center gap-2 text-[10px] font-mono text-slate-400">
          <span className="hidden md:inline">SAMPLE RATE: 16,000 Hz</span>
          <span className="hidden md:inline">·</span>
          <span>PCM: 250ms</span>
          <span>·</span>
          <span className="text-violet-400 font-bold">DEEPGRAM NOVA-3</span>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          CENTER: HIGH-FIDELITY AMBIENT VISUALIZER CANVAS (REF IMAGE 2)
         ───────────────────────────────────────────────────────────── */}
      <div className="absolute inset-0 flex items-center justify-center">
        <AmbientAcousticVisualizer
          mode={visualMode}
          isActive={isRecording && !isPaused}
          volumeLevel={isPaused ? 0.05 : volumeLevel}
          activeSpeaker={doctorActive ? 'Doctor' : patientActive ? 'Patient' : 'None'}
          className="w-full h-full"
        />
      </div>

      {/* ─────────────────────────────────────────────────────────────
          BOTTOM STATUS BAR: Acoustic Stream Status & Telemetry
         ───────────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between text-[11px] text-slate-400 z-10 pt-1">
        <div className="flex items-center gap-2">
          <span
            className={cn(
              'w-2 h-2 rounded-full',
              isPaused ? 'bg-amber-400' : 'bg-emerald-400 animate-pulse'
            )}
          />
          <span className="font-medium text-slate-300">
            {isPaused ? 'Acoustic Stream Paused' : 'Deepgram Nova-3 Medical Acoustic Stream'}
          </span>
        </div>

        <div className="flex items-center gap-3 font-mono text-[10px]">
          <span>Volume: {Math.round(volumeLevel * 100)}%</span>
          <span>·</span>
          <span className="text-emerald-400">Invariant Protected</span>
        </div>
      </div>
    </div>
  );
};
