export type ReportValidationStatus = 'APPROVED' | 'PENDING_PHYSICIAN_VALIDATION';
export type ReportDocumentStatus = 'Ready' | 'Pending Review' | 'Generating';
export type ReportSpecialty = 'Neurology' | 'Internal Medicine' | 'General Medicine' | 'Cardiology' | 'Pulmonology' | 'Endocrinology';

export interface ReportSOAP {
  subjective: string;
  objective: string;
  assessment: string;
  plan: string;
  status: 'APPROVED' | 'REVIEW REQUIRED';
  generatedBy: string;
  lastUpdated: string;
}

export interface ReportCode {
  system: 'ICD-10-CM' | 'SNOMED CT' | 'CPT' | 'LOINC';
  code: string;
  description: string;
  status: string;
}

export interface ReportTimelineEvent {
  id: string;
  timestampDescription: string;
  category: string;
  description: string;
}

export interface ClinicalReportItem {
  id: string;
  encounterId: string;
  patientId: string;
  patientName: string;
  mrn: string;
  age: number;
  gender: string;
  dateOfBirth: string;
  encounterDate: string;
  encounterType: string;
  specialty: ReportSpecialty;
  clinicianName: string;
  clinicianTitle: string;
  clinicianHospital: string;
  validationStatus: ReportValidationStatus;
  reportStatus: ReportDocumentStatus;
  soapNote: ReportSOAP;
  codes: ReportCode[];
  timeline: ReportTimelineEvent[];
  fhirBundle?: Record<string, unknown>;
}

export interface ReportFiltersState {
  search: string;
  dateRange: 'ALL' | 'LAST_7_DAYS' | 'LAST_30_DAYS' | 'LAST_90_DAYS';
  specialty: 'ALL' | ReportSpecialty;
  status: 'ALL' | ReportValidationStatus;
  patientId: 'ALL' | string;
}

export type ExportFormat = 'pdf' | 'docx' | 'fhir';
export type ExportStep = 'idle' | 'preparing' | 'generating' | 'ready' | 'failed';
