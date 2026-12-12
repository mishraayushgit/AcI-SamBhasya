/**
 * ACI-SAMBHASYA Deepgram Nova-3 Medical ASR WebSocket Streaming Client
 * Dual-Mode Support:
 * 1. Local FastAPI backend endpoint (/api/transcribe/stream)
 * 2. Direct Deepgram Cloud Streaming (wss://api.deepgram.com/v1/listen?model=nova-3-medical)
 */

import { getBaseApiUrl } from './apiClient';
import {
  getStoredDeepgramApiKey,
  getAsrStreamMode,
} from './geminiSoapService';
import {
  StreamTranscriptionMessage,
  WebSocketConnectionStatus,
  SpeakerTurn,
} from '../types/clinical';

export interface TranscribeStreamCallbacks {
  onStatusChange?: (status: WebSocketConnectionStatus) => void;
  onTranscriptMessage?: (message: StreamTranscriptionMessage) => void;
  onSpeakerTurn?: (turn: SpeakerTurn) => void;
  onError?: (error: Error | Event) => void;
  onClose?: (event: CloseEvent) => void;
}

export class TranscribeStreamClient {
  private ws: WebSocket | null = null;
  private status: WebSocketConnectionStatus = 'disconnected';
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectTimeoutId: number | null = null;
  private shouldAutoReconnect = false;
  private callbacks: TranscribeStreamCallbacks = {};
  private activeMode: 'backend' | 'direct_deepgram' = 'backend';

  constructor(callbacks: TranscribeStreamCallbacks = {}) {
    this.callbacks = callbacks;
  }

  public getStatus(): WebSocketConnectionStatus {
    return this.status;
  }

  public getActiveMode(): 'backend' | 'direct_deepgram' {
    return this.activeMode;
  }

  private setStatus(newStatus: WebSocketConnectionStatus) {
    if (this.status !== newStatus) {
      this.status = newStatus;
      this.callbacks.onStatusChange?.(newStatus);
    }
  }

  /**
   * Constructs the appropriate WebSocket URL
   */
  public getWebSocketConfig(encounterId?: string): { url: string; protocols?: string[] } {
    const configuredMode = getAsrStreamMode();
    const deepgramKey = getStoredDeepgramApiKey();

    if (configuredMode === 'direct_deepgram' && deepgramKey) {
      this.activeMode = 'direct_deepgram';
      // Deepgram Nova-3 Medical direct WebSocket streaming
      const url =
        'wss://api.deepgram.com/v1/listen?model=nova-3-medical&smart_format=true&diarize=true&interim_results=true&encoding=linear16&sample_rate=16000';
      return { url, protocols: ['token', deepgramKey] };
    }

    // Default to local backend
    this.activeMode = 'backend';
    const httpBase = getBaseApiUrl();
    const wsBase = httpBase.replace(/^http/, 'ws');
    const path = '/api/transcribe/stream';
    const query = encounterId
      ? `?encounter_id=${encodeURIComponent(encounterId)}&model=deepgram-nova-3-medical`
      : '?model=deepgram-nova-3-medical';
    return { url: `${wsBase}${path}${query}` };
  }

  /**
   * Open WebSocket connection
   */
  public connect(encounterId?: string) {
    if (this.ws && (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)) {
      return;
    }

    this.shouldAutoReconnect = true;
    this.setStatus('connecting');

    const { url, protocols } = this.getWebSocketConfig(encounterId);

    try {
      this.ws = protocols ? new WebSocket(url, protocols) : new WebSocket(url);
      this.ws.binaryType = 'arraybuffer';

      this.ws.onopen = () => {
        this.setStatus('connected');
        this.reconnectAttempts = 0;
      };

      this.ws.onmessage = (event: MessageEvent) => {
        try {
          if (typeof event.data === 'string') {
            const parsed = JSON.parse(event.data);
            this.handleMessage(parsed);
          }
        } catch {
          // If non-JSON text or raw message
        }
      };

      this.ws.onerror = (error: Event) => {
        this.callbacks.onError?.(error);
      };

      this.ws.onclose = (event: CloseEvent) => {
        this.callbacks.onClose?.(event);
        if (this.shouldAutoReconnect && this.reconnectAttempts < this.maxReconnectAttempts) {
          this.scheduleReconnect(encounterId);
        } else {
          this.setStatus('disconnected');
        }
      };
    } catch (err: unknown) {
      this.setStatus('error');
      this.callbacks.onError?.(err instanceof Error ? err : new Error('WebSocket connection initialization failed'));
    }
  }

  private handleMessage(data: Record<string, any>) {
    // 1. Direct Deepgram Native Response normalization
    if (data.type === 'Results' || (data.channel && data.channel.alternatives)) {
      const alt = data.channel?.alternatives?.[0];
      const transcript = alt?.transcript || '';
      const isFinal = Boolean(data.is_final);
      const confidence = alt?.confidence || 0.98;
      const speakerId = alt?.words?.[0]?.speaker ?? 0;
      const role = speakerId === 0 ? 'doctor' : 'patient';

      if (!transcript && !isFinal) return;

      const streamMessage: StreamTranscriptionMessage = {
        type: isFinal ? 'speaker_turn' : 'transcript_chunk',
        isFinal,
        text: transcript,
        speakerId,
        role: role as StreamTranscriptionMessage['role'],
        confidence,
        timestamp: new Date().toISOString(),
        words: alt?.words,
      };

      this.callbacks.onTranscriptMessage?.(streamMessage);

      if (isFinal && transcript.trim()) {
        const turn: SpeakerTurn = {
          id: `turn-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
          speakerId,
          role: role as 'doctor' | 'patient',
          startTime: alt?.words?.[0]?.start ?? 0,
          endTime: alt?.words?.[alt.words.length - 1]?.end ?? 0,
          text: transcript,
          confidence,
          isFinal: true,
          words: alt?.words,
        };
        this.callbacks.onSpeakerTurn?.(turn);
      }
      return;
    }

    // 2. FastAPI Backend Response normalization
    const streamMessage: StreamTranscriptionMessage = {
      type: (data.type as StreamTranscriptionMessage['type']) || 'transcript_chunk',
      isFinal: Boolean(data.is_final ?? data.isFinal),
      text: String(data.text ?? data.transcript ?? ''),
      speakerId: typeof data.speaker === 'number' ? data.speaker : typeof data.speaker_id === 'number' ? data.speaker_id : undefined,
      role: (data.role as StreamTranscriptionMessage['role']) || 'unknown',
      startTime: typeof data.start === 'number' ? data.start : undefined,
      endTime: typeof data.end === 'number' ? data.end : undefined,
      confidence: typeof data.confidence === 'number' ? data.confidence : 0.98,
      timestamp: new Date().toISOString(),
      words: Array.isArray(data.words) ? data.words : undefined,
    };

    this.callbacks.onTranscriptMessage?.(streamMessage);

    if (streamMessage.isFinal && streamMessage.text.trim()) {
      const turn: SpeakerTurn = {
        id: `turn-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        speakerId: streamMessage.speakerId ?? 1,
        role: streamMessage.role === 'patient' ? 'patient' : 'doctor',
        startTime: streamMessage.startTime ?? 0,
        endTime: streamMessage.endTime ?? 0,
        text: streamMessage.text,
        confidence: streamMessage.confidence ?? 0.98,
        isFinal: true,
        words: streamMessage.words,
      };
      this.callbacks.onSpeakerTurn?.(turn);
    }
  }

  private scheduleReconnect(encounterId?: string) {
    if (this.reconnectTimeoutId) {
      window.clearTimeout(this.reconnectTimeoutId);
    }

    this.reconnectAttempts++;
    const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempts), 10000);
    this.setStatus('reconnecting');

    this.reconnectTimeoutId = window.setTimeout(() => {
      this.connect(encounterId);
    }, delay);
  }

  /**
   * Stream raw PCM audio buffer to WebSocket
   */
  public sendAudioChunk(chunk: ArrayBuffer | Blob | ArrayBufferView) {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      return false;
    }

    try {
      this.ws.send(chunk as any);
      return true;
    } catch {
      return false;
    }
  }

  public disconnect() {
    this.shouldAutoReconnect = false;
    if (this.reconnectTimeoutId) {
      window.clearTimeout(this.reconnectTimeoutId);
      this.reconnectTimeoutId = null;
    }
    if (this.ws) {
      this.ws.close(1000, 'Client requested disconnect');
      this.ws = null;
    }
    this.setStatus('disconnected');
  }
}
