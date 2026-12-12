import React, { createContext, useContext, useState, ReactNode } from 'react';
import {
  Patient,
  Encounter,
  SpeakerTurn,
  ClinicalEntity,
  SoapNote,
  ClinicalCode,
  ClinicalEvent,
  SafetyAlert,
  ValidationGateStatus,
  PipelineExecutionState,
  PipelineModuleId,
} from '../types/clinical';

export type RecordingState = 'idle' | 'recording' | 'paused' | 'stopped';

interface ClinicalStateContextType {
  // Current patient & encounter
  currentPatient: Patient;
  setCurrentPatient: (patient: Patient) => void;
  currentEncounter: Encounter;
  setCurrentEncounter: (encounter: Encounter) => void;

  // Recording & transcription
  recordingState: RecordingState;
  setRecordingState: (state: RecordingState) => void;
  isMicActive: boolean;
  setIsMicActive: (active: boolean) => void;
  rawTranscript: string;
  setRawTranscript: (text: string) => void;
  speakerTurns: SpeakerTurn[];
  addSpeakerTurn: (turn: SpeakerTurn) => void;
  setSpeakerTurns: (turns: SpeakerTurn[]) => void;
  clearTranscript: () => void;

  // M1-M12 Pipeline Execution
  pipelineState: PipelineExecutionState;
  updatePipelineStep: (stepId: PipelineModuleId, updates: Partial<PipelineExecutionState['steps'][PipelineModuleId]>) => void;
  resetPipeline: () => void;

  // Clinical Intelligence extracted items
  entities: ClinicalEntity[];
  setEntities: (entities: ClinicalEntity[]) => void;
  soapNote: SoapNote;
  setSoapNote: (note: SoapNote) => void;
  updateSoapSection: <K extends keyof SoapNote>(section: K, value: SoapNote[K]) => void;
  clinicalCodes: ClinicalCode[];
  setClinicalCodes: (codes: ClinicalCode[]) => void;
  safetyAlerts: SafetyAlert[];
  setSafetyAlerts: (alerts: SafetyAlert[]) => void;
  timelineEvents: ClinicalEvent[];
  setTimelineEvents: (events: ClinicalEvent[]) => void;

  // Validation Gate
  validationStatus: ValidationGateStatus;
  setValidationStatus: (status: ValidationGateStatus) => void;

  // Reset to initial demo state
  resetToDemoSession: () => void;
}

const INITIAL_PIPELINE_STEPS: PipelineExecutionState['steps'] = {
  M1: { id: 'M1', name: 'Audio Ingestion & Normalization', description: 'Deepgram Nova-3 Medical ASR streaming ingestion', status: 'idle' },
  M2: { id: 'M2', name: 'Speaker Diarization', description: 'Clinician / Patient role attribution', status: 'idle' },
  M3: { id: 'M3', name: 'Clinical Entity Extraction (NER)', description: 'Symptoms, anatomy, medications, dosages', status: 'idle' },
  M4: { id: 'M4', name: 'Temporal Timeline Reconstruction', description: 'Symptom chronologies and clinical event mapping', status: 'idle' },
  M5: { id: 'M5', name: 'Subjective Clinical Extraction', description: 'Chief complaint, HPI, and Review of Systems', status: 'idle' },
  M6: { id: 'M6', name: 'Objective Observations & Vitals', description: 'Vitals, physical examination, diagnostic data', status: 'idle' },
  M7: { id: 'M7', name: 'Assessment & Differential Reasoning', description: 'Clinical problem formulation and diagnosis synthesis', status: 'idle' },
  M8: { id: 'M8', name: 'Therapeutic Plan Formulation', description: 'Prescriptions, lab work, orders, and follow-up regimen', status: 'idle' },
  M9: { id: 'M9', name: 'Medical Coding (ICD-10 / CPT / SNOMED)', description: 'Autonomous cross-referencing and billable coding', status: 'idle' },
  M10: { id: 'M10', name: 'Drug Invariants & Safety Verification', description: 'Contraindications, interactions, and allergy checking', status: 'idle' },
  M11: { id: 'M11', name: 'Clinician Validation Gate', description: 'Mandatory human-in-the-loop review and digital signature', status: 'idle' },
  M12: { id: 'M12', name: 'EHR Export & FHIR Bundle Generator', description: 'Direct EHR payload, PDF, and DOCX document serialization', status: 'idle' },
};

const DEMO_PATIENT: Patient = {
  id: 'pt-89241',
  mrn: 'MRN-7840192',
  fullName: 'Arthur Pendelton',
  gender: 'male',
  dateOfBirth: '1962-04-14',
  age: 64,
  primaryLanguage: 'English',
  contactNumber: '+1 (555) 234-8901',
  knownAllergies: ['Penicillin (Anaphylaxis)', 'Sulfa Drugs'],
  chronicConditions: ['Type 2 Diabetes Mellitus', 'Essential Hypertension', 'Mild Osteoarthritis'],
  recentEncountersCount: 4,
};

const DEMO_ENCOUNTER: Encounter = {
  id: 'enc-2026-0925-01',
  patientId: 'pt-89241',
  patient: DEMO_PATIENT,
  clinicianId: 'clinician-dr-vance',
  clinicianName: 'Dr. Eleanor Vance, MD',
  date: '2026-09-25T10:30:00Z',
  type: 'follow_up',
  status: 'ready_for_review',
  audioDurationSeconds: 492,
  summary: 'Follow-up for chronic hypertension and exertional dyspnea with mild lower extremity edema.',
};

const DEMO_SOAP_NOTE: SoapNote = {
  id: 'soap-9021',
  encounterId: 'enc-2026-0925-01',
  version: 1,
  generatedAt: '2026-09-25T10:42:15Z',
  governanceState: 'review_required',
  subjective: {
    chiefComplaint: 'Shortness of breath on exertion and bilateral ankle swelling for 10 days.',
    historyOfPresentIllness: [
      'Patient reports progressive shortness of breath when climbing 1 flight of stairs for the past 10 days.',
      'Notices mild bilateral ankle swelling worsening toward evening.',
      'Denies chest pressure, orthopnea, or paroxysmal nocturnal dyspnea.',
      'Current adherence to Lisinopril 20mg daily confirmed.',
    ],
    reviewOfSystems: [
      { system: 'Cardiovascular', findings: ['Exertional dyspnea present', 'Mild bilateral pedal edema'], isNegative: false },
      { system: 'Respiratory', findings: ['No chronic cough', 'No wheezing'], isNegative: true },
      { system: 'Endocrine', findings: ['Blood glucose logged between 120-140 mg/dL fasting'], isNegative: false },
    ],
    medicationsCurrent: ['Lisinopril 20mg PO daily', 'Metformin 1000mg PO BID', 'Atorvastatin 40mg PO QHS'],
    allergies: ['Penicillin (Severe)', 'Sulfa'],
  },
  objective: {
    vitals: {
      bloodPressure: '138/86 mmHg',
      heartRate: 74,
      respiratoryRate: 16,
      temperature: 98.4,
      oxygenSaturation: 98,
      weightKg: 84.5,
      bmi: 27.2,
    },
    physicalExam: [
      { bodySystem: 'General', observation: 'Alert, oriented x4, in no acute distress.', isNormal: true },
      { bodySystem: 'Cardiovascular', observation: 'Regular rate and rhythm. S1/S2 present. No murmurs or rubs. Trace to 1+ bilateral pitting pedal edema.', isNormal: false },
      { bodySystem: 'Pulmonary', observation: 'Clear to auscultation bilaterally. No wheezes, rales, or rhonchi.', isNormal: true },
      { bodySystem: 'Abdomen', observation: 'Soft, non-tender, non-distended. Bowel sounds active.', isNormal: true },
    ],
    diagnosticFindings: [
      { testName: 'Serum Creatinine', result: '1.02', unit: 'mg/dL', referenceRange: '0.70 - 1.30', isAbnormal: false },
      { testName: 'BNP (B-type Natriuretic Peptide)', result: '142', unit: 'pg/mL', referenceRange: '< 100', isAbnormal: true },
    ],
  },
  assessment: [
    {
      id: 'as-1',
      diagnosis: 'Mild Compensated Heart Failure / Diastolic Dysfunction',
      status: 'differential',
      icd10Code: 'I50.30',
      rationale: 'Exertional dyspnea, elevated BNP (142 pg/mL), and trace dependent edema in hypertensive patient.',
      confidence: 0.94,
      clinicianVerified: false,
    },
    {
      id: 'as-2',
      diagnosis: 'Essential Hypertension, adequately controlled',
      status: 'confirmed',
      icd10Code: 'I10',
      rationale: 'In-office BP 138/86 on Lisinopril 20mg daily.',
      confidence: 0.99,
      clinicianVerified: true,
    },
  ],
  plan: [
    {
      id: 'pl-1',
      category: 'radiology',
      description: 'Order 2D Transthoracic Echocardiogram (TTE) with Doppler',
      instructions: 'Evaluate left ventricular ejection fraction and diastolic filling patterns.',
      status: 'draft',
      clinicianVerified: false,
    },
    {
      id: 'pl-2',
      category: 'medication',
      description: 'Initiate Chlorthalidone 12.5 mg PO daily morning',
      instructions: 'For dependent edema and blood pressure optimization. Recheck BMP in 2 weeks.',
      status: 'draft',
      clinicianVerified: false,
    },
    {
      id: 'pl-3',
      category: 'lifestyle',
      description: 'Dietary sodium restriction (< 2,000 mg/day) and daily weight logs',
      instructions: 'Report weight gain > 3 lbs in 24 hours or worsening dyspnea.',
      status: 'draft',
      clinicianVerified: false,
    },
  ],
};

const ClinicalStateContext = createContext<ClinicalStateContextType | undefined>(undefined);

export function ClinicalStateProvider({ children }: { children: ReactNode }) {
  const [currentPatient, setCurrentPatient] = useState<Patient>(DEMO_PATIENT);
  const [currentEncounter, setCurrentEncounter] = useState<Encounter>(DEMO_ENCOUNTER);
  const [recordingState, setRecordingState] = useState<RecordingState>('idle');
  const [isMicActive, setIsMicActive] = useState<boolean>(false);
  const [rawTranscript, setRawTranscript] = useState<string>('');
  const [speakerTurns, setSpeakerTurns] = useState<SpeakerTurn[]>([]);

  const [pipelineState, setPipelineState] = useState<PipelineExecutionState>({
    encounterId: DEMO_ENCOUNTER.id,
    overallStatus: 'idle',
    currentStepIndex: 0,
    steps: INITIAL_PIPELINE_STEPS,
  });

  const [entities, setEntities] = useState<ClinicalEntity[]>([]);
  const [soapNote, setSoapNote] = useState<SoapNote>(DEMO_SOAP_NOTE);
  const [clinicalCodes, setClinicalCodes] = useState<ClinicalCode[]>([
    { id: 'cd-1', system: 'ICD-10-CM', code: 'I50.30', display: 'Unspecified diastolic (heart failure)', confidence: 0.93, billable: true, rationale: 'Exertional dyspnea with pedal edema and elevated BNP', status: 'suggested' },
    { id: 'cd-2', system: 'ICD-10-CM', code: 'I10', display: 'Essential (primary) hypertension', confidence: 0.99, billable: true, rationale: 'Documented chronic hypertension', status: 'approved' },
    { id: 'cd-3', system: 'CPT', code: '99214', display: 'Office/Outpatient visit, established patient, moderate MDM', confidence: 0.95, billable: true, rationale: '2+ stable chronic illnesses or 1 chronic with exacerbation', status: 'suggested' },
  ]);

  const [safetyAlerts, setSafetyAlerts] = useState<SafetyAlert[]>([
    {
      id: 'al-1',
      severity: 'moderate',
      type: 'contraindication',
      message: 'Renal Function Monitoring with Thiazide-like Diuretic',
      sourceEntities: ['Chlorthalidone', 'Lisinopril'],
      recommendation: 'Verify baseline GFR > 30 and schedule 14-day basic metabolic panel (potassium and creatinine check).',
      acknowledgedByClinician: false,
    },
  ]);

  const [timelineEvents, setTimelineEvents] = useState<ClinicalEvent[]>([
    { id: 'ev-1', timestampDescription: '10 days ago', description: 'Onset of exertional dyspnea on stairs', category: 'symptom_onset', entityIds: ['symptom-dyspnea'] },
    { id: 'ev-2', timestampDescription: '4 days ago', description: 'Appearance of evening bilateral ankle edema', category: 'symptom_onset', entityIds: ['symptom-edema'] },
  ]);

  const [validationStatus, setValidationStatus] = useState<ValidationGateStatus>({
    encounterId: DEMO_ENCOUNTER.id,
    isEligibleForExport: false,
    overallCompletenessScore: 88,
    unverifiedAssessmentsCount: 1,
    unverifiedPlanItemsCount: 3,
    unacknowledgedSafetyAlertsCount: 1,
  });

  const addSpeakerTurn = (turn: SpeakerTurn) => {
    setSpeakerTurns((prev) => [...prev, turn]);
  };

  const clearTranscript = () => {
    setRawTranscript('');
    setSpeakerTurns([]);
  };

  const updatePipelineStep = (stepId: PipelineModuleId, updates: Partial<PipelineExecutionState['steps'][PipelineModuleId]>) => {
    setPipelineState((prev) => ({
      ...prev,
      steps: {
        ...prev.steps,
        [stepId]: {
          ...prev.steps[stepId],
          ...updates,
        },
      },
    }));
  };

  const resetPipeline = () => {
    setPipelineState({
      encounterId: currentEncounter.id,
      overallStatus: 'idle',
      currentStepIndex: 0,
      steps: INITIAL_PIPELINE_STEPS,
    });
  };

  const updateSoapSection = <K extends keyof SoapNote>(section: K, value: SoapNote[K]) => {
    setSoapNote((prev) => ({
      ...prev,
      [section]: value,
      lastEditedAt: new Date().toISOString(),
    }));
  };

  const resetToDemoSession = () => {
    setCurrentPatient(DEMO_PATIENT);
    setCurrentEncounter(DEMO_ENCOUNTER);
    setSoapNote(DEMO_SOAP_NOTE);
    setRecordingState('idle');
    setIsMicActive(false);
    clearTranscript();
    resetPipeline();
  };

  return (
    <ClinicalStateContext.Provider
      value={{
        currentPatient,
        setCurrentPatient,
        currentEncounter,
        setCurrentEncounter,
        recordingState,
        setRecordingState,
        isMicActive,
        setIsMicActive,
        rawTranscript,
        setRawTranscript,
        speakerTurns,
        addSpeakerTurn,
        setSpeakerTurns,
        clearTranscript,
        pipelineState,
        updatePipelineStep,
        resetPipeline,
        entities,
        setEntities,
        soapNote,
        setSoapNote,
        updateSoapSection,
        clinicalCodes,
        setClinicalCodes,
        safetyAlerts,
        setSafetyAlerts,
        timelineEvents,
        setTimelineEvents,
        validationStatus,
        setValidationStatus,
        resetToDemoSession,
      }}
    >
      {children}
    </ClinicalStateContext.Provider>
  );
}

export function useClinicalState() {
  const context = useContext(ClinicalStateContext);
  if (!context) {
    throw new Error('useClinicalState must be used within a ClinicalStateProvider');
  }
  return context;
}
