import React, { useState } from 'react';
import {
  Tag,
  Clock,
  Search,
  Filter,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  ChevronRight,
  Sparkles,
  Calendar,
  Layers,
  ArrowRight,
  Copy,
  Check,
  Stethoscope,
  Pill,
  Activity,
  FileText,
  User,
  ShieldCheck,
  Building,
} from 'lucide-react';
import { useRouter } from '../../context/RouterContext';
import { useClinicalState } from '../../context/ClinicalStateContext';
import { Button } from '../../components/ui/Button';
import { cn } from '../../utils/cn';

// Types for Coding Systems
export type CodingSystemType = 'ICD-10-CM' | 'SNOMED CT' | 'CPT' | 'LOINC';
export type CodeStatusType = 'Suggested' | 'Clinician Approved' | 'Pending Review' | 'Billed';

export interface ClinicalCodeItem {
  id: string;
  system: CodingSystemType;
  code: string;
  description: string;
  evidence: string;
  status: CodeStatusType;
  confidence: number;
}

// Types for Timeline Events
export type TimelineEventType =
  | 'Symptom onset'
  | 'Medication mention'
  | 'Investigation'
  | 'Clinical observation'
  | 'Consultation'
  | 'Assessment'
  | 'Plan';

export interface TimelineEventItem {
  id: string;
  dateTime: string;
  eventType: TimelineEventType;
  description: string;
  speakerSource: string; // Speaker/source
  details?: string;
  badgeColor?: string;
}

export const CodingTimelinePlaceholderView: React.FC = () => {
  const { navigate } = useRouter();
  const { currentPatient, currentEncounter } = useClinicalState();

  // Tab State: CLINICAL CODING & CLINICAL TIMELINE
  const [activeTab, setActiveTab] = useState<'CLINICAL CODING' | 'CLINICAL TIMELINE'>('CLINICAL CODING');

  // Coding Search & System Filter
  const [codingSearch, setCodingSearch] = useState('');
  const [systemFilter, setSystemFilter] = useState<'ALL' | CodingSystemType>('ALL');

  // Timeline Event Filter
  const [timelineSearch, setTimelineSearch] = useState('');
  const [eventTypeFilter, setEventTypeFilter] = useState<'ALL' | TimelineEventType>('ALL');

  // Coding Data (ICD-10-CM, SNOMED CT, CPT, LOINC)
  const clinicalCodes: ClinicalCodeItem[] = [
    // ICD-10-CM
    {
      id: 'code-1',
      system: 'ICD-10-CM',
      code: 'G43.909',
      description: 'Migraine, unspecified, not intractable, without status migrainosus',
      evidence: 'Patient reports 3-day history of morning frontotemporal throbbing headache with photophobia and nausea.',
      status: 'Clinician Approved',
      confidence: 0.98,
    },
    {
      id: 'code-2',
      system: 'ICD-10-CM',
      code: 'R11.0',
      description: 'Nausea without vomiting',
      evidence: 'Patient explicitly confirmed morning nausea while denying emesis ("no vomiting").',
      status: 'Clinician Approved',
      confidence: 0.97,
    },
    {
      id: 'code-3',
      system: 'ICD-10-CM',
      code: 'H53.149',
      description: 'Visual discomfort / Photophobia, unspecified eye',
      evidence: 'Clinician noted patient discomfort in response to examination room overhead light and screen glare.',
      status: 'Suggested',
      confidence: 0.93,
    },

    // SNOMED CT
    {
      id: 'code-4',
      system: 'SNOMED CT',
      code: '37796009',
      description: 'Migraine (disorder)',
      evidence: 'Clinical presentation and symptom clustering identified by M7 NER entity recognition.',
      status: 'Clinician Approved',
      confidence: 0.99,
    },
    {
      id: 'code-5',
      system: 'SNOMED CT',
      code: '25064002',
      description: 'Headache (finding)',
      evidence: 'Subjective report of frontotemporal head pain spanning 72-hour period.',
      status: 'Clinician Approved',
      confidence: 0.99,
    },
    {
      id: 'code-6',
      system: 'SNOMED CT',
      code: '387532002',
      description: 'Sumatriptan (substance)',
      evidence: 'Prescription oral abortive therapy ordered in treatment plan (50mg PO).',
      status: 'Clinician Approved',
      confidence: 0.96,
    },
    {
      id: 'code-7',
      system: 'SNOMED CT',
      code: '91936005',
      description: 'Allergy to sulfonamide (finding)',
      evidence: 'Recorded in pre-encounter known allergies; cross-checked against invariant safety rules.',
      status: 'Clinician Approved',
      confidence: 1.0,
    },

    // CPT
    {
      id: 'code-8',
      system: 'CPT',
      code: '99213',
      description: 'Office or other outpatient visit, established patient, low-to-moderate MDM (20-29 min)',
      evidence: 'Established neurology follow-up encounter, duration 8m 12s, 1 acute exacerbation of chronic condition.',
      status: 'Clinician Approved',
      confidence: 0.95,
    },
    {
      id: 'code-9',
      system: 'CPT',
      code: '99442',
      description: 'Telephone / ambient clinical care management review, 11-20 minutes',
      evidence: 'Real-time ambient consultation documentation and acoustic audio processing.',
      status: 'Suggested',
      confidence: 0.91,
    },

    // LOINC
    {
      id: 'code-10',
      system: 'LOINC',
      code: '8480-6',
      description: 'Systolic blood pressure (sitting)',
      evidence: 'Vital sign telemetry ingested: 122 mmHg recorded in clinic triage.',
      status: 'Clinician Approved',
      confidence: 0.99,
    },
    {
      id: 'code-11',
      system: 'LOINC',
      code: '8462-4',
      description: 'Diastolic blood pressure (sitting)',
      evidence: 'Vital sign telemetry ingested: 78 mmHg recorded in clinic triage.',
      status: 'Clinician Approved',
      confidence: 0.99,
    },
    {
      id: 'code-12',
      system: 'LOINC',
      code: '8867-4',
      description: 'Heart rate / Pulse rate',
      evidence: 'Resting pulse 72 bpm regular rate and rhythm.',
      status: 'Clinician Approved',
      confidence: 0.99,
    },
    {
      id: 'code-13',
      system: 'LOINC',
      code: '24323-8',
      description: 'Comprehensive metabolic panel (CMP)',
      evidence: 'Baseline serum electrolytes reviewed within normal reference limits.',
      status: 'Suggested',
      confidence: 0.94,
    },
  ];

  // Timeline Events Data
  const timelineEvents: TimelineEventItem[] = [
    {
      id: 'evt-1',
      dateTime: 'Sep 08, 2025 · 07:15 AM',
      eventType: 'Symptom onset',
      description: 'Patient awakens with bilateral throbbing frontotemporal headache.',
      speakerSource: 'Patient report (Rahul Sharma)',
      details: 'Initial pain rated 6/10; self-treated with over-the-counter acetaminophen 650mg with minimal symptomatic relief.',
      badgeColor: 'bg-rose-50 text-rose-800 border-rose-200',
    },
    {
      id: 'evt-2',
      dateTime: 'Sep 09, 2025 · 02:30 PM',
      eventType: 'Medication mention',
      description: 'Trial of Naproxen 220mg OTC taken with food.',
      speakerSource: 'Patient report (Rahul Sharma)',
      details: 'Temporary dulling of pain for ~3 hours; headache recurred following morning.',
      badgeColor: 'bg-cyan-50 text-cyan-800 border-cyan-200',
    },
    {
      id: 'evt-3',
      dateTime: 'Sep 10, 2025 · 08:00 AM',
      eventType: 'Symptom onset',
      description: 'Onset of morning nausea accompanied by heightened photophobia.',
      speakerSource: 'Patient report (Rahul Sharma)',
      details: 'Patient noted severe glare sensitivity during screen work. Emesis negated ("no vomiting").',
      badgeColor: 'bg-rose-50 text-rose-800 border-rose-200',
    },
    {
      id: 'evt-4',
      dateTime: 'Sep 11, 2025 · 10:15 AM',
      eventType: 'Clinical observation',
      description: 'Clinic intake vitals documented: BP 122/78 mmHg, HR 72 bpm, SpO2 99%, Afebrile 98.4°F.',
      speakerSource: 'Clinical Staff (Triage Nursing)',
      details: 'Patient alert and oriented x4; mild distress due to ambient clinic light.',
      badgeColor: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    },
    {
      id: 'evt-5',
      dateTime: 'Sep 11, 2025 · 10:30 AM',
      eventType: 'Consultation',
      description: 'In-person encounter commenced with attending physician Attending Clinician.',
      speakerSource: 'Acoustic Stream (Deepgram Nova-3 Medical)',
      details: 'Live 16kHz WebSocket audio ingestion active; multi-speaker diarization separating physician from patient turns.',
      badgeColor: 'bg-blue-50 text-blue-800 border-blue-200',
    },
    {
      id: 'evt-6',
      dateTime: 'Sep 11, 2025 · 10:34 AM',
      eventType: 'Investigation',
      description: 'Funduscopic eye examination performed; optic disc margins sharp bilaterally.',
      speakerSource: 'Physician (Attending Clinician)',
      details: 'No papilledema observed; cranial nerves II-XII grossly intact. Meningismus signs absent.',
      badgeColor: 'bg-purple-50 text-purple-800 border-purple-200',
    },
    {
      id: 'evt-7',
      dateTime: 'Sep 11, 2025 · 10:36 AM',
      eventType: 'Assessment',
      description: 'Primary problem formulated: Episodic Migraine without Aura (G43.909).',
      speakerSource: 'Physician (Attending Clinician) & M9 Engine',
      details: 'Differential of tension-type headache considered; secondary intracranial etiology ruled out.',
      badgeColor: 'bg-indigo-50 text-indigo-800 border-indigo-200',
    },
    {
      id: 'evt-8',
      dateTime: 'Sep 11, 2025 · 10:38 AM',
      eventType: 'Plan',
      description: 'Therapeutic regimen prescribed: Sumatriptan 50mg PO PRN + Naproxen 500mg PO PRN.',
      speakerSource: 'Physician (Attending Clinician)',
      details: 'Structured lifestyle trigger modification provided; 4-week clinical follow-up scheduled.',
      badgeColor: 'bg-teal-50 text-teal-800 border-teal-200',
    },
  ];

  // Filtered Codes
  const filteredCodes = clinicalCodes.filter((c) => {
    const matchesSystem = systemFilter === 'ALL' || c.system === systemFilter;
    const matchesSearch =
      c.code.toLowerCase().includes(codingSearch.toLowerCase()) ||
      c.description.toLowerCase().includes(codingSearch.toLowerCase()) ||
      c.evidence.toLowerCase().includes(codingSearch.toLowerCase());
    return matchesSystem && matchesSearch;
  });

  // Filtered Timeline Events
  const filteredTimeline = timelineEvents.filter((e) => {
    const matchesType = eventTypeFilter === 'ALL' || e.eventType === eventTypeFilter;
    const matchesSearch =
      e.description.toLowerCase().includes(timelineSearch.toLowerCase()) ||
      e.speakerSource.toLowerCase().includes(timelineSearch.toLowerCase()) ||
      (e.details && e.details.toLowerCase().includes(timelineSearch.toLowerCase()));
    return matchesType && matchesSearch;
  });

  // Helper for System Badges
  const renderSystemBadge = (system: CodingSystemType) => {
    switch (system) {
      case 'ICD-10-CM':
        return (
          <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100/80 text-blue-800 border border-blue-200">
            ICD-10-CM
          </span>
        );
      case 'SNOMED CT':
        return (
          <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-100/80 text-indigo-800 border border-indigo-200">
            SNOMED CT
          </span>
        );
      case 'CPT':
        return (
          <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-teal-100/80 text-teal-800 border border-teal-200">
            CPT
          </span>
        );
      case 'LOINC':
        return (
          <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100/80 text-amber-800 border border-amber-200">
            LOINC
          </span>
        );
    }
  };

  // Helper for Code Status Badges
  const renderStatusBadge = (status: CodeStatusType) => {
    switch (status) {
      case 'Clinician Approved':
        return (
          <span className="inline-flex items-center gap-1 font-semibold text-[11px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            Approved
          </span>
        );
      case 'Suggested':
        return (
          <span className="inline-flex items-center gap-1 font-semibold text-[11px] px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
            <Sparkles className="w-3 h-3 text-blue-600" />
            Suggested
          </span>
        );
      case 'Pending Review':
      default:
        return (
          <span className="inline-flex items-center gap-1 font-semibold text-[11px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
            <Clock className="w-3 h-3 text-slate-400" />
            Pending
          </span>
        );
    }
  };

  // Helper for Event Type Pill Badges
  const renderEventTypeBadge = (type: TimelineEventType) => {
    const map: Record<TimelineEventType, { bg: string; text: string; border: string }> = {
      'Symptom onset': { bg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-200' },
      'Medication mention': { bg: 'bg-cyan-50', text: 'text-cyan-700', border: 'border-cyan-200' },
      'Investigation': { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200' },
      'Clinical observation': { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' },
      'Consultation': { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
      'Assessment': { bg: 'bg-indigo-50', text: 'text-indigo-700', border: 'border-indigo-200' },
      'Plan': { bg: 'bg-teal-50', text: 'text-teal-700', border: 'border-teal-200' },
    };

    const s = map[type];
    return (
      <span className={cn('text-[10px] font-bold font-mono px-2 py-0.5 rounded-full border', s.bg, s.text, s.border)}>
        {type}
      </span>
    );
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto selection:bg-teal-100 selection:text-teal-900 pb-20">
      {/* ─────────────────────────────────────────────────────────────
          1. HEADER SPECIFICATION
         ───────────────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-400 font-medium">
            <span>Encounter Documentation</span>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-slate-700 font-semibold">{currentPatient.fullName}</span>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-blue-600 font-bold">Coding & Timeline</span>
          </div>

          <h1 className="text-2xl font-bold text-slate-900 tracking-tight mt-1.5 flex items-center gap-2.5">
            <span>Clinical Coding & Longitudinal Timeline</span>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
              M11 & M12
            </span>
          </h1>

          <p className="text-xs text-slate-500 mt-0.5">
            Compact standardized taxonomies (ICD-10-CM, SNOMED CT, CPT, LOINC) and chronological encounter reconstruction.
          </p>
        </div>

        {/* Global Action Tools */}
        <div className="flex items-center gap-3">
          <Button
            size="md"
            variant="outline"
            onClick={() => navigate('/app/notes')}
            className="rounded-xl border-slate-200 text-slate-700 font-semibold hover:bg-slate-50"
          >
            Review SOAP Note
          </Button>

          <Button
            size="md"
            onClick={() => navigate('/app/validation')}
            leftIcon={<ShieldCheck className="w-4 h-4 text-emerald-200" />}
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl px-5 shadow-sm shadow-blue-500/20"
          >
            Proceed to Validation Gate
          </Button>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          2. TWO CLEAN TABS: CLINICAL CODING & CLINICAL TIMELINE
         ───────────────────────────────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-slate-100 p-2 shadow-2xs">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('CLINICAL CODING')}
            className={cn(
              'px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2',
              activeTab === 'CLINICAL CODING'
                ? 'bg-blue-600 text-white shadow-xs shadow-blue-500/20'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            )}
          >
            <Tag className="w-3.5 h-3.5" />
            <span>CLINICAL CODING</span>
            <span
              className={cn(
                'text-[10px] px-1.5 py-0.2 rounded-full font-mono font-bold ml-1',
                activeTab === 'CLINICAL CODING' ? 'bg-blue-700 text-white' : 'bg-slate-100 text-slate-600'
              )}
            >
              {clinicalCodes.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('CLINICAL TIMELINE')}
            className={cn(
              'px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2',
              activeTab === 'CLINICAL TIMELINE'
                ? 'bg-blue-600 text-white shadow-xs shadow-blue-500/20'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            )}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>CLINICAL TIMELINE</span>
            <span
              className={cn(
                'text-[10px] px-1.5 py-0.2 rounded-full font-mono font-bold ml-1',
                activeTab === 'CLINICAL TIMELINE' ? 'bg-blue-700 text-white' : 'bg-slate-100 text-slate-600'
              )}
            >
              {timelineEvents.length}
            </span>
          </button>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          TAB 1: CLINICAL CODING
          Display:
          - ICD-10-CM
          - SNOMED CT
          - CPT
          - LOINC
          Compact Professional Table
          Columns: Code · Description · Evidence · Status
         ───────────────────────────────────────────────────────────── */}
      {activeTab === 'CLINICAL CODING' && (
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-2xs space-y-5">
          {/* Header & Sub-summary */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-base font-bold text-slate-900 tracking-tight">
                Standardized Clinical Taxonomies & Billable Codes
              </h2>
              <p className="text-xs text-slate-400 font-medium mt-0.5">
                Deterministic cross-referencing across diagnostic, procedural, clinical concept, and laboratory nomenclatures
              </p>
            </div>

            {/* Quick stats ribbon */}
            <div className="flex items-center gap-2 text-xs">
              <span className="font-semibold text-slate-500">Systems:</span>
              <span className="font-mono text-[11px] font-bold text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-100">
                ICD-10 · SNOMED · CPT · LOINC
              </span>
            </div>
          </div>

          {/* Search & System Filter Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 text-xs">
            {/* Search Input */}
            <div className="sm:col-span-7 relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={codingSearch}
                onChange={(e) => setCodingSearch(e.target.value)}
                placeholder="Search by code, medical term, or transcript evidence..."
                className="w-full pl-8 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-600 text-slate-800"
              />
            </div>

            {/* System Filter Dropdown */}
            <div className="sm:col-span-5">
              <select
                value={systemFilter}
                onChange={(e) => setSystemFilter(e.target.value as any)}
                className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-600 text-slate-800 font-medium"
              >
                <option value="ALL">All Coding Taxonomies (4 Systems)</option>
                <option value="ICD-10-CM">ICD-10-CM (Diagnoses)</option>
                <option value="SNOMED CT">SNOMED CT (Clinical Concepts & Findings)</option>
                <option value="CPT">CPT (Procedures & Evaluation/Management)</option>
                <option value="LOINC">LOINC (Laboratory & Vitals Observations)</option>
              </select>
            </div>
          </div>

          {/* Compact Professional Coding Table */}
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 border-b border-slate-200 font-bold uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="py-3 px-4 w-40">Code</th>
                  <th className="py-3 px-4">Description</th>
                  <th className="py-3 px-4 max-w-md">Evidence</th>
                  <th className="py-3 px-4 text-right w-36">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredCodes.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                    {/* Column 1: Code + System */}
                    <td className="py-3.5 px-4">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-1.5">
                          {renderSystemBadge(item.system)}
                        </div>
                        <span className="font-mono font-bold text-slate-900 text-xs tracking-tight">
                          {item.code}
                        </span>
                      </div>
                    </td>

                    {/* Column 2: Description */}
                    <td className="py-3.5 px-4 font-semibold text-slate-800">
                      <div>{item.description}</div>
                      <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                        Confidence: {(item.confidence * 100).toFixed(0)}%
                      </div>
                    </td>

                    {/* Column 3: Evidence */}
                    <td className="py-3.5 px-4 text-slate-600 text-[11px] leading-relaxed">
                      <p className="line-clamp-2 italic">"{item.evidence}"</p>
                    </td>

                    {/* Column 4: Status */}
                    <td className="py-3.5 px-4 text-right">
                      {renderStatusBadge(item.status)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Footer Billing Attestation Note */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>Cross-reference valid under HIPAA ASC X12 Standards & US Core FHIR R4 Profiles</span>
            <span className="font-mono text-[11px] font-semibold text-blue-600">NPI: #1487293810</span>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          TAB 2: CLINICAL TIMELINE
          Vertical Clinical Event Timeline
          Show:
          - Date/time
          - Event type
          - Description
          - Speaker/source
          Examples:
          - Symptom onset
          - Medication mention
          - Investigation
          - Clinical observation
          - Consultation
          - Assessment
          - Plan
         ───────────────────────────────────────────────────────────── */}
      {activeTab === 'CLINICAL TIMELINE' && (
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-2xs space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-base font-bold text-slate-900 tracking-tight">
                Longitudinal Encounter & Chronological Event Timeline
              </h2>
              <p className="text-xs text-slate-400 font-medium mt-0.5">
                Reconstructed chronological sequence extracted via M4 Temporal Alignment & M12 Clinical History
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span className="font-semibold text-slate-500">Timeline Events:</span>
              <span className="font-mono text-[11px] font-bold text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-100">
                {filteredTimeline.length} Chronological Touchpoints
              </span>
            </div>
          </div>

          {/* Search & Event Type Filter Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 text-xs">
            {/* Search Input */}
            <div className="sm:col-span-7 relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={timelineSearch}
                onChange={(e) => setTimelineSearch(e.target.value)}
                placeholder="Filter timeline by description, speaker, or source..."
                className="w-full pl-8 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-600 text-slate-800"
              />
            </div>

            {/* Event Type Filter */}
            <div className="sm:col-span-5">
              <select
                value={eventTypeFilter}
                onChange={(e) => setEventTypeFilter(e.target.value as any)}
                className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-600 text-slate-800 font-medium"
              >
                <option value="ALL">All Event Types (7 Categories)</option>
                <option value="Symptom onset">Symptom onset</option>
                <option value="Medication mention">Medication mention</option>
                <option value="Investigation">Investigation</option>
                <option value="Clinical observation">Clinical observation</option>
                <option value="Consultation">Consultation</option>
                <option value="Assessment">Assessment</option>
                <option value="Plan">Plan</option>
              </select>
            </div>
          </div>

          {/* Elegant Vertical Clinical Timeline */}
          <div className="relative pl-6 sm:pl-8 border-l-2 border-blue-200/80 space-y-8 ml-2 sm:ml-4 text-xs py-2">
            {filteredTimeline.map((item) => (
              <div key={item.id} className="relative group">
                {/* Node indicator on vertical spine */}
                <div className="absolute -left-[31px] sm:-left-[39px] top-1 w-3.5 h-3.5 rounded-full bg-blue-600 border-2 border-white ring-4 ring-blue-50 group-hover:scale-125 transition-transform" />

                <div className="bg-slate-50/60 hover:bg-slate-50 rounded-xl border border-slate-100 hover:border-slate-200 p-4 transition-all">
                  {/* Top Bar: Date/Time + Event Type */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 mb-2">
                    <div className="flex items-center gap-2">
                      {renderEventTypeBadge(item.eventType)}
                      <span className="font-mono text-[11px] font-bold text-slate-700">
                        {item.dateTime}
                      </span>
                    </div>

                    {/* Speaker / Source Badge */}
                    <div className="flex items-center gap-1 text-[11px] text-slate-500 font-medium">
                      <span className="text-slate-400">Source:</span>
                      <span className="font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
                        {item.speakerSource}
                      </span>
                    </div>
                  </div>

                  {/* Description */}
                  <h4 className="text-sm font-bold text-slate-900 leading-snug">
                    {item.description}
                  </h4>

                  {/* Details */}
                  {item.details && (
                    <p className="text-slate-600 text-xs mt-1.5 leading-relaxed">
                      {item.details}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
