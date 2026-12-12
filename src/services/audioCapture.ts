/**
 * ACI-SAMBHASYA Browser Microphone Audio Capture Service
 * Captures 16kHz linear PCM audio chunks and streams via TranscribeStreamClient WebSocket
 * (/api/transcribe/stream)
 */

export interface AudioCaptureCallbacks {
  onAudioData?: (pcmData: Float32Array | ArrayBuffer) => void;
  onVolumeChange?: (volume: number) => void; // 0.0 to 1.0 volume rms
  onError?: (error: Error) => void;
  onPermissionDenied?: () => void;
}

export class AudioCaptureService {
  private mediaStream: MediaStream | null = null;
  private audioContext: AudioContext | null = null;
  private sourceNode: MediaStreamAudioSourceNode | null = null;
  private processorNode: ScriptProcessorNode | null = null;
  private analyserNode: AnalyserNode | null = null;
  private isCapturing = false;
  private callbacks: AudioCaptureCallbacks = {};

  constructor(callbacks: AudioCaptureCallbacks = {}) {
    this.callbacks = callbacks;
  }

  public getIsCapturing(): boolean {
    return this.isCapturing;
  }

  /**
   * Request microphone permissions and initialize 16kHz AudioContext
   */
  public async start(): Promise<boolean> {
    if (this.isCapturing) return true;

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Microphone audio capture is not supported in this browser environment.');
      }

      this.mediaStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          sampleRate: 16000,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.audioContext = new AudioCtx({ sampleRate: 16000 });

      if (this.audioContext.state === 'suspended') {
        await this.audioContext.resume();
      }

      this.sourceNode = this.audioContext.createMediaStreamSource(this.mediaStream);
      this.analyserNode = this.audioContext.createAnalyser();
      this.analyserNode.fftSize = 256;

      // 4096 buffer size @ 16kHz gives ~250ms chunks ideal for Deepgram Nova-3 Medical
      this.processorNode = this.audioContext.createScriptProcessor(4096, 1, 1);

      this.processorNode.onaudioprocess = (e: AudioProcessingEvent) => {
        if (!this.isCapturing) return;

        const inputData = e.inputBuffer.getChannelData(0);

        // Convert Float32 (-1.0 to 1.0) to Int16 PCM buffer
        const pcm16 = new Int16Array(inputData.length);
        let sumSquares = 0;

        for (let i = 0; i < inputData.length; i++) {
          const s = Math.max(-1, Math.min(1, inputData[i]));
          pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
          sumSquares += s * s;
        }

        const rms = Math.sqrt(sumSquares / inputData.length);
        this.callbacks.onVolumeChange?.(Math.min(rms * 4, 1.0));
        this.callbacks.onAudioData?.(pcm16.buffer);
      };

      this.sourceNode.connect(this.analyserNode);
      this.analyserNode.connect(this.processorNode);
      this.processorNode.connect(this.audioContext.destination);

      this.isCapturing = true;
      return true;
    } catch (err: unknown) {
      this.isCapturing = false;
      const errorObj = err instanceof Error ? err : new Error(String(err));

      if (errorObj.name === 'NotAllowedError' || errorObj.name === 'PermissionDeniedError') {
        this.callbacks.onPermissionDenied?.();
      } else {
        this.callbacks.onError?.(errorObj);
      }
      return false;
    }
  }

  /**
   * Pause capturing audio without terminating stream
   */
  public pause() {
    this.isCapturing = false;
  }

  /**
   * Resume capturing
   */
  public resume() {
    if (this.mediaStream && this.audioContext) {
      this.isCapturing = true;
    }
  }

  /**
   * Stop audio processing and release hardware microphone
   */
  public stop() {
    this.isCapturing = false;

    if (this.processorNode) {
      this.processorNode.disconnect();
      this.processorNode = null;
    }

    if (this.analyserNode) {
      this.analyserNode.disconnect();
      this.analyserNode = null;
    }

    if (this.sourceNode) {
      this.sourceNode.disconnect();
      this.sourceNode = null;
    }

    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach((track) => track.stop());
      this.mediaStream = null;
    }

    if (this.audioContext) {
      this.audioContext.close().catch(() => {});
      this.audioContext = null;
    }
  }
}
