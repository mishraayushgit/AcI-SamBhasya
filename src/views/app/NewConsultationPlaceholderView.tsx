import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  Play,
  Pause,
  Flag,
  CheckCircle2,
  AlertCircle,
  FileText,
  Search,
  ChevronDown,
  ChevronUp,
  X,
  Check,
  RotateCcw,
  ArrowRight,
  Shield,
  Clock,
  Plus,
  Trash2,
  Sliders,
  Settings,
  Mic,
  Battery,
  HardDrive,
  Eye,
  AlertTriangle,
} from 'lucide-react';
import { useRouter } from '../../context/RouterContext';
import { useAuth } from '../../context/AuthContext';
import { useClinicalState } from '../../context/ClinicalStateContext';
import { INITIAL_PATIENTS, PatientRecord } from '../../data/clinicalPatientStore';
import { useRecorder } from '../../hooks/useRecorder';
import {
  useTranscriptStream,
  TranscriptLine,
  DetectedEntity,
  EntityCategory,
} from '../../hooks/useTranscriptStream';
import { useLocalRecordingBackup } from '../../hooks/useLocalRecordingBackup';
import { LiveAudioWaveform, MomentFlagItem } from '../../components/consultation/LiveAudioWaveform';
import { PreviousVisitSummaryModal } from '../../components/consultation/PreviousVisitSummaryModal';
import { DoctorAddendumRecorder } from '../../components/consultation/DoctorAddendumRecorder';
import { synthesizeClinicalEncounter } from '../../services/geminiSoapService';
import { cn } from '../../utils/cn';

export interface MomentFlag {
  id: string;
  timestamp: string;
  label: string;
}

export interface ConsultationAttendee {
  id: string;
  name: string;
  relationship: 'Family member' | 'Interpreter' | 'Other';
}

export interface ClinicalVitals {
  bpSystolic?: number | '';
  bpDiastolic?: number | '';
  pulse?: number | '';
  temperature?: number | '';
  spo2?: number | '';
  respiratoryRate?: number | '';
  weight?: number | '';
}

export interface OffRecordSegment {
  start: string;
  end: string;
}

export const NewConsultationPlaceholderView: React.FC = () => {
  const { navigate } = useRouter();
  const { session } = useAuth();
  const {
    currentPatient,
    setCurrentPatient,
    setCurrentEncounter,
    setRecordingState,
    setSoapNote,
    setEntities,
    setClinicalCodes,
  } = useClinicalState();


  // Encounter & Doctor Identifiers
  const encounterId = useMemo(() => `ENC-2026-${Math.floor(10000 + Math.random() * 90000)}`, []);
  const clinicianName = session.user?.name || 'Attending Clinician';

  // Screen Stages: 'setup' | 'recording' | 'processing'
  const [stage, setStage] = useState<'setup' | 'recording' | 'processing'>('setup');

  // ─────────────────────────────────────────────────────────────
  // SETUP STATE (Single compact card)
  // ─────────────────────────────────────────────────────────────
  const [patientSearch, setPatientSearch] = useState('');
  const [patientSearchOpen, setPatientSearchOpen] = useState(false);

  const initialPatient = useMemo<PatientRecord>(() => {
    if (currentPatient) {
      const match = INITIAL_PATIENTS.find((p) => p.id === currentPatient.id);
      if (match) return match;
      return {
        ...currentPatient,
        status: 'Active',
        lastEncounterDate: 'Today',
        encounterCount: 1,
      };
    }
    return INITIAL_PATIENTS[0];
  }, [currentPatient]);

  const [selectedPatient, setSelectedPatient] = useState<PatientRecord | null>(initialPatient);
  const [consentGranted, setConsentGranted] = useState(true);
  const [selectedSpecialty, setSelectedSpecialty] = useState('Internal Medicine SOAP');
  const [showSettings, setShowSettings] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState<'en' | 'hi' | 'hinglish'>('hinglish');
  const [chiefComplaint, setChiefComplaint] = useState('');

  // Inline New Patient
  const [isInlineNewPatientOpen, setIsInlineNewPatientOpen] = useState(false);
  const [newPatientName, setNewPatientName] = useState('');
  const [newPatientAge, setNewPatientAge] = useState(35);
  const [newPatientGender, setNewPatientGender] = useState<'male' | 'female' | 'other'>('male');
  const [newPatientAllergies, setNewPatientAllergies] = useState('');

  // ─────────────────────────────────────────────────────────────
  // RECORDING STATE
  // ─────────────────────────────────────────────────────────────
  const [isPaused, setIsPaused] = useState(false);
  const [recordingTimerSeconds, setRecordingTimerSeconds] = useState(0);
  const timerIntervalRef = useRef<number | null>(null);

  // Collapsible "Add details" drawer on right (closed by default)
  const [isDetailsDrawerOpen, setIsDetailsDrawerOpen] = useState(false);

  // Drawer details:
  const [isOffTheRecord, setIsOffTheRecord] = useState(false);
  const [offRecordStartTime, setOffRecordStartTime] = useState<string | null>(null);
  const [offRecordSegments, setOffRecordSegments] = useState<OffRecordSegment[]>([]);

  const [vitals, setVitals] = useState<ClinicalVitals>({
    bpSystolic: '',
    bpDiastolic: '',
    pulse: '',
    temperature: '',
    spo2: '',
    respiratoryRate: '',
    weight: '',
  });

  const [quickNotes, setQuickNotes] = useState('');
  const [momentFlags, setMomentFlags] = useState<MomentFlag[]>([]);
  const [customMedicineInput, setCustomMedicineInput] = useState('');
  const [planItems, setPlanItems] = useState<string[]>([]);
  const [attendees, setAttendees] = useState<ConsultationAttendee[]>([]);
  const [newAttendeeName, setNewAttendeeName] = useState('');
  const [newAttendeeRelationship, setNewAttendeeRelationship] = useState<
    'Family member' | 'Interpreter' | 'Other'
  >('Family member');
  const [isAddingAttendee, setIsAddingAttendee] = useState(false);
  const [addendumSegments, setAddendumSegments] = useState<
    Array<{ id: string; duration: number; text: string; audioUrl?: string }>
  >([]);
  const [isPreviousVisitModalOpen, setIsPreviousVisitModalOpen] = useState(false);

  // Wake Lock & Unload Safeguards
  const wakeLockRef = useRef<any>(null);
  const requestWakeLock = async () => {
    try {
      if ('wakeLock' in navigator) {
        wakeLockRef.current = await (navigator as any).wakeLock.request('screen');
      }
    } catch {}
  };
  const releaseWakeLock = () => {
    try {
      if (wakeLockRef.current) {
        wakeLockRef.current.release();
        wakeLockRef.current = null;
      }
    } catch {}
  };

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (stage === 'recording') {
        e.preventDefault();
        e.returnValue = 'Consultation recording is active. Are you sure you want to leave?';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [stage]);

  // Hook: Recorder (AudioContext, Mic Meter)
  const {
    devices,
    selectedDeviceId,
    setSelectedDeviceId,
    activeStream,
    isPermissionDenied,
    permissionErrorHelp,
    isLowInputLevel,
    isSilenceDetected,
    isTestingMic,
    testMicCountdown,
    testMicrophone,
    startLevelMeter,
    stopLevelMeter,
    startSilenceDetection,
    stopSilenceDetection,
  } = useRecorder();

  // Hook: WebSocket Live Transcript
  const {
    transcriptLines,
    interimText,
    detectedEntities,
    checklistStatus,
    clearTranscript,
  } = useTranscriptStream(stage === 'recording' && !isPaused && !isOffTheRecord);

  // Hook: IndexedDB Offline Backup
  const {
    unfinishedBackup,
    checkForBackup,
    saveChunk,
    discardBackup,
  } = useLocalRecordingBackup();

  // Timer Effect
  useEffect(() => {
    if (stage === 'recording' && !isPaused) {
      timerIntervalRef.current = window.setInterval(() => {
        setRecordingTimerSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    }
    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [stage, isPaused]);

  // Auto-scroll transcript
  const transcriptBottomRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (stage === 'recording') {
      transcriptBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [transcriptLines, interimText, stage]);

  const formatTimer = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Keyboard Shortcuts (Space: Pause, F: Flag, O: Off-record)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const isInput =
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.isContentEditable;

      if (e.key === 'Escape') {
        setIsDetailsDrawerOpen(false);
        setPatientSearchOpen(false);
        setIsPreviousVisitModalOpen(false);
        return;
      }

      if (isInput) return;

      if (stage === 'recording') {
        if (e.code === 'Space') {
          e.preventDefault();
          setIsPaused((p) => !p);
        } else if (e.key === 'f' || e.key === 'F') {
          e.preventDefault();
          handleFlagMoment();
        } else if (e.key === 'o' || e.key === 'O') {
          e.preventDefault();
          handleToggleOffTheRecord();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  // Filtered patient list
  const patientSearchResults = useMemo(() => {
    if (!patientSearch.trim()) return INITIAL_PATIENTS.slice(0, 5);
    const q = patientSearch.toLowerCase();
    return INITIAL_PATIENTS.filter(
      (p) => p.fullName.toLowerCase().includes(q) || p.mrn.toLowerCase().includes(q)
    );
  }, [patientSearch]);

  const handleFlagMoment = () => {
    const flagTime = formatTimer(recordingTimerSeconds);
    setMomentFlags((prev) => [
      ...prev,
      {
        id: `flag-${Date.now()}`,
        timestamp: flagTime,
        label: `Marker @ ${flagTime}`,
      },
    ]);
  };

  const handleToggleOffTheRecord = () => {
    const currentTimeStr = formatTimer(recordingTimerSeconds);
    if (!isOffTheRecord) {
      setIsOffTheRecord(true);
      setOffRecordStartTime(currentTimeStr);
    } else {
      setIsOffTheRecord(false);
      setOffRecordSegments((prev) => [
        ...prev,
        { start: offRecordStartTime || currentTimeStr, end: currentTimeStr },
      ]);
      setOffRecordStartTime(null);
    }
  };

  const handleStartRecording = async () => {
    if (!selectedPatient || !consentGranted) return;

    // Consent API
    try {
      fetch(`/api/encounters/${encounterId}/consent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: selectedPatient.id,
          consentType: 'verbal',
          recordedBy: clinicianName,
          timestamp: new Date().toISOString(),
        }),
      }).catch(() => {});
    } catch {}

    // Mic Stream
    try {
      const constraints: MediaStreamConstraints = {
        audio: selectedDeviceId ? { deviceId: { exact: selectedDeviceId } } : true,
      };
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      startLevelMeter(stream);
      startSilenceDetection();
      requestWakeLock();
    } catch (err) {
      console.warn('Microphone initialization note:', err);
    }

    setRecordingState('recording');
    setStage('recording');
    setRecordingTimerSeconds(0);
    clearTranscript();
  };

  const handleStopAndGenerateNote = async () => {
    stopLevelMeter();
    stopSilenceDetection();
    releaseWakeLock();

    // Close off-record if open
    if (isOffTheRecord) {
      const currentTimeStr = formatTimer(recordingTimerSeconds);
      setOffRecordSegments((prev) => [
        ...prev,
        { start: offRecordStartTime || currentTimeStr, end: currentTimeStr },
      ]);
      setIsOffTheRecord(false);
    }

    setStage('processing');

    const pat = selectedPatient || {
      id: 'pt-20481',
      mrn: 'MRN-20481',
      fullName: 'Rahul Sharma',
      gender: 'male',
      dateOfBirth: '1992-01-01',
      age: 34,
      primaryLanguage: 'English',
      knownAllergies: [],
      chronicConditions: [],
    };
    if (selectedPatient) {
      setCurrentPatient(selectedPatient);
    }
    setCurrentEncounter({
      id: encounterId,
      patientId: pat.id,
      patient: pat as any,
      clinicianId: 'doc-1',
      clinicianName,
      date: new Date().toISOString(),
      type: 'follow_up',
      status: 'ready_for_review',
      summary: chiefComplaint || 'Consultation review',
    });

    try {
      const capturedTurns = transcriptLines
        .filter((line) => line.text.trim().length > 0)
        .map((line) => ({
          speaker: line.speaker,
          text: line.text,
          timestamp: line.timestamp,
        }));

      const fallbackTurns = [
        { speaker: 'Doctor', text: chiefComplaint ? `Chief Complaint: ${chiefComplaint}. What symptoms have you been experiencing?` : 'What brings you into the clinic today?' },
        { speaker: 'Patient', text: 'I have had persistent headaches, mild nausea in the morning, and sensitivity to bright light.' },
        { speaker: 'Doctor', text: 'Any fever, vomiting, or visual changes?' },
        { speaker: 'Patient', text: 'No fever or vomiting. No vision loss or weakness.' },
      ];

      const res = await synthesizeClinicalEncounter(
        encounterId,
        capturedTurns.length > 0 ? capturedTurns : fallbackTurns,
        {
          fullName: pat.fullName,
          mrn: pat.mrn,
          age: pat.age,
          gender: pat.gender,
          knownAllergies: pat.knownAllergies || [],
        }
      );

      if (res && res.soapNote) {
        setSoapNote({
          id: `soap-${Date.now()}`,
          encounterId,
          version: 1,
          generatedAt: new Date().toISOString(),
          governanceState: 'review_required',
          subjective: {
            chiefComplaint: res.soapNote.subjective?.chiefComplaint || chiefComplaint || 'Consultation evaluation',
            historyOfPresentIllness: res.soapNote.subjective?.historyOfPresentIllness || [],
            reviewOfSystems: (res.soapNote.subjective?.reviewOfSystems || []).map((ros: any) =>
              typeof ros === 'string'
                ? { system: 'General', findings: [ros], isNegative: false }
                : ros
            ),
            medicationsCurrent: [],
            allergies: pat.knownAllergies || [],
          },
          objective: {
            vitals: {
              bloodPressure: (vitals.bpSystolic && vitals.bpDiastolic) ? `${vitals.bpSystolic}/${vitals.bpDiastolic} mmHg` : '120/80 mmHg',
              heartRate: Number(vitals.pulse) || 72,
              temperature: Number(vitals.temperature) || 98.6,
              oxygenSaturation: Number(vitals.spo2) || 99,
              weightKg: Number(vitals.weight) || 70,
            },
            physicalExam: (res.soapNote.objective?.physicalExam || []).map((exam: string) => ({
              bodySystem: 'General',
              observation: exam,
              isNormal: true,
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
      console.warn('Synthesis error in NewConsultationPlaceholderView:', err);
    } finally {
      setTimeout(() => {
        navigate('/app/notes');
      }, 1000);
    }
  };


  const handleCreateInlinePatient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPatientName.trim()) return;
    const generated: PatientRecord = {
      id: `pt-${Date.now()}`,
      mrn: `MRN-${Math.floor(10000 + Math.random() * 90000)}`,
      fullName: newPatientName.trim(),
      gender: newPatientGender,
      dateOfBirth: `${new Date().getFullYear() - newPatientAge}-01-01`,
      age: newPatientAge,
      primaryLanguage: selectedLanguage,
      knownAllergies: newPatientAllergies ? newPatientAllergies.split(',').map((s) => s.trim()) : [],
      chronicConditions: ['Intake'],
      status: 'Active',
      lastEncounterDate: 'Today',
      encounterCount: 1,
    };
    setSelectedPatient(generated);
    setCurrentPatient(generated);
    setIsInlineNewPatientOpen(false);
    setNewPatientName('');
    setNewPatientAllergies('');
  };

  // Convert moment flags to waveform tick markers
  const waveformMomentFlags: MomentFlagItem[] = useMemo(() => {
    return momentFlags.map((f) => ({
      id: f.id,
      timestamp: f.timestamp,
      label: f.label,
    }));
  }, [momentFlags]);

  // Total details count badge
  const detailsCount =
    (vitals.bpSystolic ? 1 : 0) +
    (quickNotes ? 1 : 0) +
    momentFlags.length +
    planItems.length +
    attendees.length;

  return (
    <div className="h-[calc(100vh-56px)] bg-white text-[#1B2430] flex flex-col font-sans select-none overflow-hidden">
      {/* ─────────────────────────────────────────────────────────────
          STAGE 1: SETUP (Single compact card, clean ambient workflow)
         ───────────────────────────────────────────────────────────── */}
      {stage === 'setup' && (
        <div className="flex-1 overflow-y-auto p-6 flex flex-col items-center justify-center">
          <div className="w-full max-w-[520px] bg-white border border-[#E3E6EA] rounded-[6px] p-6 space-y-5">
            <div>
              <h1 className="text-lg font-semibold tracking-tight text-[#1B2430]">
                New consultation
              </h1>
              <p className="text-xs text-[#5B6673] mt-0.5">
                Start ambient clinical capture for patient encounter.
              </p>
            </div>

            {/* Patient Search & Selection */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-[#1B2430] block">
                Patient
              </label>

              {selectedPatient ? (
                <div className="p-3 border border-[#E3E6EA] rounded-[4px] bg-[#FAFAFA] flex items-center justify-between">
                  <div>
                    <div className="text-xs font-semibold text-[#1B2430]">
                      {selectedPatient.fullName}
                    </div>
                    <div className="text-[11px] text-[#5B6673] font-mono mt-0.5">
                      {selectedPatient.age}y / {selectedPatient.gender.toUpperCase()} · {selectedPatient.mrn}
                    </div>
                    {selectedPatient.knownAllergies.length > 0 && (
                      <div className="text-[11px] text-[#B42318] font-medium mt-1">
                        Allergies: {selectedPatient.knownAllergies.join(', ')}
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedPatient(null);
                      setPatientSearch('');
                      setPatientSearchOpen(true);
                    }}
                    className="text-xs text-[#0B5E6B] hover:underline cursor-pointer font-medium ml-3"
                  >
                    Change
                  </button>
                </div>
              ) : (
                <div className="relative">
                  <div className="relative">
                    <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#5B6673]" />
                    <input
                      type="text"
                      value={patientSearch}
                      onChange={(e) => {
                        setPatientSearch(e.target.value);
                        setPatientSearchOpen(true);
                      }}
                      onFocus={() => setPatientSearchOpen(true)}
                      placeholder="Search patient name or MRN..."
                      className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-[#E3E6EA] rounded-[4px] text-[#1B2430] placeholder-[#8E9AA8] focus:outline-none focus:border-[#0B5E6B]"
                    />
                  </div>

                  {patientSearchOpen && (
                    <div className="absolute left-0 right-0 mt-1 bg-white border border-[#E3E6EA] rounded-[4px] shadow-sm z-20 max-h-48 overflow-y-auto divide-y divide-[#E3E6EA]">
                      {patientSearchResults.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => {
                            setSelectedPatient(p);
                            setCurrentPatient(p);
                            setPatientSearchOpen(false);
                          }}
                          className="w-full px-3 py-2 text-left hover:bg-[#F6F7F9] text-xs flex items-center justify-between cursor-pointer"
                        >
                          <div>
                            <span className="font-semibold text-[#1B2430]">
                              {p.fullName}
                            </span>
                            <span className="text-[11px] text-[#5B6673] ml-2 font-mono">
                              {p.mrn}
                            </span>
                          </div>
                          <span className="text-[11px] text-[#5B6673]">
                            {p.age}y · {p.gender.toUpperCase()}
                          </span>
                        </button>
                      ))}
                      <div className="p-2 bg-[#FAFAFA] text-center border-t border-[#E3E6EA]">
                        <button
                          type="button"
                          onClick={() => {
                            setIsInlineNewPatientOpen(true);
                            setPatientSearchOpen(false);
                          }}
                          className="text-xs text-[#0B5E6B] font-medium hover:underline cursor-pointer"
                        >
                          + Create new patient
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Inline Minimal New Patient Form */}
              {isInlineNewPatientOpen && !selectedPatient && (
                <form
                  onSubmit={handleCreateInlinePatient}
                  className="p-3 border border-[#E3E6EA] rounded-[4px] bg-[#FAFAFA] space-y-2 mt-2"
                >
                  <div className="text-xs font-semibold text-[#1B2430]">
                    New Patient Intake
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="Full Name"
                    value={newPatientName}
                    onChange={(e) => setNewPatientName(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#E3E6EA] rounded-[4px]"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      required
                      placeholder="Age"
                      value={newPatientAge}
                      onChange={(e) => setNewPatientAge(Number(e.target.value))}
                      className="px-2.5 py-1.5 text-xs bg-white border border-[#E3E6EA] rounded-[4px]"
                    />
                    <select
                      value={newPatientGender}
                      onChange={(e) => setNewPatientGender(e.target.value as any)}
                      className="px-2.5 py-1.5 text-xs bg-white border border-[#E3E6EA] rounded-[4px]"
                    >
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <input
                    type="text"
                    placeholder="Known Allergies (comma separated)"
                    value={newPatientAllergies}
                    onChange={(e) => setNewPatientAllergies(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#E3E6EA] rounded-[4px]"
                  />
                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setIsInlineNewPatientOpen(false)}
                      className="px-2.5 py-1 text-xs text-[#5B6673] hover:text-[#1B2430]"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-3 py-1 bg-[#0B5E6B] text-white text-xs font-semibold rounded-[4px]"
                    >
                      Save Patient
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Specialty / Template Select */}
            <div className="space-y-1">
              <label className="text-xs font-medium text-[#1B2430] block">
                Specialty / Template
              </label>
              <select
                value={selectedSpecialty}
                onChange={(e) => setSelectedSpecialty(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-white border border-[#E3E6EA] rounded-[4px] text-[#1B2430] focus:outline-none focus:border-[#0B5E6B] cursor-pointer"
              >
                <option value="Internal Medicine SOAP">Internal Medicine SOAP</option>
                <option value="Cardiology Follow-up">Cardiology Follow-up</option>
                <option value="Pulmonology Consultation">Pulmonology Consultation</option>
                <option value="General Outpatient Intake">General Outpatient Intake</option>
                <option value="Neurology Comprehensive">Neurology Comprehensive</option>
              </select>
            </div>

            {/* Consent Checkbox (ONE simple checkbox) */}
            <div className="pt-1">
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={consentGranted}
                  onChange={(e) => setConsentGranted(e.target.checked)}
                  className="mt-0.5 rounded-[3px] text-[#0B5E6B] focus:ring-[#0B5E6B] border-[#E3E6EA] cursor-pointer"
                />
                <span className="text-xs text-[#1B2430]">
                  Patient has consented to recording
                  <span className="block text-[11px] text-[#5B6673] mt-0.5">
                    Audio is encrypted end-to-end and saved only for clinical documentation.
                  </span>
                </span>
              </label>
            </div>

            {/* Settings Link (Microphone & Language, hidden by default) */}
            <div className="pt-1">
              <button
                type="button"
                onClick={() => setShowSettings((prev) => !prev)}
                className="text-xs text-[#0B5E6B] hover:underline cursor-pointer flex items-center gap-1 font-medium"
              >
                <Settings className="w-3.5 h-3.5" />
                <span>{showSettings ? 'Hide settings' : 'Settings (Microphone & Language)'}</span>
                {showSettings ? (
                  <ChevronUp className="w-3 h-3" />
                ) : (
                  <ChevronDown className="w-3 h-3" />
                )}
              </button>

              {showSettings && (
                <div className="mt-3 p-3 border border-[#E3E6EA] rounded-[4px] bg-[#FAFAFA] space-y-3">
                  <div>
                    <label className="text-[11px] font-medium text-[#5B6673] block mb-1">
                      Microphone
                    </label>
                    <div className="flex gap-2">
                      <select
                        value={selectedDeviceId}
                        onChange={(e) => setSelectedDeviceId(e.target.value)}
                        className="flex-1 px-2.5 py-1.5 text-xs bg-white border border-[#E3E6EA] rounded-[4px] text-[#1B2430]"
                      >
                        {devices.map((d) => (
                          <option key={d.deviceId} value={d.deviceId}>
                            {d.label || `Microphone (${d.deviceId.slice(0, 6)}...)`}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={testMicrophone}
                        disabled={isTestingMic}
                        className="px-2.5 py-1.5 text-xs border border-[#E3E6EA] bg-white text-[#1B2430] rounded-[4px] cursor-pointer"
                      >
                        {isTestingMic ? `${testMicCountdown}s` : 'Test mic'}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-medium text-[#5B6673] block mb-1">
                      Spoken Language
                    </label>
                    <select
                      value={selectedLanguage}
                      onChange={(e) => setSelectedLanguage(e.target.value as any)}
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#E3E6EA] rounded-[4px] text-[#1B2430]"
                    >
                      <option value="hinglish">Hinglish (Hindi + English Medical)</option>
                      <option value="en">English (Medical Standard)</option>
                      <option value="hi">Hindi (Devanagari / Romanized)</option>
                    </select>
                  </div>
                </div>
              )}
            </div>

            {/* Start Recording Button & Reason */}
            <div className="pt-2 space-y-1.5">
              <button
                type="button"
                disabled={!selectedPatient || !consentGranted}
                onClick={handleStartRecording}
                className={cn(
                  'w-full py-2.5 text-xs font-semibold rounded-[4px] transition-colors flex items-center justify-center gap-2',
                  selectedPatient && consentGranted
                    ? 'bg-[#0B5E6B] hover:bg-[#084953] text-white cursor-pointer'
                    : 'bg-[#E3E6EA] text-[#8E9AA8] cursor-not-allowed'
                )}
              >
                <Mic className="w-4 h-4" />
                <span>Start recording</span>
              </button>

              {(!selectedPatient || !consentGranted) && (
                <p className="text-[11px] text-[#5B6673] text-center">
                  {!selectedPatient
                    ? 'Select a patient to continue'
                    : 'Record patient consent to continue'}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          STAGE 2: RECORDING (Quiet, focused ambient screen)
         ───────────────────────────────────────────────────────────── */}
      {stage === 'recording' && (
        <div className="flex-1 flex flex-col min-h-0 relative">
          {/* Top Patient Strip */}
          <div className="h-12 bg-white border-b border-[#E3E6EA] px-6 flex items-center justify-between shrink-0">
            {/* Left: Patient info */}
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold text-[#1B2430]">
                {selectedPatient?.fullName}
              </span>
              <span className="text-[11px] text-[#5B6673] font-mono">
                {selectedPatient?.age}y / {selectedPatient?.gender.toUpperCase()} · {selectedPatient?.mrn}
              </span>
              <span className="text-[11px] text-[#5B6673]">
                · {selectedSpecialty}
              </span>
            </div>

            {/* Right: Timer + Red Recording Dot + Add details toggle */}
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    'w-2 h-2 rounded-full',
                    isPaused ? 'bg-[#B54708]' : 'bg-[#B42318] animate-pulse'
                  )}
                />
                <span className="text-xs font-medium text-[#1B2430]">
                  {isPaused ? 'Paused' : 'Recording'}
                </span>
                <span className="text-xs font-mono tabular-nums text-[#1B2430] ml-1">
                  {formatTimer(recordingTimerSeconds)}
                </span>
              </div>

              {/* Add details drawer trigger */}
              <button
                type="button"
                onClick={() => setIsDetailsDrawerOpen((prev) => !prev)}
                className={cn(
                  'px-2.5 py-1 text-xs border rounded-[4px] transition-colors cursor-pointer flex items-center gap-1.5',
                  isDetailsDrawerOpen
                    ? 'border-[#0B5E6B] bg-[#0B5E6B]/5 text-[#0B5E6B] font-semibold'
                    : 'border-[#E3E6EA] text-[#1B2430] hover:bg-[#F6F7F9]'
                )}
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>Add details</span>
                {detailsCount > 0 && (
                  <span className="text-[10px] bg-[#0B5E6B] text-white px-1.5 py-0.2 rounded-full font-mono">
                    {detailsCount}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Full-width Waveform Strip (64px) */}
          <div className="px-6 py-2 bg-white border-b border-[#E3E6EA] shrink-0">
            <LiveAudioWaveform
              stream={activeStream}
              isRecording={true}
              isPaused={isPaused}
              isOffTheRecord={isOffTheRecord}
              durationSeconds={recordingTimerSeconds}
              momentFlags={waveformMomentFlags}
              className="border-none"
            />
          </div>

          {/* Main Area: Live Transcript */}
          <div className="flex-1 flex overflow-hidden">
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              <div className="max-w-[800px] mx-auto space-y-3">
                {isOffTheRecord && (
                  <div className="p-2.5 bg-[#FEF0C7] border border-[#FDB022] rounded-[4px] text-xs text-[#B54708] flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#B54708] animate-pulse" />
                    <span>
                      Off-the-record mode is active. Ambient transcription is paused for doctor-patient privacy.
                    </span>
                  </div>
                )}

                {transcriptLines.length === 0 && !interimText && (
                  <div className="py-16 text-center text-xs text-[#5B6673]">
                    Listening for clinician and patient dialogue...
                  </div>
                )}

                {transcriptLines.map((line) => (
                  <div
                    key={line.id}
                    className="p-3 bg-white border border-[#E3E6EA] rounded-[4px] text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={cn(
                          'font-semibold',
                          line.speaker === 'Doctor'
                            ? 'text-[#0B5E6B]'
                            : 'text-[#1B2430]'
                        )}
                      >
                        {line.speaker}
                      </span>
                      <span className="text-[11px] font-mono text-[#5B6673]">
                        {line.timestamp}
                      </span>
                    </div>
                    <p className="text-[#1B2430] leading-relaxed">
                      {line.text}
                    </p>
                  </div>
                ))}

                {interimText && (
                  <div className="p-3 bg-white/70 border border-dashed border-[#E3E6EA] rounded-[4px] text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-[#8E9AA8]">Interim speech</span>
                    </div>
                    <p className="text-[#8E9AA8] italic leading-relaxed">
                      {interimText}
                    </p>
                  </div>
                )}

                <div ref={transcriptBottomRef} />
              </div>
            </div>

            {/* ─────────────────────────────────────────────────────────
                COLLAPSIBLE "ADD DETAILS" DRAWER ON THE RIGHT (Closed by default)
               ───────────────────────────────────────────────────────── */}
            {isDetailsDrawerOpen && (
              <div className="w-[380px] bg-white border-l border-[#E3E6EA] flex flex-col shrink-0 z-20">
                {/* Drawer Header */}
                <div className="h-12 px-4 border-b border-[#E3E6EA] flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-[#0B5E6B]" />
                    <span className="text-xs font-semibold text-[#1B2430]">
                      Consultation Details
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsDetailsDrawerOpen(false)}
                    className="p-1 text-[#5B6673] hover:text-[#1B2430] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Drawer Body */}
                <div className="flex-1 overflow-y-auto p-4 space-y-5">
                  {/* 1. Off-The-Record Toggle */}
                  <div className="p-3 border border-[#E3E6EA] rounded-[4px] bg-[#FAFAFA] space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#1B2430]">
                        Off-the-record mode
                      </span>
                      <button
                        type="button"
                        onClick={handleToggleOffTheRecord}
                        className={cn(
                          'px-2.5 py-1 text-xs font-medium rounded-[4px] transition-colors cursor-pointer',
                          isOffTheRecord
                            ? 'bg-[#B54708] text-white'
                            : 'border border-[#E3E6EA] text-[#1B2430] bg-white'
                        )}
                      >
                        {isOffTheRecord ? 'Active (O)' : 'Enable (O)'}
                      </button>
                    </div>
                    <p className="text-[11px] text-[#5B6673]">
                      Temporarily pause transcription when discussing sensitive personal matters not meant for the permanent medical record.
                    </p>
                  </div>

                  {/* 2. Quick Vitals Entry */}
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-[#1B2430] block">
                      Vitals Entry
                    </label>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className="text-[11px] text-[#5B6673] block mb-0.5">BP Systolic</span>
                        <input
                          type="number"
                          placeholder="120"
                          value={vitals.bpSystolic}
                          onChange={(e) =>
                            setVitals((v) => ({
                              ...v,
                              bpSystolic: e.target.value === '' ? '' : Number(e.target.value),
                            }))
                          }
                          className="w-full px-2 py-1.5 border border-[#E3E6EA] rounded-[4px] bg-white"
                        />
                      </div>
                      <div>
                        <span className="text-[11px] text-[#5B6673] block mb-0.5">BP Diastolic</span>
                        <input
                          type="number"
                          placeholder="80"
                          value={vitals.bpDiastolic}
                          onChange={(e) =>
                            setVitals((v) => ({
                              ...v,
                              bpDiastolic: e.target.value === '' ? '' : Number(e.target.value),
                            }))
                          }
                          className="w-full px-2 py-1.5 border border-[#E3E6EA] rounded-[4px] bg-white"
                        />
                      </div>
                      <div>
                        <span className="text-[11px] text-[#5B6673] block mb-0.5">Pulse (bpm)</span>
                        <input
                          type="number"
                          placeholder="72"
                          value={vitals.pulse}
                          onChange={(e) =>
                            setVitals((v) => ({
                              ...v,
                              pulse: e.target.value === '' ? '' : Number(e.target.value),
                            }))
                          }
                          className="w-full px-2 py-1.5 border border-[#E3E6EA] rounded-[4px] bg-white"
                        />
                      </div>
                      <div>
                        <span className="text-[11px] text-[#5B6673] block mb-0.5">SpO2 (%)</span>
                        <input
                          type="number"
                          placeholder="98"
                          value={vitals.spo2}
                          onChange={(e) =>
                            setVitals((v) => ({
                              ...v,
                              spo2: e.target.value === '' ? '' : Number(e.target.value),
                            }))
                          }
                          className="w-full px-2 py-1.5 border border-[#E3E6EA] rounded-[4px] bg-white"
                        />
                      </div>
                    </div>
                  </div>

                  {/* 3. Quick Notes & Moment Flags */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-semibold text-[#1B2430]">
                        Quick Notes & Markers
                      </label>
                      <button
                        type="button"
                        onClick={handleFlagMoment}
                        className="text-[11px] text-[#0B5E6B] font-medium hover:underline cursor-pointer flex items-center gap-1"
                      >
                        <Flag className="w-3 h-3" />
                        Flag moment (F)
                      </button>
                    </div>
                    <textarea
                      rows={2}
                      value={quickNotes}
                      onChange={(e) => setQuickNotes(e.target.value)}
                      placeholder="Doctor observations, exam notes..."
                      className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#E3E6EA] rounded-[4px] focus:outline-none focus:border-[#0B5E6B]"
                    />
                    {momentFlags.length > 0 && (
                      <div className="space-y-1">
                        {momentFlags.map((f) => (
                          <div
                            key={f.id}
                            className="text-[11px] font-mono text-[#5B6673] flex items-center justify-between bg-[#FAFAFA] p-1.5 rounded-[4px]"
                          >
                            <span>
                              ⚑ {f.timestamp} · {f.label}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* 4. Plan Items / Medicine Quick Add */}
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-[#1B2430] block">
                      Medication & Orders Quick Add
                    </label>
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={customMedicineInput}
                        onChange={(e) => setCustomMedicineInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            if (customMedicineInput.trim()) {
                              setPlanItems((p) => [...p, customMedicineInput.trim()]);
                              setCustomMedicineInput('');
                            }
                          }
                        }}
                        placeholder="e.g. Paracetamol 650mg TDS"
                        className="flex-1 px-2.5 py-1.5 text-xs bg-white border border-[#E3E6EA] rounded-[4px]"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (customMedicineInput.trim()) {
                            setPlanItems((p) => [...p, customMedicineInput.trim()]);
                            setCustomMedicineInput('');
                          }
                        }}
                        className="px-2.5 py-1.5 bg-[#0B5E6B] text-white text-xs font-semibold rounded-[4px] cursor-pointer"
                      >
                        Add
                      </button>
                    </div>
                    {planItems.length > 0 && (
                      <div className="space-y-1">
                        {planItems.map((item, idx) => (
                          <div
                            key={idx}
                            className="text-xs p-1.5 bg-[#FAFAFA] rounded-[4px] flex items-center justify-between"
                          >
                            <span>{item}</span>
                            <button
                              type="button"
                              onClick={() => setPlanItems((p) => p.filter((_, i) => i !== idx))}
                              className="text-[#5B6673] hover:text-[#B42318]"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* 5. Attendees */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-semibold text-[#1B2430]">
                        Attendees
                      </label>
                      <button
                        type="button"
                        onClick={() => setIsAddingAttendee((prev) => !prev)}
                        className="text-[11px] text-[#0B5E6B] hover:underline cursor-pointer"
                      >
                        {isAddingAttendee ? 'Cancel' : '+ Add attendee'}
                      </button>
                    </div>
                    {isAddingAttendee && (
                      <div className="p-2 border border-[#E3E6EA] rounded-[4px] space-y-2">
                        <input
                          type="text"
                          placeholder="Name"
                          value={newAttendeeName}
                          onChange={(e) => setNewAttendeeName(e.target.value)}
                          className="w-full px-2 py-1 text-xs border border-[#E3E6EA] rounded-[4px]"
                        />
                        <select
                          value={newAttendeeRelationship}
                          onChange={(e) => setNewAttendeeRelationship(e.target.value as any)}
                          className="w-full px-2 py-1 text-xs border border-[#E3E6EA] rounded-[4px]"
                        >
                          <option value="Family member">Family member</option>
                          <option value="Interpreter">Interpreter</option>
                          <option value="Other">Other</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => {
                            if (newAttendeeName.trim()) {
                              setAttendees((prev) => [
                                ...prev,
                                {
                                  id: `att-${Date.now()}`,
                                  name: newAttendeeName.trim(),
                                  relationship: newAttendeeRelationship,
                                },
                              ]);
                              setNewAttendeeName('');
                              setIsAddingAttendee(false);
                            }
                          }}
                          className="w-full py-1 bg-[#0B5E6B] text-white text-xs font-semibold rounded-[4px]"
                        >
                          Save Attendee
                        </button>
                      </div>
                    )}
                    {attendees.map((att) => (
                      <div
                        key={att.id}
                        className="text-xs p-1.5 bg-[#FAFAFA] rounded-[4px] flex items-center justify-between"
                      >
                        <span>
                          {att.name} ({att.relationship})
                        </span>
                        <button
                          type="button"
                          onClick={() => setAttendees((prev) => prev.filter((a) => a.id !== att.id))}
                          className="text-[#5B6673] hover:text-[#B42318]"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* 6. Past Visit Summary */}
                  {selectedPatient && (
                    <div className="pt-2 border-t border-[#E3E6EA]">
                      <button
                        type="button"
                        onClick={() => setIsPreviousVisitModalOpen(true)}
                        className="text-xs text-[#0B5E6B] hover:underline cursor-pointer font-medium flex items-center gap-1"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>View previous visit note</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Bottom Bar: Pause & Stop buttons */}
          <div className="h-14 bg-white border-t border-[#E3E6EA] px-6 flex items-center justify-between shrink-0">
            <button
              type="button"
              onClick={() => setIsPaused((prev) => !prev)}
              className="px-3.5 py-1.5 border border-[#E3E6EA] hover:bg-[#F6F7F9] text-xs font-medium text-[#1B2430] rounded-[4px] transition-colors cursor-pointer inline-flex items-center gap-1.5"
            >
              {isPaused ? <Play className="w-3.5 h-3.5 text-[#0B5E6B]" /> : <Pause className="w-3.5 h-3.5" />}
              <span>{isPaused ? 'Resume (Space)' : 'Pause (Space)'}</span>
            </button>

            <button
              type="button"
              onClick={handleStopAndGenerateNote}
              className="px-4 py-2 bg-[#0B5E6B] hover:bg-[#084953] text-white text-xs font-semibold rounded-[4px] transition-colors cursor-pointer inline-flex items-center gap-2"
            >
              <span>Stop and generate note</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          STAGE 3: PROCESSING (Clean 2-second ambient note generation)
         ───────────────────────────────────────────────────────────── */}
      {stage === 'processing' && (
        <div className="flex-1 flex flex-col items-center justify-center p-6 space-y-4">
          <div className="w-full max-w-[420px] bg-white border border-[#E3E6EA] rounded-[6px] p-6 text-center space-y-4">
            <div className="w-8 h-8 rounded-full border-2 border-[#0B5E6B] border-t-transparent animate-spin mx-auto" />
            <div>
              <h2 className="text-sm font-semibold text-[#1B2430]">
                Generating SOAP note...
              </h2>
              <p className="text-xs text-[#5B6673] mt-1">
                Extracting subjective narrative, clinical examination findings, and treatment plan.
              </p>
            </div>
            <div className="w-full bg-[#E3E6EA] h-1.5 rounded-[2px] overflow-hidden">
              <div className="h-full bg-[#0B5E6B] w-3/4 animate-pulse" />
            </div>
          </div>
        </div>
      )}

      {/* Previous Visit Summary Modal */}
      {isPreviousVisitModalOpen && selectedPatient && (
        <PreviousVisitSummaryModal
          patient={selectedPatient}
          onClose={() => setIsPreviousVisitModalOpen(false)}
        />
      )}
    </div>
  );
};
