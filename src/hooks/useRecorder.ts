import { useState, useEffect, useRef, useCallback } from 'react';

export interface AudioInputDevice {
  deviceId: string;
  label: string;
}

export function useRecorder() {
  const [devices, setDevices] = useState<AudioInputDevice[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('default');
  const [activeStream, setActiveStream] = useState<MediaStream | null>(null);
  const [audioLevel, setAudioLevel] = useState<number>(0);
  const [isPermissionDenied, setIsPermissionDenied] = useState<boolean>(false);
  const [permissionErrorHelp, setPermissionErrorHelp] = useState<string | null>(null);
  const [isLowInputLevel, setIsLowInputLevel] = useState<boolean>(false);
  const [isSilenceDetected, setIsSilenceDetected] = useState<boolean>(false);
  const [isTestingMic, setIsTestingMic] = useState<boolean>(false);
  const [testMicCountdown, setTestMicCountdown] = useState<number>(5);
  const [isLowStorage, setIsLowStorage] = useState<boolean>(false);
  const [isLowBattery, setIsLowBattery] = useState<boolean>(false);

  const streamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const wakeLockRef = useRef<any>(null);
  const silenceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const consecutiveSilenceSeconds = useRef<number>(0);

  // 1. Enumerate input devices
  const refreshDevices = useCallback(async () => {
    try {
      if (!navigator.mediaDevices?.enumerateDevices) return;
      const allDevices = await navigator.mediaDevices.enumerateDevices();
      const audioInputs = allDevices
        .filter((d) => d.kind === 'audioinput')
        .map((d, index) => ({
          deviceId: d.deviceId,
          label: d.label || `Microphone ${index + 1}`,
        }));

      setDevices(audioInputs);
      if (audioInputs.length > 0 && selectedDeviceId === 'default') {
        setSelectedDeviceId(audioInputs[0].deviceId);
      }
    } catch {
      // Ignored if permissions are not yet granted
    }
  }, [selectedDeviceId]);

  useEffect(() => {
    refreshDevices();
  }, [refreshDevices]);

  // Storage and Battery checks
  useEffect(() => {
    // 1. Storage check (warn if < 100MB free)
    if (navigator.storage && navigator.storage.estimate) {
      navigator.storage.estimate().then((estimate) => {
        if (estimate.quota !== undefined && estimate.usage !== undefined) {
          const freeMb = (estimate.quota - estimate.usage) / (1024 * 1024);
          if (freeMb < 100) {
            setIsLowStorage(true);
          }
        }
      }).catch(() => {});
    }

    // 2. Battery API check (< 10% and discharging)
    if ('getBattery' in navigator) {
      (navigator as any).getBattery().then((battery: any) => {
        const checkBattery = () => {
          if (battery.level < 0.10 && !battery.charging) {
            setIsLowBattery(true);
          } else {
            setIsLowBattery(false);
          }
        };
        checkBattery();
        battery.addEventListener('levelchange', checkBattery);
        battery.addEventListener('chargingchange', checkBattery);
      }).catch(() => {});
    }
  }, []);

  // 2. Start audio level monitor
  const startLevelMeter = useCallback((stream: MediaStream) => {
    try {
      streamRef.current = stream;
      setActiveStream(stream);

      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;

      const audioCtx = new AudioCtx();
      audioContextRef.current = audioCtx;

      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.5;
      analyserRef.current = analyser;

      const source = audioCtx.createMediaStreamSource(stream);
      source.connect(analyser);

      const dataArray = new Uint8Array(analyser.frequencyBinCount);

      const checkLevel = () => {
        if (!analyserRef.current) return;
        analyserRef.current.getByteFrequencyData(dataArray);

        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) {
          sum += dataArray[i];
        }
        const avg = sum / dataArray.length;
        const normalized = Math.min(100, Math.round((avg / 128) * 100));

        setAudioLevel(normalized);

        // Low volume indicator
        if (normalized > 0 && normalized < 8) {
          setIsLowInputLevel(true);
        } else {
          setIsLowInputLevel(false);
        }

        animationFrameRef.current = requestAnimationFrame(checkLevel);
      };

      checkLevel();
    } catch (err) {
      console.warn('Audio meter initialization notice:', err);
    }
  }, []);

  // 3. Stop audio level monitor & release media stream
  const stopLevelMeter = useCallback(() => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setActiveStream(null);
    setAudioLevel(0);
    setIsLowInputLevel(false);
  }, []);

  // 4. Test mic for 5 seconds
  const testMicrophone = useCallback(async () => {
    setIsTestingMic(true);
    setTestMicCountdown(5);
    setIsPermissionDenied(false);
    setPermissionErrorHelp(null);

    try {
      const constraints: MediaStreamConstraints = {
        audio: selectedDeviceId ? { deviceId: { exact: selectedDeviceId } } : true,
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;
      startLevelMeter(stream);
      await refreshDevices();

      let secondsLeft = 5;
      const interval = setInterval(() => {
        secondsLeft -= 1;
        setTestMicCountdown(secondsLeft);

        if (secondsLeft <= 0) {
          clearInterval(interval);
          stopLevelMeter();
          setIsTestingMic(false);
        }
      }, 1000);
    } catch (err: any) {
      setIsTestingMic(false);
      setIsPermissionDenied(true);
      setPermissionErrorHelp(
        'Microphone access is blocked in your browser settings. To enable: 1. Click the lock icon next to the URL bar. 2. Toggle Microphone to "Allow". 3. Click Test mic again.'
      );
    }
  }, [selectedDeviceId, startLevelMeter, stopLevelMeter, refreshDevices]);

  // 5. Wake Lock API (keeps screen awake while recording)
  const requestWakeLock = useCallback(async () => {
    try {
      if ('wakeLock' in navigator) {
        wakeLockRef.current = await (navigator as any).wakeLock.request('screen');
      }
    } catch {
      // Wake lock failure is non-blocking
    }
  }, []);

  const releaseWakeLock = useCallback(() => {
    try {
      if (wakeLockRef.current) {
        wakeLockRef.current.release();
        wakeLockRef.current = null;
      }
    } catch {
      // Non-blocking
    }
  }, []);

  // 6. Silence detection monitor (20 seconds timer)
  const startSilenceDetection = useCallback(() => {
    consecutiveSilenceSeconds.current = 0;
    setIsSilenceDetected(false);

    if (silenceTimerRef.current) {
      clearInterval(silenceTimerRef.current);
    }

    silenceTimerRef.current = setInterval(() => {
      // If audio level is near-zero (< 4)
      if (audioLevel < 4) {
        consecutiveSilenceSeconds.current += 1;
        if (consecutiveSilenceSeconds.current >= 20) {
          setIsSilenceDetected(true);
        }
      } else {
        consecutiveSilenceSeconds.current = 0;
        setIsSilenceDetected(false);
      }
    }, 1000);
  }, [audioLevel]);

  const stopSilenceDetection = useCallback(() => {
    if (silenceTimerRef.current) {
      clearInterval(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
    consecutiveSilenceSeconds.current = 0;
    setIsSilenceDetected(false);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopLevelMeter();
      stopSilenceDetection();
      releaseWakeLock();
    };
  }, [stopLevelMeter, stopSilenceDetection, releaseWakeLock]);

  return {
    devices,
    selectedDeviceId,
    setSelectedDeviceId,
    activeStream,
    audioLevel,
    isPermissionDenied,
    permissionErrorHelp,
    isLowInputLevel,
    isSilenceDetected,
    isTestingMic,
    testMicCountdown,
    testMicrophone,
    isLowStorage,
    isLowBattery,
    startLevelMeter,
    stopLevelMeter,
    requestWakeLock,
    releaseWakeLock,
    startSilenceDetection,
    stopSilenceDetection,
  };
}
