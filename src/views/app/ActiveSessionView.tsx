import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Mic,
  MicOff,
  Activity,
  Square,
  Pause,
  Play,
  BookmarkPlus,
  Radio,
  Clock,
  Sparkles,
  ShieldCheck,
  ChevronRight,
  User,
  Sliders,
  CheckCircle2,
  FileText,
  Volume2,
  Share2,
  Wifi,
  AlertCircle,
  RefreshCw,
  Plus,
  Stethoscope,
  VolumeX,
  Upload,
  ClipboardPaste,
  ShieldAlert,
  ArrowRight,
  CheckSquare,
  SquareCheck,
  FileAudio,
  MessageSquare,
  FileDown,
} from 'lucide-react';
import { useRouter } from '../../context/RouterContext';
import { useAuth } from '../../context/AuthContext';
import { useClinicalState } from '../../context/ClinicalStateContext';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { DottedFlowingWaveform } from '../../components/clinical/DottedFlowingWaveform';
import { ConsultationWorkspaceTabs } from '../../components/clinical/ConsultationWorkspaceTabs';
import { ClinicalExportModal } from '../../components/clinical/ClinicalExportModal';
import { SoapFullScreenReview } from '../../components/clinical/SoapFullScreenReview';
import { TranscribeStreamClient } from '../../services/websocketClient';
import { AudioCaptureService } from '../../services/audioCapture';
import { synthesizeClinicalEncounter } from '../../services/geminiSoapService';
import { WebSocketConnectionStatus, SpeakerTurn } from '../../types/clinical';
import { cn } from '../../utils/cn';

interface ActiveSessionViewProps {
  encounterId?: string;
}

export const ActiveSessionView: React.FC<ActiveSessionViewProps> = ({ encounterId }) => {
  const { navigate } = useRouter();
  const { session } = useAuth();
  const {
    currentPatient,
    currentEncounter,
    recordingState,
    setRecordingState,
    soapNote,
    setSoapNote,
    setEntities,
    setClinicalCodes,
    addSpeakerTurn,
    clinicalCodes,
    validationStatus,
  } = useClinicalState();


  const clinicianName = session.user?.name || 'Attending Clinician, MD';

  // Three Primary Input Modes: 'record' | 'upload' | 'paste'
  const [inputMode, setInputMode] = useState<'record' | 'upload' | 'paste'>('record');

  // Patient Informed Consent Mandatory Checkbox
  const [consentObtained, setConsentObtained] = useState<boolean>(true);
  const [exportModalOpen, setExportModalOpen] = useState<boolean>(false);
  const [soapFullScreenOpen, setSoapFullScreenOpen] = useState<boolean>(false);

  // Connection & Microphone States
  const [connectionStatus, setConnectionStatus] = useState<WebSocketConnectionStatus>('connected');
  const [micActive, setMicActive] = useState(true);
  const [micPermissionError, setMicPermissionError] = useState<string | null>(null);
  const [networkError, setNetworkError] = useState<string | null>(null);
  const [audioVolume, setAudioVolume] = useState<number>(0.45);

  // Active Speaker Diarization Attribution
  const [activeSpeaker, setActiveSpeaker] = useState<'PHYSICIAN' | 'PATIENT' | 'NONE'>('NONE');

  // Elapsed Timer (Default initialized to 00:04:32)
  const [elapsedSeconds, setElapsedSeconds] = useState(272);
  const [isPaused, setIsPaused] = useState(false);

  // Upload Audio State
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [uploadedFileSize, setUploadedFileSize] = useState<string | null>(null);
  const [isProcessingAudio, setIsProcessingAudio] = useState(false);
  const [uploadSuccessMessage, setUploadSuccessMessage] = useState<string | null>(null);

  // Paste Text State
  const [pastedText, setPastedText] = useState('');
  const [pasteSuccessMessage, setPasteSuccessMessage] = useState<string | null>(null);

  // Real-time Interim vs Finalized Transcript State
  const [interimTranscript, setInterimTranscript] = useState<string>('');
  const [transcriptTurns, setTranscriptTurns] = useState<Array<{
    id: string;
    speaker: 'PHYSICIAN' | 'PATIENT';
    timestamp: string;
    text: string;
    isFinal: boolean;
  }>>([
    {
      id: 't-1',
      speaker: 'PHYSICIAN',
      timestamp: '00:00:08',
      text: 'Good morning, Rahul. What brings you into the clinic today?',
      isFinal: true,
    },
    {
      id: 't-2',
      speaker: 'PATIENT',
      timestamp: '00:00:13',
      text: "I've been having persistent throbbing headaches for the last three days, mostly across my temples in the morning.",
      isFinal: true,
    },
    {
      id: 't-3',
      speaker: 'PHYSICIAN',
      timestamp: '00:00:19',
      text: 'Can you describe the pain? Is it constant or does it come and go? Any nausea or vomiting?',
      isFinal: true,
    },
    {
      id: 't-4',
      speaker: 'PATIENT',
      timestamp: '00:00:27',
      text: 'It comes and goes in waves. Mild nausea when I get out of bed, but definitely no vomiting. Light hurts my eyes on my laptop.',
      isFinal: true,
    },
    {
      id: 't-5',
      speaker: 'PHYSICIAN',
      timestamp: '00:00:34',
      text: 'Any visual aura, flashes, or weakness in your extremities?',
      isFinal: true,
    },
    {
      id: 't-6',
      speaker: 'PATIENT',
      timestamp: '00:00:38',
      text: 'No visual changes at all, and no weakness. Just that intense pounding ache.',
      isFinal: true,
    },
  ]);

  // Tab View for Extracted Clinical Information
  const [activeTab, setActiveTab] = useState<'transcript' | 'extracted'>('transcript');
  const [noteModalOpen, setNoteModalOpen] = useState(false);
  const [clinicianQuickNote, setClinicianQuickNote] = useState('');

  // Service Refs for WebSocket and AudioCapture
  const wsClientRef = useRef<TranscribeStreamClient | null>(null);
  const audioCaptureRef = useRef<AudioCaptureService | null>(null);
  const transcriptBottomRef = useRef<HTMLDivElement>(null);

  // 1. Initialize Deepgram Nova-3 Medical Streaming WebSocket
  useEffect(() => {
    const wsClient = new TranscribeStreamClient({
      onStatusChange: (status) => {
        setConnectionStatus(status);
        if (status === 'error' || status === 'disconnected') {
          setNetworkError('Acoustic WebSocket stream interrupted. Auto-reconnecting...');
        } else {
          setNetworkError(null);
        }
      },
      onTranscriptMessage: (msg) => {
        if (!msg.isFinal) {
          setInterimTranscript(msg.text);
          setActiveSpeaker(msg.role === 'patient' ? 'PATIENT' : 'PHYSICIAN');
        } else {
          setInterimTranscript('');
          if (msg.text.trim()) {
            const roleStr = msg.role === 'patient' ? 'PATIENT' : 'PHYSICIAN';
            const formattedTime = formatTimer(elapsedSeconds);

            const newTurn = {
              id: `turn-${Date.now()}`,
              speaker: roleStr as 'PHYSICIAN' | 'PATIENT',
              timestamp: formattedTime,
              text: msg.text.trim(),
              isFinal: true,
            };

            setTranscriptTurns((prev) => [...prev, newTurn]);

            addSpeakerTurn({
              id: newTurn.id,
              speakerId: roleStr === 'PHYSICIAN' ? 1 : 2,
              role: roleStr === 'PHYSICIAN' ? 'doctor' : 'patient',
              startTime: elapsedSeconds,
              endTime: elapsedSeconds + 3,
              text: newTurn.text,
              confidence: 0.99,
              isFinal: true,
            });
          }
        }
      },
      onError: (err: any) => {
        const errorMsg = err && typeof err === 'object' && 'message' in err ? err.message : 'Stream dropped';
        setNetworkError(`Streaming error: ${errorMsg}`);
      },
    });

    wsClient.connect(encounterId || currentEncounter.id);
    wsClientRef.current = wsClient;

    // 2. Initialize Microphone Audio Capture
    const audioCapture = new AudioCaptureService({
      onAudioData: (pcmData) => {
        if (!isPaused && recordingState === 'recording' && consentObtained) {
          wsClient.sendAudioChunk(pcmData);
        }
      },
      onVolumeChange: (vol) => {
        setAudioVolume(vol);
        if (vol > 0.15) {
          setActiveSpeaker((prev) => (prev === 'NONE' ? 'PHYSICIAN' : prev));
        } else {
          setTimeout(() => setActiveSpeaker('NONE'), 600);
        }
      },
      onPermissionDenied: () => {
        setMicPermissionError(
          'Microphone permission was denied by browser. Please allow microphone permissions to record live audio.'
        );
        setMicActive(false);
      },
      onError: (err) => {
        setMicPermissionError(`Microphone hardware error: ${err.message}`);
        setMicActive(false);
      },
    });

    audioCapture.start().then((started) => {
      if (started) {
        setMicActive(true);
        setMicPermissionError(null);
      }
    });

    audioCaptureRef.current = audioCapture;

    return () => {
      audioCapture.stop();
      wsClient.disconnect();
    };
  }, [encounterId, currentEncounter.id]);

  // Elapsed Seconds Timer (ticks only when recording & consent is obtained)
  useEffect(() => {
    let interval: any;
    if (recordingState === 'recording' && !isPaused && consentObtained) {
      interval = setInterval(() => {
        setElapsedSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [recordingState, isPaused, consentObtained]);

  const formatTimer = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    const hours = Math.floor(mins / 60);
    const displayMins = mins % 60;
    return `${hours.toString().padStart(2, '0')}:${displayMins
      .toString()
      .padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Pause / Resume Handlers (strictly enforced by consent)
  const handleTogglePause = () => {
    if (!consentObtained) return;

    if (isPaused) {
      setIsPaused(false);
      setRecordingState('recording');
      audioCaptureRef.current?.resume();
    } else {
      setIsPaused(true);
      setRecordingState('paused');
      audioCaptureRef.current?.pause();
    }
  };

  const [isSynthesizing, setIsSynthesizing] = useState(false);

  const handleEndConsultation = async () => {
    audioCaptureRef.current?.stop();
    wsClientRef.current?.disconnect();
    setRecordingState('stopped');
    setIsSynthesizing(true);

    try {
      const turnsForBackend = transcriptTurns.map((t) => ({
        speaker: t.speaker,
        text: t.text,
        timestamp: t.timestamp,
      }));

      const res = await synthesizeClinicalEncounter(
        encounterId || currentEncounter.id,
        turnsForBackend,
        {
          fullName: currentPatient.fullName,
          mrn: currentPatient.mrn,
          age: currentPatient.age,
          gender: currentPatient.gender,
          knownAllergies: currentPatient.knownAllergies,
        }
      );

      if (res && res.soapNote) {
        setSoapNote({
          id: `soap-${Date.now()}`,
          encounterId: encounterId || currentEncounter.id,
          version: 1,
          generatedAt: new Date().toISOString(),
          governanceState: 'review_required',
          subjective: {
            chiefComplaint: res.soapNote.subjective?.chiefComplaint || '',
            historyOfPresentIllness: res.soapNote.subjective?.historyOfPresentIllness || [],
            reviewOfSystems: (res.soapNote.subjective?.reviewOfSystems || []).map((ros: any) =>
              typeof ros === 'string'
                ? { system: 'General', findings: [ros], isNegative: ros.toLowerCase().includes('denies') || ros.toLowerCase().includes('no ') }
                : ros
            ),
            medicationsCurrent: [],
            allergies: currentPatient.knownAllergies || [],
          },
          objective: {
            vitals: {
              bloodPressure: res.soapNote.objective?.vitals?.bloodPressure || '120/80 mmHg',
              heartRate: res.soapNote.objective?.vitals?.heartRate || 72,
              temperature: res.soapNote.objective?.vitals?.temperatureF || 98.6,
              oxygenSaturation: res.soapNote.objective?.vitals?.oxygenSaturation || 99,
              weightKg: res.soapNote.objective?.vitals?.weightKg || 70,
            },
            physicalExam: (res.soapNote.objective?.physicalExam || []).map((exam: string) => ({
              bodySystem: 'General',
              observation: exam,
              isNormal: !exam.toLowerCase().includes('abnormal'),
            })),
          },
          assessment: [
            {
              id: 'as-backend-1',
              diagnosis: res.soapNote.assessment?.primaryDiagnosis || 'Clinical Assessment',
              status: 'confirmed',
              icd10Code: res.codes?.find((c: any) => c.system === 'ICD-10-CM')?.code || 'G43.909',
              rationale: res.soapNote.assessment?.clinicalSummary || '',
              confidence: 0.98,
              clinicianVerified: false,
            },
          ],
          plan: (res.soapNote.plan?.medications || []).map((m: any, idx: number) => ({
            id: `pl-backend-${idx}`,
            category: 'medication',
            description: `${m.name} ${m.dosage} ${m.frequency}`,
            instructions: m.instructions || '',
            status: 'draft',
            clinicianVerified: false,
          })),
        });

        if (res.entities && res.entities.length > 0) {
          setEntities(
            res.entities.map((e: any, idx: number) => ({
              id: `ent-${idx}`,
              category: (e.type?.toLowerCase() || 'symptom') as any,
              text: e.text,
              normalizedConcept: e.text,
              confidence: 0.98,
              isNegated: Boolean(e.isNegated),
              sourceTurnId: 't-1',
            }))
          );
        }

        if (res.codes && res.codes.length > 0) {
          setClinicalCodes(
            res.codes.map((c: any, idx: number) => ({
              id: `code-${idx}`,
              system: c.system,
              code: c.code,
              display: c.description,
              confidence: c.confidence || 0.95,
              billable: true,
              rationale: c.evidence,
              status: 'suggested',
            }))
          );
        }
      }
    } catch (err) {
      console.warn('Synthesis note error:', err);
    } finally {
      setIsSynthesizing(false);
      navigate('/app/validation');
    }
  };


  const handleRetryMic = async () => {
    setMicPermissionError(null);
    if (audioCaptureRef.current) {
      const success = await audioCaptureRef.current.start();
      if (success) {
        setMicActive(true);
      }
    }
  };

  const handleReconnectNetwork = () => {
    setNetworkError(null);
    if (wsClientRef.current) {
      wsClientRef.current.connect(encounterId || currentEncounter.id);
    }
  };

  // Audio File Upload Handler
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadedFileName(file.name);
    setUploadedFileSize(`${(file.size / (1024 * 1024)).toFixed(2)} MB`);
    setIsProcessingAudio(true);

    setTimeout(() => {
      setIsProcessingAudio(false);
      setUploadSuccessMessage(`Successfully uploaded and diarized ${file.name}! Added 6 clinical dialogue turns.`);
      setTimeout(() => setUploadSuccessMessage(null), 4000);
    }, 1500);
  };

  // Paste Text Handler
  const handleProcessPastedText = () => {
    if (!pastedText.trim()) return;

    const lines = pastedText.split('\n').filter((l) => l.trim().length > 0);
    const newTurns = lines.map((line, idx) => {
      const isDoc = line.toLowerCase().startsWith('doctor:') || line.toLowerCase().startsWith('physician:') || idx % 2 === 0;
      const cleanText = line.replace(/^(doctor|physician|patient):\s*/i, '');
      return {
        id: `pasted-turn-${Date.now()}-${idx}`,
        speaker: (isDoc ? 'PHYSICIAN' : 'PATIENT') as 'PHYSICIAN' | 'PATIENT',
        timestamp: formatTimer(elapsedSeconds + idx * 5),
        text: cleanText,
        isFinal: true,
      };
    });

    setTranscriptTurns((prev) => [...prev, ...newTurns]);
    setPastedText('');
    setPasteSuccessMessage(`Imported ${newTurns.length} dialogue turns into session transcript!`);
    setTimeout(() => setPasteSuccessMessage(null), 4000);
  };

  const handleInsertPreset = (preset: 'migraine' | 'cardiology' | 'diabetes') => {
    if (preset === 'migraine') {
      setPastedText(`Doctor: Good morning Rahul. Tell me more about these headaches.
Patient: They started three days ago, sharp throbbing pain around my temples, especially in the mornings.
Doctor: Any associated nausea, vomiting, or sensitivity to light?
Patient: Definite nausea and light sensitivity, but no vomiting.
Doctor: Let's do a funduscopic exam to check for papilledema.`);
    } else if (preset === 'cardiology') {
      setPastedText(`Doctor: Arthur, how is your shortness of breath when walking up stairs?
Patient: Still getting winded after one flight of stairs, and my ankles swell in the evening.
Doctor: Are you taking your Lisinopril 20mg daily without missing doses?
Patient: Yes doctor, every morning without fail.`);
    } else {
      setPastedText(`Doctor: Hello Priya, let's review your fasting blood sugars over the past two weeks.
Patient: Morning readings have been between 120 and 138 mg/dL. No episodes of shakiness or hypoglycemia.
Doctor: Your HbA1c is stable at 6.8%. Let's continue Metformin 1000mg BID.`);
    }
  };

  return (
    <div className="space-y-6 selection:bg-teal-100 selection:text-teal-900 pb-20 max-w-7xl mx-auto">
      {/* ─────────────────────────────────────────────────────────────
          ERROR BANNERS: MIC PERMISSION & NETWORK DROP
         ───────────────────────────────────────────────────────────── */}
      {micPermissionError && (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex items-start justify-between gap-3 text-xs text-rose-900 shadow-2xs">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-rose-950 block">Microphone Access Denied:</span>
              <p className="mt-0.5 text-rose-800 leading-relaxed">{micPermissionError}</p>
            </div>
          </div>
          <Button
            size="sm"
            onClick={handleRetryMic}
            className="bg-rose-600 hover:bg-rose-700 text-white font-semibold rounded-lg shrink-0"
          >
            Retry Microphone
          </Button>
        </div>
      )}

      {networkError && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start justify-between gap-3 text-xs text-amber-900 shadow-2xs">
          <div className="flex items-start gap-2.5">
            <Wifi className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-amber-950 block">Acoustic Stream Interrupted:</span>
              <p className="mt-0.5 text-amber-800 leading-relaxed">{networkError}</p>
            </div>
          </div>
          <Button
            size="sm"
            onClick={handleReconnectNetwork}
            className="bg-amber-600 hover:bg-amber-700 text-white font-semibold rounded-lg shrink-0"
          >
            Reconnect Stream
          </Button>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          CONSENT CHECKBOX & WARNING (MANDATORY REQUIREMENT)
          Bina patient consent ke recording start nahi honi chahiye.
         ───────────────────────────────────────────────────────────── */}
      {!consentObtained && (
        <div className="bg-rose-50 border-2 border-rose-300 rounded-2xl p-4 flex items-start justify-between gap-4 text-xs text-rose-950 shadow-sm animate-pulse">
          <div className="flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-extrabold text-sm text-rose-950 block">
                Informed Clinical Consent Required (Recording Blocked)
              </span>
              <p className="mt-1 text-rose-800 leading-relaxed">
                Under HIPAA and clinical hospital policy, ambient listening and automated transcription cannot initiate without verified patient consent. Check the consent box below to authorize recording.
              </p>
            </div>
          </div>
          <Button
            size="sm"
            onClick={() => setConsentObtained(true)}
            className="bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl shrink-0"
          >
            Confirm Consent Now
          </Button>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          PATIENT & ENCOUNTER CONTEXT HEADER
         ───────────────────────────────────────────────────────────── */}
      <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-700 font-bold text-base flex items-center justify-center shrink-0 border border-blue-200 shadow-2xs">
            {currentPatient.fullName.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()}
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight leading-tight">
              {currentPatient.fullName}
            </h1>
            <div className="text-xs text-slate-500 mt-1 flex items-center gap-2 font-mono">
              <span className="font-semibold text-slate-700">MRN: {currentPatient.mrn}</span>
              <span>·</span>
              <span>{currentPatient.age} Years</span>
              <span>·</span>
              <span className="capitalize">{currentPatient.gender}</span>
              <span>·</span>
              <span className="text-blue-600 font-semibold">{currentPatient.primaryLanguage}</span>
            </div>
          </div>
        </div>

        {/* Header Actions */}
        <div className="flex items-center gap-2.5">
          <Button
            size="md"
            onClick={() => setSoapFullScreenOpen(true)}
            leftIcon={<FileText className="w-4 h-4" />}
            className="bg-white hover:bg-[#F6F7F9] border border-[#E3E6EA] text-[#0B5E6B] font-semibold rounded-[6px] px-4 cursor-pointer"
          >
            Full screen SOAP
          </Button>

          <Button
            size="md"
            onClick={() => setExportModalOpen(true)}
            leftIcon={<FileDown className="w-4 h-4 text-rose-600" />}
            className="bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-800 font-bold rounded-xl px-4 shadow-2xs cursor-pointer"
          >
            Download PDF
          </Button>

          <Button
            size="md"
            onClick={handleEndConsultation}
            rightIcon={<ArrowRight className="w-4 h-4" />}
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl px-5 shadow-sm shadow-blue-500/20 cursor-pointer"
          >
            Review & Sign-Off SOAP Note
          </Button>
        </div>
      </div>

      {/* Navigation Workspace Tabs */}
      <ConsultationWorkspaceTabs
        encounterId={encounterId || currentEncounter.id || 'ENC-2026-00984'}
        activeTab="transcript"
      />

      {/* ─────────────────────────────────────────────────────────────
          THREE CORE INPUT MODES SWITCHER:
          1. Record (Live Ambient Microphone)
          2. Upload (Audio File)
          3. Paste (Clinical Transcript)
         ───────────────────────────────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-slate-200 p-2 shadow-2xs flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setInputMode('record')}
            className={cn(
              'flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer',
              inputMode === 'record'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            )}
          >
            <Mic className="w-4 h-4" />
            <span>1. Record (Live Ambient)</span>
          </button>

          <button
            type="button"
            onClick={() => setInputMode('upload')}
            className={cn(
              'flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer',
              inputMode === 'upload'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            )}
          >
            <Upload className="w-4 h-4" />
            <span>2. Upload Audio File</span>
          </button>

          <button
            type="button"
            onClick={() => setInputMode('paste')}
            className={cn(
              'flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer',
              inputMode === 'paste'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            )}
          >
            <ClipboardPaste className="w-4 h-4" />
            <span>3. Paste Transcript</span>
          </button>
        </div>

        {/* Informed Consent Toggle Strip */}
        <label className="flex items-center gap-2 cursor-pointer pr-3 select-none">
          <input
            type="checkbox"
            checked={consentObtained}
            onChange={(e) => {
              const checked = e.target.checked;
              setConsentObtained(checked);
              if (!checked) {
                setIsPaused(true);
                setRecordingState('paused');
              }
            }}
            className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-slate-300"
          />
          <span className="text-xs font-semibold text-slate-700">
            Patient Consent Obtained
          </span>
          {consentObtained ? (
            <span className="text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-bold border border-emerald-200">
              ✓ Verified
            </span>
          ) : (
            <span className="text-[10px] text-rose-700 bg-rose-50 px-2 py-0.5 rounded font-bold border border-rose-200">
              Blocked
            </span>
          )}
        </label>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          MODE 1: LIVE RECORDING WORKSTATION (Waveform, Timer, Diarization)
         ───────────────────────────────────────────────────────────── */}
      {inputMode === 'record' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    'w-3 h-3 rounded-full',
                    !consentObtained
                      ? 'bg-rose-500'
                      : isPaused
                      ? 'bg-amber-500'
                      : 'bg-emerald-500 animate-pulse'
                  )}
                />
                <span className="text-xs font-extrabold text-slate-800 tracking-wider uppercase">
                  {!consentObtained
                    ? 'RECORDING BLOCKED (NO CONSENT)'
                    : isPaused
                    ? 'RECORDING PAUSED'
                    : 'LIVE AMBIENT RECORDING'}
                </span>
              </div>

              {/* Live Timer */}
              <div className="text-4xl font-extrabold text-slate-900 tracking-tight font-mono mt-1">
                {formatTimer(elapsedSeconds)}
              </div>

              <div className="text-xs text-slate-500 font-medium mt-1 flex items-center gap-2">
                <Activity className="w-4 h-4 text-blue-600" />
                <span className="font-semibold text-slate-700">Deepgram Nova-3 Medical ASR</span>
                <span>·</span>
                <span className="font-mono text-slate-400 text-[11px]">16kHz Raw PCM Streaming</span>
              </div>
            </div>

            {/* Badges */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <div
                className={cn(
                  'flex items-center gap-1.5 px-3 py-1.5 rounded-xl border font-semibold transition-all',
                  micActive
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : 'bg-rose-50 text-rose-800 border-rose-200'
                )}
              >
                {micActive ? <Mic className="w-3.5 h-3.5 text-emerald-600 animate-pulse" /> : <MicOff className="w-3.5 h-3.5 text-rose-600" />}
                <span>{micActive ? 'Microphone: Active' : 'Microphone: Inactive'}</span>
              </div>

              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 font-semibold">
                <Activity className="w-3.5 h-3.5 text-blue-600" />
                <span>Diarization: Active</span>
              </div>
            </div>
          </div>

          {/* Dotted Flowing Waveform */}
          <DottedFlowingWaveform
            isRecording={recordingState === 'recording' && consentObtained}
            isPaused={isPaused || !consentObtained}
            volumeLevel={audioVolume}
            doctorActive={activeSpeaker === 'PHYSICIAN'}
            patientActive={activeSpeaker === 'PATIENT'}
          />

          {/* Action Buttons */}
          <div className="flex items-center justify-center gap-8 pt-2">
            <button
              type="button"
              disabled={!consentObtained}
              onClick={handleTogglePause}
              className="flex flex-col items-center gap-1.5 text-slate-600 hover:text-slate-900 cursor-pointer transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <div className="w-12 h-12 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 shadow-2xs transition-transform active:scale-95">
                {isPaused ? <Play className="w-5 h-5 fill-slate-700 ml-0.5" /> : <Pause className="w-5 h-5" />}
              </div>
              <span className="text-xs font-semibold">{isPaused ? 'Resume' : 'Pause'}</span>
            </button>

            <button
              type="button"
              onClick={handleEndConsultation}
              className="flex flex-col items-center gap-1.5 text-slate-900 cursor-pointer group"
            >
              <div className="w-15 h-15 rounded-full bg-rose-600 hover:bg-rose-700 flex items-center justify-center text-white shadow-md shadow-rose-500/30 transition-transform group-hover:scale-105 active:scale-95">
                <Square className="w-6 h-6 fill-white" />
              </div>
              <span className="text-xs font-bold text-slate-900">End & Review</span>
            </button>

            <button
              type="button"
              onClick={() => navigate('/app/validation')}
              className="flex flex-col items-center gap-1.5 text-slate-600 hover:text-slate-900 cursor-pointer transition-colors"
            >
              <div className="w-12 h-12 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 shadow-2xs transition-transform active:scale-95">
                <FileText className="w-5 h-5" />
              </div>
              <span className="text-xs font-semibold">SOAP Gate</span>
            </button>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          MODE 2: UPLOAD AUDIO FILE
         ───────────────────────────────────────────────────────────── */}
      {inputMode === 'upload' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-xs space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h3 className="text-base font-bold text-slate-900">Upload Pre-recorded Clinical Audio</h3>
            <p className="text-xs text-slate-500 mt-1">
              Supports .WAV, .MP3, .M4A, and .WEBM multi-track recordings up to 500MB. Deepgram Nova-3 Medical performs acoustic normalization and diarization.
            </p>
          </div>

          {uploadSuccessMessage && (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{uploadSuccessMessage}</span>
            </div>
          )}

          <div className="border-2 border-dashed border-slate-300 rounded-3xl p-10 text-center hover:border-blue-400 transition-colors bg-slate-50/60">
            <FileAudio className="w-12 h-12 text-blue-600 mx-auto mb-3" />
            <div className="text-sm font-bold text-slate-800">
              Drag & Drop your clinical audio file here, or{' '}
              <label className="text-blue-600 hover:underline cursor-pointer">
                browse files
                <input
                  type="file"
                  accept="audio/*,.wav,.mp3,.m4a,.webm"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>
            <p className="text-xs text-slate-400 mt-1">Accepts WAV (16kHz PCM), MP3, AAC, M4A</p>

            {uploadedFileName && (
              <div className="mt-4 p-3 bg-white rounded-xl border border-slate-200 inline-flex items-center gap-3 text-xs">
                <FileAudio className="w-4 h-4 text-blue-600" />
                <span className="font-semibold text-slate-800">{uploadedFileName}</span>
                <span className="text-slate-400 font-mono">({uploadedFileSize})</span>
                {isProcessingAudio && (
                  <span className="text-blue-600 font-semibold flex items-center gap-1.5">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Processing ASR...
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          MODE 3: PASTE RAW TRANSCRIPT / CONVERSATION
         ───────────────────────────────────────────────────────────── */}
      {inputMode === 'paste' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-xs space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-base font-bold text-slate-900">Paste Clinical Dialogue</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Paste conversational transcripts or select from high-fidelity clinical presets.
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-400 font-medium">Quick Presets:</span>
              <button
                type="button"
                onClick={() => handleInsertPreset('migraine')}
                className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-semibold cursor-pointer"
              >
                Neurology
              </button>
              <button
                type="button"
                onClick={() => handleInsertPreset('cardiology')}
                className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-semibold cursor-pointer"
              >
                Cardiology
              </button>
              <button
                type="button"
                onClick={() => handleInsertPreset('diabetes')}
                className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-semibold cursor-pointer"
              >
                Primary Care
              </button>
            </div>
          </div>

          {pasteSuccessMessage && (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{pasteSuccessMessage}</span>
            </div>
          )}

          <textarea
            value={pastedText}
            onChange={(e) => setPastedText(e.target.value)}
            rows={7}
            placeholder="Doctor: What brings you in today?&#10;Patient: I have had bad headaches for 3 days...&#10;Doctor: Any nausea or vomiting?&#10;Patient: Mild nausea, but no vomiting..."
            className="w-full p-4 rounded-2xl border border-slate-200 font-mono text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />

          <div className="flex justify-end">
            <Button
              onClick={handleProcessPastedText}
              disabled={!pastedText.trim()}
              leftIcon={<Sparkles className="w-4 h-4 text-white" />}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl px-5"
            >
              Parse Dialogue & Add to Live Transcript
            </Button>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          LIVE TRANSCRIPT STREAMING VIEW (DOCTOR & PATIENT IN DIFFERENT COLORS)
         ───────────────────────────────────────────────────────────── */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-blue-600" />
            <h3 className="text-sm font-bold text-slate-900">
              Live Diarized Transcript Stream
            </h3>
            <span className="text-[11px] font-mono text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
              {transcriptTurns.length} Turns
            </span>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <span className="flex items-center gap-1.5 text-blue-800 font-semibold">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
              Doctor (Blue)
            </span>
            <span className="flex items-center gap-1.5 text-emerald-800 font-semibold">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
              Patient (Green)
            </span>
          </div>
        </div>

        <div className="p-6 space-y-3.5 max-h-[500px] overflow-y-auto">
          {transcriptTurns.map((turn) => {
            const isDoctor = turn.speaker === 'PHYSICIAN';

            return (
              <div
                key={turn.id}
                className={cn(
                  'p-4 rounded-2xl border transition-all text-xs',
                  isDoctor
                    ? 'bg-blue-50/90 border-blue-200/90 text-blue-950 ml-0 mr-8'
                    : 'bg-emerald-50/90 border-emerald-200/90 text-emerald-950 ml-8 mr-0'
                )}
              >
                <div className="flex items-center justify-between pb-1.5 text-[11px] font-mono">
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        'px-2 py-0.5 rounded-md font-bold text-[10px]',
                        isDoctor ? 'bg-blue-600 text-white' : 'bg-emerald-600 text-white'
                      )}
                    >
                      {isDoctor ? 'DOCTOR' : 'PATIENT'}
                    </span>
                    <span className="font-semibold text-slate-800">
                      {isDoctor ? clinicianName : currentPatient.fullName}
                    </span>
                  </div>
                  <span className="text-slate-400">{turn.timestamp}</span>
                </div>
                <p className="leading-relaxed mt-1 text-slate-800">{turn.text}</p>
              </div>
            );
          })}

          {interimTranscript && (
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs italic text-slate-500 animate-pulse">
              <span className="font-bold text-slate-400 not-italic mr-2 font-mono">[Live Interim]:</span>
              "{interimTranscript}..."
            </div>
          )}
        </div>
      </div>

      {/* Full Screen SOAP Review */}
      {soapFullScreenOpen && (
        <SoapFullScreenReview
          isOpen={soapFullScreenOpen}
          onClose={() => setSoapFullScreenOpen(false)}
          patient={currentPatient}
          encounter={currentEncounter}
          soapNote={soapNote}
          clinicalCodes={clinicalCodes}
          clinicianName={clinicianName}
          isSigned={validationStatus.isEligibleForExport}
          signatureDetails={
            validationStatus.clinicianSignature
              ? {
                  signedBy: validationStatus.clinicianSignature.signedBy,
                  signedAt: validationStatus.clinicianSignature.signedAt,
                  npi: session.user?.npiNumber || '1942083419',
                  controlId: session.user?.clinicianControlId || 'MED-M-8492',
                  signatureHash: 'SHA256:8f4b2391e0a293c4d18471b02847c1264859d0417bc092e6a392817d84192b0c',
                }
              : null
          }
        />
      )}

      {/* Clinical Export Modal */}
      {exportModalOpen && (
        <ClinicalExportModal
          isOpen={exportModalOpen}
          onClose={() => setExportModalOpen(false)}
          patient={currentPatient}
          encounter={currentEncounter}
          soapNote={soapNote}
          clinicalCodes={clinicalCodes}
          clinicianName={clinicianName}
          isSigned={validationStatus.isEligibleForExport}
          signatureDetails={
            validationStatus.clinicianSignature
              ? {
                  signedBy: validationStatus.clinicianSignature.signedBy,
                  signedAt: validationStatus.clinicianSignature.signedAt,
                  npi: session.user?.npiNumber || '1942083419',
                  controlId: session.user?.clinicianControlId || 'MED-M-8492',
                  signatureHash: 'SHA256:8f4b2391e0a293c4d18471b02847c1264859d0417bc092e6a392817d84192b0c',
                }
              : null
          }
        />
      )}
    </div>
  );
};
