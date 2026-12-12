import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { cn } from '../../utils/cn';

export interface MomentFlagItem {
  id: string;
  timestamp: string;
  label: string;
}

export interface LiveAudioWaveformProps {
  stream: MediaStream | null;
  isRecording: boolean;
  isPaused: boolean;
  isOffTheRecord?: boolean;
  durationSeconds: number;
  momentFlags?: MomentFlagItem[];
  onFlagClick?: (timestamp: string, flag: MomentFlagItem) => void;
  compact?: boolean;
  onAudioQualityEvaluated?: (quality: 'Good' | 'Noisy' | 'Very quiet') => void;
  onMicDisconnected?: () => void;
  className?: string;
}

export const LiveAudioWaveform: React.FC<LiveAudioWaveformProps> = ({
  stream,
  isRecording,
  isPaused,
  isOffTheRecord = false,
  durationSeconds,
  momentFlags = [],
  onFlagClick,
  compact = false,
  onAudioQualityEvaluated,
  onMicDisconnected,
  className,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Audio Context & Analyser references
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceNodeRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const animFrameIdRef = useRef<number | null>(null);

  // State indicators
  const [isClipping, setIsClipping] = useState(false);
  const [isNoAudioWarning, setIsNoAudioWarning] = useState(false);
  const [isMicDisconnected, setIsMicDisconnected] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [ariaLevelText, setAriaLevelText] = useState('Recording, audio level good');

  // Hovered flag state for timeline tooltip
  const [hoveredFlag, setHoveredFlag] = useState<{
    flag: MomentFlagItem;
    xPercent: number;
  } | null>(null);

  // Metrics for audio quality evaluation
  const audioMetricsRef = useRef<{
    sampleCount: number;
    sumRms: number;
    clippingEvents: number;
    silentFrames: number;
  }>({
    sampleCount: 0,
    sumRms: 0,
    clippingEvents: 0,
    silentFrames: 0,
  });

  // Ring buffer of 240 amplitude samples (0.02 = flat line baseline)
  const ringBufferRef = useRef<number[]>(new Array(240).fill(0.02));
  const lastSamplePushTimeRef = useRef<number>(0);
  const clippingStartTimeRef = useRef<number | null>(null);
  const lastAudioActivityTimeRef = useRef<number>(Date.now());
  const lastAriaAnnouncementTimeRef = useRef<number>(0);
  const reducedMotionLevelRef = useRef<number>(0);

  // Check prefers-reduced-motion
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);

    const listener = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener('change', listener);
    return () => mediaQuery.removeEventListener('change', listener);
  }, []);

  // Format MM:SS for display and timeline ticks
  const formatTime = useCallback((totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }, []);

  // Parse MM:SS to seconds
  const parseTimeToSeconds = useCallback((timeStr: string) => {
    const parts = timeStr.split(':');
    if (parts.length === 2) {
      return parseInt(parts[0], 10) * 60 + parseInt(parts[1], 10);
    }
    return 0;
  }, []);

  // Listen to track disconnection on mediaStream
  useEffect(() => {
    if (!stream) return;

    const audioTracks = stream.getAudioTracks();
    if (audioTracks.length === 0) return;

    const track = audioTracks[0];
    const handleEnded = () => {
      setIsMicDisconnected(true);
      onMicDisconnected?.();
    };

    track.addEventListener('ended', handleEnded);
    return () => {
      track.removeEventListener('ended', handleEnded);
    };
  }, [stream, onMicDisconnected]);

  // Initialize Web Audio API AnalyserNode on stream
  useEffect(() => {
    if (!stream) return;

    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;

      const audioCtx = new AudioCtx();
      audioContextRef.current = audioCtx;

      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 512;
      analyser.smoothingTimeConstant = 0.25;
      analyserRef.current = analyser;

      const source = audioCtx.createMediaStreamSource(stream);
      source.connect(analyser);
      sourceNodeRef.current = source;
      setIsMicDisconnected(false);
    } catch (err) {
      console.warn('Web Audio initialization error in waveform:', err);
    }

    return () => {
      if (sourceNodeRef.current) {
        try {
          sourceNodeRef.current.disconnect();
        } catch {}
        sourceNodeRef.current = null;
      }
      if (audioContextRef.current) {
        audioContextRef.current.close().catch(() => {});
        audioContextRef.current = null;
      }
      analyserRef.current = null;
    };
  }, [stream]);

  // Main RAF loop: computes RMS, manages ring buffer, and draws to Canvas
  useEffect(() => {
    let isCancelled = false;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Buffer for time-domain waveform data
    const timeDomainBuffer = new Float32Array(512);

    const render = (timestamp: number) => {
      if (isCancelled) return;

      // Handle tab visibility to save battery and CPU
      if (document.visibilityState === 'hidden') {
        animFrameIdRef.current = requestAnimationFrame(render);
        return;
      }

      // Check canvas dimensions and Retina scale
      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      const displayWidth = Math.floor(rect.width);
      const displayHeight = compact ? 38 : 46;

      if (canvas.width !== displayWidth * dpr || canvas.height !== displayHeight * dpr) {
        canvas.width = displayWidth * dpr;
        canvas.height = displayHeight * dpr;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, displayWidth, displayHeight);

      // 1. COMPUTE RMS AND PEAK
      let rms = 0.02; // baseline
      let peak = 0;

      if (analyserRef.current && isRecording && !isPaused && !isOffTheRecord) {
        analyserRef.current.getFloatTimeDomainData(timeDomainBuffer);
        let sumSquares = 0;
        for (let i = 0; i < timeDomainBuffer.length; i++) {
          const val = timeDomainBuffer[i];
          const absVal = Math.abs(val);
          if (absVal > peak) peak = absVal;
          sumSquares += val * val;
        }
        rms = Math.sqrt(sumSquares / timeDomainBuffer.length);

        // Track audio metrics for summary
        audioMetricsRef.current.sampleCount += 1;
        audioMetricsRef.current.sumRms += rms;

        // Clipping detection: peak > 0.95 for > 300 ms
        if (peak > 0.95) {
          audioMetricsRef.current.clippingEvents += 1;
          if (!clippingStartTimeRef.current) {
            clippingStartTimeRef.current = timestamp;
          } else if (timestamp - clippingStartTimeRef.current > 300) {
            setIsClipping(true);
          }
        } else {
          clippingStartTimeRef.current = null;
          setIsClipping(false);
        }

        // Silence / activity detection (20s)
        if (rms > 0.015) {
          lastAudioActivityTimeRef.current = Date.now();
          setIsNoAudioWarning(false);
        } else {
          audioMetricsRef.current.silentFrames += 1;
          if (Date.now() - lastAudioActivityTimeRef.current > 20000) {
            setIsNoAudioWarning(true);
          }
        }
      }

      // 2. UPDATE RING BUFFER AT ~30 FPS (every 33ms)
      if (timestamp - lastSamplePushTimeRef.current >= 33) {
        lastSamplePushTimeRef.current = timestamp;

        if (isRecording && !isPaused && !isOffTheRecord) {
          // Normal active recording: amplify rms slightly for clear visual differentiation
          const normalized = Math.min(1.0, Math.max(0.02, rms * 4.2));
          ringBufferRef.current.push(normalized);
          ringBufferRef.current.shift();
          reducedMotionLevelRef.current = normalized;
        } else if (isOffTheRecord) {
          // Off the record: silent baseline
          ringBufferRef.current.push(0.02);
          ringBufferRef.current.shift();
          reducedMotionLevelRef.current = 0.02;
        }
        // If isPaused: do not push, freeze buffer!
      }

      // 3. PERIODIC ACCESSIBILITY ANNOUNCEMENT (every 2000ms)
      if (Date.now() - lastAriaAnnouncementTimeRef.current > 2000) {
        lastAriaAnnouncementTimeRef.current = Date.now();
        if (isMicDisconnected) {
          setAriaLevelText('Microphone disconnected');
        } else if (isOffTheRecord) {
          setAriaLevelText('Recording paused, off the record active');
        } else if (isPaused) {
          setAriaLevelText('Recording paused');
        } else if (isClipping) {
          setAriaLevelText('Recording, audio level loud / clipping');
        } else if (rms < 0.015) {
          setAriaLevelText('Recording, audio level quiet or silent');
        } else {
          setAriaLevelText('Recording, audio level good');
        }
      }

      // 4. DRAWING (Crisp light clinical theme on clean white surface)
      const accentColor = '#0B5E6B';
      const mutedColor = '#5B6673';

      if (prefersReducedMotion) {
        // Reduced Motion alternative: single horizontal level bar updating at 5 fps
        const barY = Math.floor(displayHeight / 2) - 3;
        const maxBarWidth = displayWidth - 16;
        const currentFillWidth = Math.max(8, maxBarWidth * reducedMotionLevelRef.current);

        ctx.fillStyle = '#E3E6EA';
        ctx.fillRect(8, barY, maxBarWidth, 6);

        ctx.fillStyle = isPaused || isOffTheRecord ? mutedColor : accentColor;
        ctx.fillRect(8, barY, currentFillWidth, 6);
      } else {
        // Standard waveform: scrolling thin vertical bars (2px wide, 2px gap, stride = 4px)
        const stride = 4;
        const barWidth = 2;
        const maxBars = Math.floor(displayWidth / stride);
        const ringBuffer = ringBufferRef.current;
        const startIdx = Math.max(0, ringBuffer.length - maxBars);
        const visibleSamples = ringBuffer.slice(startIdx);

        ctx.fillStyle = isPaused || isOffTheRecord ? mutedColor : accentColor;

        const maxBarHeight = displayHeight - 8;
        const minBarHeight = 2.5; // Silence rendered as a quiet flat line

        for (let i = 0; i < visibleSamples.length; i++) {
          const sample = visibleSamples[i];
          const barHeight = Math.max(minBarHeight, sample * maxBarHeight);
          const x = displayWidth - (visibleSamples.length - i) * stride;
          const y = (displayHeight - barHeight) / 2;

          // Draw rounded vertical bar
          ctx.beginPath();
          if (typeof ctx.roundRect === 'function') {
            ctx.roundRect(x, y, barWidth, barHeight, 1);
          } else {
            ctx.rect(x, y, barWidth, barHeight);
          }
          ctx.fill();
        }
      }

      ctx.restore();

      animFrameIdRef.current = requestAnimationFrame(render);
    };

    animFrameIdRef.current = requestAnimationFrame(render);

    return () => {
      isCancelled = true;
      if (animFrameIdRef.current) {
        cancelAnimationFrame(animFrameIdRef.current);
        animFrameIdRef.current = null;
      }
    };
  }, [isRecording, isPaused, isOffTheRecord, compact, prefersReducedMotion, isMicDisconnected]);

  // Compute and report audio quality on stop or unmount
  useEffect(() => {
    return () => {
      const { sampleCount, sumRms, clippingEvents } = audioMetricsRef.current;
      if (sampleCount > 0 && onAudioQualityEvaluated) {
        const avgRms = sumRms / sampleCount;
        let quality: 'Good' | 'Noisy' | 'Very quiet' = 'Good';
        if (avgRms < 0.02) {
          quality = 'Very quiet';
        } else if (clippingEvents > 15 || avgRms > 0.45) {
          quality = 'Noisy';
        } else {
          quality = 'Good';
        }
        onAudioQualityEvaluated(quality);
      }
    };
  }, [onAudioQualityEvaluated]);

  // Timeline ticks calculation: elapsed time ticks every 30s
  const timelineTicks = useMemo(() => {
    const ticks: { seconds: number; label: string; xPercent: number }[] = [];
    const maxSeconds = Math.max(30, durationSeconds);
    const step = 30;

    for (let s = 0; s <= maxSeconds; s += step) {
      const xPercent = maxSeconds > 0 ? (s / maxSeconds) * 100 : 0;
      ticks.push({
        seconds: s,
        label: formatTime(s),
        xPercent,
      });
    }
    return ticks;
  }, [durationSeconds, formatTime]);

  return (
    <div
      ref={containerRef}
      className={cn(
        'w-full bg-white border border-[#E3E6EA] rounded-[6px] overflow-hidden select-none',
        compact ? 'h-auto p-2' : 'p-3',
        className
      )}
    >
      {/* Top Header Row of Waveform Strip */}
      <div className="flex items-center justify-between gap-3 mb-1.5 px-0.5">
        <div className="flex items-center gap-3 text-xs">
          {/* Audio Input State Indicators */}
          {isMicDisconnected ? (
            <span className="font-semibold text-[#B42318] text-xs">
              Microphone disconnected
            </span>
          ) : isClipping ? (
            <span className="font-semibold text-[#B54708] text-xs">
              Input too loud
            </span>
          ) : isNoAudioWarning ? (
            <span className="text-[#B54708] text-xs">
              No audio detected. Check the microphone.
            </span>
          ) : isOffTheRecord ? (
            <span className="text-[#5B6673] text-xs">
              Off the record · Audio not saved
            </span>
          ) : isPaused ? (
            <span className="text-[#5B6673] text-xs">
              Paused
            </span>
          ) : (
            <span className="text-[#5B6673] text-xs">
              Live microphone capture
            </span>
          )}
        </div>

        {/* Right side: Recording Dot + Label + Tabular Timer */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="flex items-center gap-1.5">
            {/* The ONLY red element on the page while actively recording */}
            <span
              className={cn(
                'w-2 h-2 rounded-full shrink-0 transition-colors',
                isRecording && !isPaused && !isOffTheRecord
                  ? 'bg-[#B42318]'
                  : isOffTheRecord
                  ? 'bg-[#B54708]'
                  : 'bg-[#5B6673]'
              )}
            />
            <span
              className={cn(
                'text-xs font-semibold',
                isRecording && !isPaused && !isOffTheRecord
                  ? 'text-[#B42318]'
                  : 'text-[#5B6673]'
              )}
            >
              {isOffTheRecord ? 'Off record' : isPaused ? 'Paused' : 'Recording'}
            </span>
          </div>

          <span className="text-xs font-mono tabular-nums font-medium text-[#1B2430]">
            {formatTime(durationSeconds)}
          </span>
        </div>
      </div>

      {/* Main Canvas Waveform Strip */}
      <div
        role="img"
        aria-label={ariaLevelText}
        className="w-full relative bg-[#F6F7F9] rounded-[4px] border border-[#E3E6EA] overflow-hidden"
      >
        <canvas
          ref={canvasRef}
          className="w-full block"
          style={{ height: compact ? '38px' : '46px' }}
        />

        {/* If off the record banner overlay on canvas */}
        {isOffTheRecord && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/70 pointer-events-none">
            <span className="text-xs font-semibold text-[#5B6673] tracking-wide">
              [PAUSED FOR OFF-THE-RECORD]
            </span>
          </div>
        )}
      </div>

      {/* Timeline under the strip with elapsed ticks and moment flags */}
      {!compact && (
        <div className="relative mt-2 pt-1 border-t border-[#E3E6EA] h-6 flex items-center">
          {/* Elapsed time ticks every 30s in tabular numbers */}
          <div className="w-full relative h-4">
            {timelineTicks.map((tick, idx) => (
              <div
                key={tick.seconds}
                className="absolute top-0 -translate-x-1/2 flex flex-col items-center pointer-events-none"
                style={{
                  left: `${Math.min(96, Math.max(4, tick.xPercent))}%`,
                }}
              >
                <div className="w-[1px] h-1.5 bg-[#E3E6EA]" />
                <span className="text-[10px] text-[#5B6673] tabular-nums font-mono mt-0.5">
                  {tick.label}
                </span>
              </div>
            ))}

            {/* Small vertical tick markers for flagged moments */}
            {momentFlags.map((flag) => {
              const flagSec = parseTimeToSeconds(flag.timestamp);
              const maxSec = Math.max(30, durationSeconds);
              const xPercent = maxSec > 0 ? (flagSec / maxSec) * 100 : 0;
              const boundedX = Math.min(98, Math.max(2, xPercent));

              return (
                <button
                  key={flag.id}
                  type="button"
                  onClick={() => onFlagClick?.(flag.timestamp, flag)}
                  onMouseEnter={() => setHoveredFlag({ flag, xPercent: boundedX })}
                  onMouseLeave={() => setHoveredFlag(null)}
                  className="absolute -top-1 -translate-x-1/2 cursor-pointer p-0.5 group focus:outline-none"
                  style={{ left: `${boundedX}%` }}
                  title={`${flag.label} (${flag.timestamp}) - Click to navigate`}
                >
                  {/* Flag tick marker (neutral enterprise accent, 8px high) */}
                  <div className="w-[2px] h-3.5 bg-[#0B5E6B] rounded-full group-hover:scale-y-125 transition-transform" />
                </button>
              );
            })}

            {/* Hovered flag tooltip popover */}
            {hoveredFlag && (
              <div
                className="absolute -top-7 -translate-x-1/2 bg-[#1B2430] text-white text-[11px] px-2 py-0.5 rounded-[4px] shadow-none pointer-events-none z-30 whitespace-nowrap font-mono"
                style={{ left: `${hoveredFlag.xPercent}%` }}
              >
                <span>{hoveredFlag.flag.timestamp}</span> · <span>{hoveredFlag.flag.label}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
