/**
 * ACI-SAMBHASYA Clinical Data Models & Pipeline Types
 * Primary Source of Truth: SYSTEM_ARCHITECTURE_SPECIFICATION.md
 */

// ============================================================================
// 1. M1-M12 CLINICAL PIPELINE
// ============================================================================

export type PipelineModuleId =
  | 'M1'   // Audio Ingestion & Acoustic Normalization
  | 'M2'   // Speaker Diarization & Role Attribution
  | 'M3'   // Clinical Entity Recognition (NER)
  | 'M4'   // Temporal Timeline Reconstruction
  | 'M5'   // Subjective Extraction (Chief Complaint, HPI, ROS)
  | 'M6'   // Objective Extraction (Vitals, Physical Exam, Labs)
  | 'M7'   // Assessment & Differential Diagnosis
  | 'M8'   // Plan Formulation (Rx, Orders, Referrals, Follow-up)
  | 'M9'   // Clinical Coding & Billing (ICD-10, CPT, SNOMED, RxNorm)
  | 'M10'  // Clinical Safety & Drug Invariant Verification
  | 'M11'  // Confidence & Completeness Verification Gate
  | 'M12'; // Multi-format EHR / FHIR Document Generator

export type PipelineStatus = 'idle' | 'queued' | 'processing' | 'completed' | 'failed' | 'requires_review';

export interface PipelineStepState {
  id: PipelineModuleId;
  name: string;
  description: string;
  status: PipelineStatus;
  progressPercent?: number;
  durationMs?: number;
  startedAt?: string;
  completedAt?: string;
  errorMessage?: string;
  warnings?: string[];
}

export interface PipelineExecutionState {
  encounterId: string;
  overallStatus: PipelineStatus;
  currentStepIndex: number;
  steps: Record<PipelineModuleId, PipelineStepState>;
  totalProcessingTimeMs?: number;
}

// ============================================================================
// 2. ASR & DEEPGRAM NOVA-3 MEDICAL STREAMING
// ============================================================================

export type SpeakerRole = 'doctor' | 'patient' | 'caregiver' | 'unknown';

export interface WordConfidence {
  word: string;
  start: number;
  end: number;
  confidence: number;
  punctuatedWord?: string;
  speaker?: number;
}

export interface SpeakerTurn {
  id: string;
  speakerId: number;
  role: SpeakerRole;
  speakerName?: string;
  startTime: number;
  endTime: number;
  text: string;
  confidence: number;
  isFinal: boolean;
  words?: WordConfidence[];
  entitiesDetected?: string[];
}

export interface StreamTranscriptionMessage {
  type: 'transcript_chunk' | 'speaker_turn' | 'pipeline_event' | 'heartbeat' | 'error';
  isFinal: boolean;
  text: string;
  speakerId?: number;
  role?: SpeakerRole;
  startTime?: number;
  endTime?: number;
  confidence?: number;
  timestamp: string;
  words?: WordConfidence[];
}

export type WebSocketConnectionStatus =
  | 'disconnected'
  | 'connecting'
  | 'connected'
  | 'reconnecting'
  | 'error';

// ============================================================================
// 3. CLINICAL ENTITIES & NER (M3)
// ============================================================================

export type ClinicalEntityCategory =
  | 'symptom'
  | 'condition'
  | 'medication'
  | 'dosage'
  | 'anatomy'
  | 'vital_sign'
  | 'lab_test'
  | 'procedure'
  | 'allergy';

export interface ClinicalEntity {
  id: string;
  text: string;
  category: ClinicalEntityCategory;
  confidence: number;
  startChar?: number;
  endChar?: number;
  turnId?: string;
  attributes?: {
    polarity?: 'positive' | 'negative' | 'uncertain';
    temporality?: 'current' | 'past' | 'family';
    severity?: 'mild' | 'moderate' | 'severe';
    frequency?: string;
    dosage?: string;
    route?: string;
  };
  matchedCode?: {
    system: 'ICD-10-CM' | 'CPT' | 'SNOMED-CT' | 'RxNorm';
    code: string;
    description: string;
  };
}

// ============================================================================
// 4. TEMPORAL TIMELINE (M4)
// ============================================================================

export interface ClinicalEvent {
  id: string;
  timestampDescription: string; // e.g. "3 days ago", "This morning"
  approximateIsoDate?: string;
  description: string;
  category: 'symptom_onset' | 'medication_change' | 'previous_procedure' | 'prior_diagnosis';
  entityIds: string[];
}

// ============================================================================
// 5. STRUCTURED SOAP NOTE (M5-M8)
// ============================================================================

export interface SubjectiveNote {
  chiefComplaint: string;
  historyOfPresentIllness: string[];
  reviewOfSystems: {
    system: string;
    findings: string[];
    isNegative?: boolean;
  }[];
  pastMedicalHistory?: string[];
  medicationsCurrent?: string[];
  allergies?: string[];
}

export interface ObjectiveNote {
  vitals: {
    bloodPressure?: string;
    heartRate?: number;
    respiratoryRate?: number;
    temperature?: number;
    oxygenSaturation?: number;
    weightKg?: number;
    heightCm?: number;
    bmi?: number;
  };
  physicalExam: {
    bodySystem: string;
    observation: string;
    isNormal: boolean;
  }[];
  diagnosticFindings?: {
    testName: string;
    result: string;
    unit?: string;
    referenceRange?: string;
    isAbnormal: boolean;
  }[];
}

export interface AssessmentItem {
  id: string;
  diagnosis: string;
  status: 'confirmed' | 'differential' | 'ruled_out' | 'chronic_stable' | 'acute';
  icd10Code?: string;
  rationale: string;
  confidence: number;
  clinicianVerified: boolean;
}

export interface PlanItem {
  id: string;
  category: 'medication' | 'lab_order' | 'radiology' | 'referral' | 'lifestyle' | 'followup';
  description: string;
  instructions?: string;
  status: 'draft' | 'approved' | 'modified';
  clinicianVerified: boolean;
}

export interface SoapNote {
  id: string;
  encounterId: string;
  version: number;
  generatedAt: string;
  lastEditedAt?: string;
  governanceState: 'ai_generated' | 'review_required' | 'clinician_verified' | 'finalized';
  subjective: SubjectiveNote;
  objective: ObjectiveNote;
  assessment: AssessmentItem[];
  plan: PlanItem[];
  clinicianNotes?: string;
  validationNotes?: string[];
}

// ============================================================================
// 6. CLINICAL CODING & SAFETY INVARIANTS (M9, M10)
// ============================================================================

export interface ClinicalCode {
  id: string;
  system: 'ICD-10-CM' | 'CPT' | 'SNOMED-CT' | 'RxNorm';
  code: string;
  display: string;
  confidence: number;
  billable: boolean;
  rationale: string;
  status: 'suggested' | 'approved' | 'rejected';
}

export interface SafetyAlert {
  id: string;
  severity: 'high' | 'moderate' | 'low';
  type: 'drug_interaction' | 'allergy_conflict' | 'dosage_anomaly' | 'contraindication';
  message: string;
  sourceEntities: string[];
  recommendation: string;
  acknowledgedByClinician: boolean;
}

// ============================================================================
// 7. PATIENT & ENCOUNTER
// ============================================================================

export interface Patient {
  id: string;
  mrn: string;
  fullName: string;
  gender: 'male' | 'female' | 'other' | 'undisclosed';
  dateOfBirth: string;
  age: number;
  primaryLanguage: string;
  contactNumber?: string;
  knownAllergies: string[];
  chronicConditions: string[];
  recentEncountersCount?: number;
}

export interface Encounter {
  id: string;
  patientId: string;
  patient: Patient;
  clinicianId: string;
  clinicianName: string;
  date: string;
  type: 'initial_consult' | 'follow_up' | 'urgent_care' | 'telehealth' | 'routine_checkup';
  status: 'scheduled' | 'in_progress' | 'transcribing' | 'processing' | 'ready_for_review' | 'validated' | 'exported';
  audioDurationSeconds?: number;
  summary?: string;
}

// ============================================================================
// 8. VALIDATION GATE (M11)
// ============================================================================

export interface ValidationGateStatus {
  encounterId: string;
  isEligibleForExport: boolean;
  overallCompletenessScore: number; // 0 - 100
  unverifiedAssessmentsCount: number;
  unverifiedPlanItemsCount: number;
  unacknowledgedSafetyAlertsCount: number;
  clinicianSignature?: {
    signedBy: string;
    signedAt: string;
    credentials: string;
  };
}

// ============================================================================
// 9. EXPORT ARTIFACTS (M12)
// ============================================================================

export type ExportFormat = 'pdf' | 'docx' | 'fhir';

export interface ExportJobStatus {
  encounterId: string;
  format: ExportFormat;
  status: 'pending' | 'generating' | 'ready' | 'failed';
  downloadUrl?: string;
  generatedAt?: string;
  fileSizeBytes?: number;
  errorMessage?: string;
}

// ============================================================================
// 10. API CONTRACTS
// ============================================================================

export interface ProcessEncounterRequest {
  encounterId: string;
  patientId: string;
  transcript: string;
  speakerTurns?: SpeakerTurn[];
  metadata?: {
    department?: string;
    visitType?: string;
    priorNotesSummary?: string;
  };
}

export interface ProcessEncounterResponse {
  encounterId: string;
  executionStatus: PipelineStatus;
  soapNote: SoapNote;
  entities: ClinicalEntity[];
  codes: ClinicalCode[];
  safetyAlerts: SafetyAlert[];
  validation: ValidationGateStatus;
  executionMetrics: {
    totalDurationMs: number;
    stepDurations: Record<PipelineModuleId, number>;
  };
}

export interface ValidateEncounterRequest {
  encounterId: string;
  clinicianId: string;
  reviewedSoapNote: SoapNote;
  approvedCodes: string[];
  acknowledgedAlertIds: string[];
  signatureAcknowledgment: boolean;
}

export interface ValidateEncounterResponse {
  encounterId: string;
  validationStatus: 'validated' | 'rejected' | 'pending_changes';
  validationTimestamp: string;
  exportReady: boolean;
  fhirBundleId?: string;
}
