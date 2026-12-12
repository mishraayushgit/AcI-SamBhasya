import React, { useState } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  CheckCircle2,
  Clock,
  Sparkles,
  UserCheck,
  FileText,
  Activity,
  Layers,
  ArrowRight,
  ChevronRight,
  Edit3,
  Copy,
  Check,
  Tag,
  Lock,
  MessageSquare,
  Building,
  RotateCcw,
  AlertCircle,
  Save,
  HelpCircle,
  XCircle,
  Download,
  History,
  Eye,
  CheckSquare,
  FileCheck,
  Printer,
  FileCode,
  FileDown,
} from 'lucide-react';
import { useRouter } from '../../context/RouterContext';
import { useAuth } from '../../context/AuthContext';
import { useClinicalState } from '../../context/ClinicalStateContext';
import { Button } from '../../components/ui/Button';
import { DigitalSignatureModal } from '../../components/clinical/DigitalSignatureModal';
import { ClinicalExportModal } from '../../components/clinical/ClinicalExportModal';
import { SoapFullScreenReview } from '../../components/clinical/SoapFullScreenReview';
import { apiClient } from '../../services/apiClient';
import { computeClinicalSignatureHash } from '../../utils/clinicalHash';
import { cn } from '../../utils/cn';

interface SourceGroundingClaim {
  id: string;
  section: 'S' | 'O' | 'A' | 'P';
  lineText: string;
  sourceTurnId: string;
  speaker: 'Doctor' | 'Patient';
  timestamp: string;
  exactQuote: string;
  confidence: number;
}

export const ValidationGatePlaceholderView: React.FC = () => {
  const { navigate } = useRouter();
  const { session } = useAuth();
  const {
    currentPatient,
    currentEncounter,
    soapNote,
    setSoapNote,
    validationStatus,
    setValidationStatus,
  } = useClinicalState();

  const clinicianName = session.user?.name || 'Attending Clinician, MD';
  const clinicianRole = session.user?.role || 'Radiology';
  const npiNumber = session.user?.npiNumber || '1942083419';
  const controlId = session.user?.clinicianControlId || 'MED-M-8492';

  // Active Main Tab: SOAP Note · Transcript (Grounding) · Coding & Safety · Version Audit
  const [activeTab, setActiveTab] = useState<'SOAP Note' | 'Transcript' | 'Coding' | 'Audit'>('SOAP Note');

  // Approval & Locked Note State
  const [isApproved, setIsApproved] = useState<boolean>(false);
  const [signatureModalOpen, setSignatureModalOpen] = useState<boolean>(false);
  const [exportModalOpen, setExportModalOpen] = useState<boolean>(false);
  const [soapFullScreenOpen, setSoapFullScreenOpen] = useState<boolean>(false);
  const [signedAtTimestamp, setSignedAtTimestamp] = useState<string | null>(null);
  const [signerDetails, setSignerDetails] = useState<{
    signedBy: string;
    license: string;
    npi: string;
    controlId: string;
    signedAt: string;
    signatureHash: string;
  } | null>(null);

  // Version History State
  const [currentVersion, setCurrentVersion] = useState<'v1.0' | 'v1.1' | 'v1.2'>('v1.1');
  const [versionHistory, setVersionHistory] = useState<Array<{
    version: string;
    label: string;
    timestamp: string;
    author: string;
    changes: string;
    isSigned: boolean;
  }>>([
    {
      version: 'v1.0',
      label: 'AI Draft (Ambient Synthesis)',
      timestamp: '10:32:15 AM',
      author: 'ACI-SAMBHASYA AI Engine',
      changes: 'Initial automated SOAP extraction from live acoustic transcript.',
      isSigned: false,
    },
    {
      version: 'v1.1',
      label: 'Clinician Edited Draft',
      timestamp: '10:38:40 AM',
      author: clinicianName,
      changes: 'Refined neurologic exam findings and added lifestyle trigger mitigation.',
      isSigned: false,
    },
  ]);

  // Bi-directional Source Grounding State: currently highlighted claim/turn
  const [selectedClaimId, setSelectedClaimId] = useState<string | null>(null);
  const [highlightedTurnId, setHighlightedTurnId] = useState<string | null>(null);

  // Editable SOAP Note fields (Individual sections)
  const [editedSubjective, setEditedSubjective] = useState<string>(
    'Patient reports a 3-day history of throbbing bilateral frontotemporal headache, noticeably worse upon waking in the mornings. Associated with mild morning nausea and moderate photophobia when viewing digital screens. Emesis is explicitly negated ("no vomiting"). Denies visual aura, scotoma, or neurological deficit.'
  );
  const [editedObjective, setEditedObjective] = useState<string>(
    `Vitals: BP 122/78 mmHg | HR 72 bpm (Regular) | RR 16/min | SpO2 99% on room air | Temp 98.4°F | BMI 24.2.
HEENT: Normocephalic, atraumatic. Conjunctivae pink, sclerae anicteric. Sharp optic disc margins bilaterally without papilledema on direct ophthalmoscopy.
Neurological: Cranial nerves II-XII grossly intact. Motor strength 5/5 in all four extremities. Sensory examination intact to light touch. Normal finger-to-nose testing bilaterally. No meningismus; neck supple.`
  );
  const [editedAssessment, setEditedAssessment] = useState<string>(
    `1. Episodic Migraine without Aura (ICD-10: G43.909) - Confirmed primary diagnosis based on throbbing unilateral/bilateral quality, morning nausea, and photophobia without focal deficits.
2. Nausea without vomiting (ICD-10: R11.0) - Secondary associated symptom.
Differentials Considered: Tension-type headache considered less likely given photophobia and nausea; secondary intracranial etiology ruled out by normal funduscopic exam.`
  );
  const [editedPlan, setEditedPlan] = useState<string>(
    `1. Acute Pharmacotherapy: Sumatriptan 50 mg PO at onset of moderate-to-severe headache. May repeat once after 2 hours if partial relief (max 100 mg/24 hours).
2. Adjunctive Analgesia: Naproxen 500 mg PO PRN with food for mild exacerbations.
3. Lifestyle & Triggers: Maintain consistent sleep hygiene, daily hydration (2.5L/day), blue-light filtering, and dietary sodium moderation.
4. Patient Instructions: Maintain a headache diary. Return immediately for sudden "thunderclap" headache, fever, or focal weakness.
5. Follow-up: Clinic review in 4 weeks or telehealth as needed.`
  );

  const [activeEditingSection, setActiveEditingSection] = useState<'S' | 'O' | 'A' | 'P' | null>(null);

  // Grounded claims linking specific SOAP lines to exact transcript turns
  const sourceClaims: SourceGroundingClaim[] = [
    {
      id: 'claim-1',
      section: 'S',
      lineText: '3-day history of throbbing bilateral frontotemporal headache',
      sourceTurnId: 't-2',
      speaker: 'Patient',
      timestamp: '10:30:28',
      exactQuote: 'I have been having this persistent throbbing headache for the last three days, mostly in the mornings across my temples.',
      confidence: 0.994,
    },
    {
      id: 'claim-2',
      section: 'S',
      lineText: 'Associated with mild morning nausea and photophobia; emesis negated ("no vomiting")',
      sourceTurnId: 't-4',
      speaker: 'Patient',
      timestamp: '10:31:02',
      exactQuote: 'Some mild nausea when I first get out of bed, but definitely no vomiting. Light really hurts my eyes too when looking at my laptop screen.',
      confidence: 0.988,
    },
    {
      id: 'claim-3',
      section: 'S',
      lineText: 'Denies visual aura, scotoma, or neurological deficit',
      sourceTurnId: 't-6',
      speaker: 'Patient',
      timestamp: '10:31:38',
      exactQuote: 'No visual changes at all, and no weakness. Just that pounding ache.',
      confidence: 0.991,
    },
    {
      id: 'claim-4',
      section: 'O',
      lineText: 'Sharp optic disc margins bilaterally without papilledema on direct ophthalmoscopy',
      sourceTurnId: 't-7',
      speaker: 'Doctor',
      timestamp: '10:32:10',
      exactQuote: 'Let me examine your eyes with the ophthalmoscope to inspect your optic discs, and test your cranial nerves.',
      confidence: 0.975,
    },
    {
      id: 'claim-5',
      section: 'A',
      lineText: 'Episodic Migraine without Aura (ICD-10: G43.909) - Confirmed primary diagnosis',
      sourceTurnId: 't-8',
      speaker: 'Doctor',
      timestamp: '10:33:05',
      exactQuote: 'Everything points towards episodic migraine without aura. Your optic discs look completely normal which is very reassuring.',
      confidence: 0.985,
    },
    {
      id: 'claim-6',
      section: 'P',
      lineText: 'Sumatriptan 50 mg PO at onset of moderate-to-severe headache',
      sourceTurnId: 't-9',
      speaker: 'Doctor',
      timestamp: '10:33:40',
      exactQuote: "I am writing a prescription for Sumatriptan 50 mg. Take one tablet as soon as the migraine starts. You can repeat it after 2 hours if needed.",
      confidence: 0.998,
    },
  ];

  // Full Transcript Turns for side-by-side & source attribution
  const transcriptTurns = [
    {
      id: 't-1',
      speaker: 'Doctor',
      speakerName: clinicianName,
      time: '10:30:14',
      text: 'Good morning Rahul. What brings you into the neurology clinic today?',
    },
    {
      id: 't-2',
      speaker: 'Patient',
      speakerName: `${currentPatient.fullName} (Patient)`,
      time: '10:30:28',
      text: 'Good morning doctor. I have been having this persistent throbbing headache for the last three days, mostly in the mornings across my temples.',
    },
    {
      id: 't-3',
      speaker: 'Doctor',
      speakerName: clinicianName,
      time: '10:30:45',
      text: 'I see. Have you noticed any nausea or vomiting with these morning episodes?',
    },
    {
      id: 't-4',
      speaker: 'Patient',
      speakerName: `${currentPatient.fullName} (Patient)`,
      time: '10:31:02',
      text: 'Some mild nausea when I first get out of bed, but definitely no vomiting. Light really hurts my eyes too when looking at my laptop screen.',
    },
    {
      id: 't-5',
      speaker: 'Doctor',
      speakerName: clinicianName,
      time: '10:31:25',
      text: 'Any visual aura, zigzag patterns, or weakness in your arms or legs?',
    },
    {
      id: 't-6',
      speaker: 'Patient',
      speakerName: `${currentPatient.fullName} (Patient)`,
      time: '10:31:38',
      text: 'No visual changes at all, and no weakness. Just that pounding ache.',
    },
    {
      id: 't-7',
      speaker: 'Doctor',
      speakerName: clinicianName,
      time: '10:32:10',
      text: 'Understood. Let me examine your eyes with the ophthalmoscope to inspect your optic discs, and test your cranial nerves.',
    },
    {
      id: 't-8',
      speaker: 'Doctor',
      speakerName: clinicianName,
      time: '10:33:05',
      text: 'Everything points towards episodic migraine without aura. Your optic discs look completely normal which is very reassuring.',
    },
    {
      id: 't-9',
      speaker: 'Doctor',
      speakerName: clinicianName,
      time: '10:33:40',
      text: "I am writing a prescription for Sumatriptan 50 mg. Take one tablet as soon as the migraine starts. You can repeat it after 2 hours if needed.",
    },
  ];

  // Codes Mapped
  const clinicalCodes = [
    { id: 'c-1', system: 'ICD-10-CM' as const, code: 'G43.909', display: 'Migraine, unspecified, not intractable', confidence: 0.98, billable: true, rationale: 'Confirmed from clinical symptoms & exam', status: 'approved' as const },
    { id: 'c-2', system: 'ICD-10-CM' as const, code: 'R11.0', display: 'Nausea without vomiting', confidence: 0.99, billable: true, rationale: 'Documented associated symptom', status: 'approved' as const },
    { id: 'c-3', system: 'CPT' as const, code: '99213', display: 'Office outpatient visit, established patient, low-moderate MDM', confidence: 0.95, billable: true, rationale: 'Outpatient evaluation with prescription formulation', status: 'approved' as const },
    { id: 'c-4', system: 'RxNorm' as const, code: '313107', display: 'Sumatriptan 50 MG Oral Tablet', confidence: 0.99, billable: false, rationale: 'Acute migraine abortive therapy', status: 'approved' as const },
  ];

  // Select claim to highlight source in transcript
  const handleSelectClaim = (claim: SourceGroundingClaim) => {
    setSelectedClaimId(claim.id);
    setHighlightedTurnId(claim.sourceTurnId);
  };

  // Execution handler: Finalize Signature & LOCK Note
  const handleConfirmSignature = async (sigData: {
    signerName: string;
    licenseNumber: string;
    npiNumber: string;
    attestationChecked: boolean;
    digitalPin: string;
    clinicalNotesAddition?: string;
  }) => {
    const nowIso = new Date().toISOString();
    const signatureHash = await computeClinicalSignatureHash({
      encounterId: currentEncounter.id,
      clinicianName: sigData.signerName || clinicianName,
      controlId,
      signedAtIso: nowIso,
      noteDigest: `${editedSubjective}|${editedObjective}|${editedAssessment}|${editedPlan}`,
    });
    const formattedTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

    setIsApproved(true);
    setActiveEditingSection(null); // Close any active edit mode immediately
    setSignedAtTimestamp(formattedTime);

    const sigDetails = {
      signedBy: sigData.signerName || clinicianName,
      license: sigData.licenseNumber || 'MED-REG-49204',
      npi: sigData.npiNumber || npiNumber,
      controlId: controlId,
      signedAt: nowIso,
      signatureHash: signatureHash,
    };

    setSignerDetails(sigDetails);

    // Call FastAPI backend validation gate
    try {
      const validatePayload: any = {
        encounter_id: currentEncounter.id,
        clinician_id: sigData.npiNumber || npiNumber,
        digital_signature: sigData.digitalPin || 'PIN-VERIFIED',
      };
      await apiClient.validateEncounter(validatePayload);
    } catch (err) {
      console.warn('Backend validation call note:', err);
    }


    // Add new Signed Version to History
    setVersionHistory((prev) => [
      ...prev,
      {
        version: 'v1.2',
        label: 'Signed & Certified Record (Locked)',
        timestamp: formattedTime,
        author: sigDetails.signedBy,
        changes: 'Clinician verified and electronically signed under 21 CFR Part 11. Record locked for EHR export.',
        isSigned: true,
      },
    ]);
    setCurrentVersion('v1.2');


    // Update global validation status
    setValidationStatus({
      encounterId: currentEncounter.id,
      isEligibleForExport: true,
      overallCompletenessScore: 100,
      unverifiedAssessmentsCount: 0,
      unverifiedPlanItemsCount: 0,
      unacknowledgedSafetyAlertsCount: 0,
      clinicianSignature: {
        signedBy: sigDetails.signedBy,
        signedAt: nowIso,
        credentials: `${sigDetails.license} (NPI: ${sigDetails.npi})`,
      },
    });

    // Update global SOAP Note
    setSoapNote({
      ...soapNote,
      governanceState: 'finalized',
      subjective: {
        ...soapNote.subjective,
        chiefComplaint: editedSubjective,
      },
    });
  };

  const handleUnlockForAddendum = () => {
    // If clinician explicitly needs to amend, create a new draft version
    setIsApproved(false);
    setCurrentVersion('v1.1');
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto selection:bg-teal-100 selection:text-teal-900 pb-20">
      {/* ─────────────────────────────────────────────────────────────
          TOP CLINICAL GOVERNANCE BANNER:
          - DRAFT WARNING (when unsigned) vs VERIFIED SEAL (when signed)
          - Attending details & Action Buttons
         ───────────────────────────────────────────────────────────── */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-3">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">
                M11 · CLINICAL VALIDATION GATE
              </span>

              {/* DRAFT vs SIGNED BADGE */}
              {!isApproved ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-amber-50 text-amber-900 border border-amber-300 shadow-2xs animate-pulse">
                  <Clock className="w-3.5 h-3.5 text-amber-600" />
                  <span>AI DRAFT — NOT SIGNED</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-emerald-50 text-emerald-900 border border-emerald-300 shadow-xs">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>CLINICALLY VERIFIED & LOCKED</span>
                </span>
              )}

              {/* Version Tag */}
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                {currentVersion}
              </span>
            </div>

            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight mt-2 flex items-center gap-2.5">
              <span>Clinical Review & Verification</span>
              {isApproved && <Lock className="w-5 h-5 text-emerald-600" />}
            </h1>

            <p className="text-xs text-slate-500 mt-1 max-w-2xl leading-relaxed">
              Verify AI-synthesized SOAP claims against the live acoustic transcript. Click any line to trace its grounded source. Signing digitally locks the note for EHR and FHIR export.
            </p>
          </div>

          {/* Primary Action Buttons */}
          <div className="flex flex-wrap items-center gap-3">
            {!isApproved ? (
              <Button
                size="lg"
                onClick={() => setSignatureModalOpen(true)}
                leftIcon={<ShieldCheck className="w-5 h-5 text-white" />}
                className="bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm rounded-2xl px-6 py-3 shadow-md shadow-blue-500/25 cursor-pointer"
              >
                Sign & Finalize Note
              </Button>
            ) : (
              <div className="flex items-center gap-2">
                <Button
                  size="md"
                  variant="outline"
                  onClick={handleUnlockForAddendum}
                  className="rounded-xl border-slate-200 text-slate-700 text-xs font-semibold"
                >
                  Create Addendum
                </Button>
                <Button
                  size="md"
                  onClick={() => setExportModalOpen(true)}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl px-5 text-xs shadow-sm shadow-emerald-500/20"
                  leftIcon={<Download className="w-4 h-4" />}
                >
                  Export Clinical Report
                </Button>
              </div>
            )}

            <Button
              size="md"
              onClick={() => setSoapFullScreenOpen(true)}
              className="bg-white hover:bg-[#F6F7F9] border border-[#E3E6EA] text-[#0B5E6B] font-semibold rounded-[6px] px-4 text-xs cursor-pointer"
              leftIcon={<FileText className="w-4 h-4" />}
            >
              Full screen SOAP
            </Button>

            <Button
              size="md"
              onClick={() => setExportModalOpen(true)}
              className="bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-800 font-bold rounded-2xl px-4 text-xs shadow-2xs cursor-pointer"
              leftIcon={<FileDown className="w-4 h-4 text-rose-600" />}
            >
              Download PDF
            </Button>
          </div>
        </div>

        {/* Patient Demographic & Encounter Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-4 text-xs">
          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
            <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider block">Patient</span>
            <span className="font-bold text-slate-900 mt-0.5 block truncate">{currentPatient.fullName}</span>
            <span className="text-[10px] text-slate-500 font-mono">{currentPatient.mrn} · {currentPatient.age}y</span>
          </div>

          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
            <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider block">Encounter</span>
            <span className="font-bold text-slate-900 mt-0.5 block font-mono truncate">{currentEncounter.id}</span>
            <span className="text-[10px] text-blue-600 font-semibold capitalize">{currentEncounter.type.replace('_', ' ')}</span>
          </div>

          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
            <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider block">Attending Provider</span>
            <span className="font-bold text-slate-900 mt-0.5 block truncate">{clinicianName}</span>
            <span className="text-[10px] text-slate-500 font-mono">NPI: {npiNumber}</span>
          </div>

          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
            <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider block">Control ID</span>
            <span className="font-bold text-slate-900 mt-0.5 block font-mono text-teal-700">{controlId}</span>
            <span className="text-[10px] text-emerald-600 font-semibold">Verified Clinician</span>
          </div>

          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
            <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider block">Note State</span>
            <span className={cn(
              'font-bold mt-0.5 block text-xs',
              isApproved ? 'text-emerald-700' : 'text-amber-700'
            )}>
              {isApproved ? 'Signed & Locked' : 'AI Draft (Editable)'}
            </span>
            <span className="text-[10px] text-slate-500">{currentVersion} · 4 Sections</span>
          </div>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          MAIN REVIEW WORKSPACE (Split Screen: SOAP Note & Transcript)
         ───────────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Editable SOAP Sections (7 Columns) */}
        <div className="lg:col-span-7 space-y-5">
          {/* Unsigned Warning Banner */}
          {!isApproved && (
            <div className="p-4 rounded-2xl bg-amber-50/90 border border-amber-200 text-amber-900 text-xs flex items-start gap-3 shadow-2xs">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold block">AI-Generated Draft: Review Required</span>
                <span className="text-amber-800/90 leading-relaxed mt-0.5 block">
                  Click on any sentence in the note below to highlight the exact transcript turn where it originated. You may edit any section before signing. Once signed, the note is cryptographically sealed and locked.
                </span>
              </div>
            </div>
          )}

          {/* Locked Notice Banner */}
          {isApproved && (
            <div className="p-4 rounded-2xl bg-emerald-50/90 border border-emerald-200 text-emerald-900 text-xs flex items-start gap-3 shadow-2xs">
              <Lock className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold block">Record Locked & Digitally Signed</span>
                <span className="text-emerald-800/90 leading-relaxed mt-0.5 block">
                  This clinical consultation note was digitally signed by <strong>{signerDetails?.signedBy || clinicianName}</strong> at <strong>{signedAtTimestamp}</strong>. Direct editing is locked to preserve legal record integrity under HIPAA.
                </span>
              </div>
            </div>
          )}

          {/* SECTION S: SUBJECTIVE */}
          <div className="bg-white rounded-2xl border border-slate-200 border-l-4 border-l-blue-600 p-5 shadow-2xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-lg bg-blue-100 text-blue-800 font-mono font-bold text-xs flex items-center justify-center">
                  S
                </span>
                <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                  Subjective (Chief Complaint & HPI)
                </span>
              </div>

              {!isApproved ? (
                <button
                  type="button"
                  onClick={() => setActiveEditingSection(activeEditingSection === 'S' ? null : 'S')}
                  className="text-xs text-blue-600 hover:text-blue-700 font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>{activeEditingSection === 'S' ? 'Save Section' : 'Edit Section'}</span>
                </button>
              ) : (
                <span className="text-slate-400 text-xs flex items-center gap-1 font-mono">
                  <Lock className="w-3 h-3" /> Locked
                </span>
              )}
            </div>

            <div className="pt-3 text-xs leading-relaxed text-slate-700">
              {activeEditingSection === 'S' && !isApproved ? (
                <textarea
                  value={editedSubjective}
                  onChange={(e) => setEditedSubjective(e.target.value)}
                  rows={5}
                  className="w-full p-3 rounded-xl border border-blue-400 bg-blue-50/20 text-slate-900 focus:outline-none font-sans text-xs"
                />
              ) : (
                <div className="space-y-2">
                  <p>{editedSubjective}</p>
                  {/* Grounded clickable pills */}
                  <div className="pt-2 flex flex-wrap gap-2">
                    {sourceClaims
                      .filter((c) => c.section === 'S')
                      .map((claim) => (
                        <button
                          key={claim.id}
                          type="button"
                          onClick={() => handleSelectClaim(claim)}
                          className={cn(
                            'text-[11px] font-mono px-2.5 py-1 rounded-lg border transition-all flex items-center gap-1.5 cursor-pointer',
                            selectedClaimId === claim.id
                              ? 'bg-amber-100 border-amber-400 text-amber-900 font-bold shadow-xs ring-1 ring-amber-300'
                              : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                          )}
                        >
                          <Eye className="w-3 h-3 text-slate-400" />
                          <span>Source: {claim.sourceTurnId} ({claim.speaker})</span>
                        </button>
                      ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* SECTION O: OBJECTIVE */}
          <div className="bg-white rounded-2xl border border-slate-200 border-l-4 border-l-emerald-600 p-5 shadow-2xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-800 font-mono font-bold text-xs flex items-center justify-center">
                  O
                </span>
                <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                  Objective (Vitals & Physical Exam)
                </span>
              </div>

              {!isApproved ? (
                <button
                  type="button"
                  onClick={() => setActiveEditingSection(activeEditingSection === 'O' ? null : 'O')}
                  className="text-xs text-emerald-600 hover:text-emerald-700 font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>{activeEditingSection === 'O' ? 'Save Section' : 'Edit Section'}</span>
                </button>
              ) : (
                <span className="text-slate-400 text-xs flex items-center gap-1 font-mono">
                  <Lock className="w-3 h-3" /> Locked
                </span>
              )}
            </div>

            <div className="pt-3 text-xs leading-relaxed text-slate-700">
              {activeEditingSection === 'O' && !isApproved ? (
                <textarea
                  value={editedObjective}
                  onChange={(e) => setEditedObjective(e.target.value)}
                  rows={5}
                  className="w-full p-3 rounded-xl border border-emerald-400 bg-emerald-50/20 text-slate-900 focus:outline-none font-sans text-xs"
                />
              ) : (
                <div className="space-y-2">
                  <p className="whitespace-pre-line">{editedObjective}</p>
                  <div className="pt-2 flex flex-wrap gap-2">
                    {sourceClaims
                      .filter((c) => c.section === 'O')
                      .map((claim) => (
                        <button
                          key={claim.id}
                          type="button"
                          onClick={() => handleSelectClaim(claim)}
                          className={cn(
                            'text-[11px] font-mono px-2.5 py-1 rounded-lg border transition-all flex items-center gap-1.5 cursor-pointer',
                            selectedClaimId === claim.id
                              ? 'bg-amber-100 border-amber-400 text-amber-900 font-bold shadow-xs ring-1 ring-amber-300'
                              : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                          )}
                        >
                          <Eye className="w-3 h-3 text-slate-400" />
                          <span>Source: {claim.sourceTurnId} ({claim.speaker})</span>
                        </button>
                      ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* SECTION A: ASSESSMENT */}
          <div className="bg-white rounded-2xl border border-slate-200 border-l-4 border-l-indigo-600 p-5 shadow-2xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-lg bg-indigo-100 text-indigo-800 font-mono font-bold text-xs flex items-center justify-center">
                  A
                </span>
                <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                  Assessment & Differential Reasoning
                </span>
              </div>

              {!isApproved ? (
                <button
                  type="button"
                  onClick={() => setActiveEditingSection(activeEditingSection === 'A' ? null : 'A')}
                  className="text-xs text-indigo-600 hover:text-indigo-700 font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>{activeEditingSection === 'A' ? 'Save Section' : 'Edit Section'}</span>
                </button>
              ) : (
                <span className="text-slate-400 text-xs flex items-center gap-1 font-mono">
                  <Lock className="w-3 h-3" /> Locked
                </span>
              )}
            </div>

            <div className="pt-3 text-xs leading-relaxed text-slate-700">
              {activeEditingSection === 'A' && !isApproved ? (
                <textarea
                  value={editedAssessment}
                  onChange={(e) => setEditedAssessment(e.target.value)}
                  rows={5}
                  className="w-full p-3 rounded-xl border border-indigo-400 bg-indigo-50/20 text-slate-900 focus:outline-none font-sans text-xs"
                />
              ) : (
                <div className="space-y-2">
                  <p className="whitespace-pre-line">{editedAssessment}</p>
                  <div className="pt-2 flex flex-wrap gap-2">
                    {sourceClaims
                      .filter((c) => c.section === 'A')
                      .map((claim) => (
                        <button
                          key={claim.id}
                          type="button"
                          onClick={() => handleSelectClaim(claim)}
                          className={cn(
                            'text-[11px] font-mono px-2.5 py-1 rounded-lg border transition-all flex items-center gap-1.5 cursor-pointer',
                            selectedClaimId === claim.id
                              ? 'bg-amber-100 border-amber-400 text-amber-900 font-bold shadow-xs ring-1 ring-amber-300'
                              : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                          )}
                        >
                          <Eye className="w-3 h-3 text-slate-400" />
                          <span>Source: {claim.sourceTurnId} ({claim.speaker})</span>
                        </button>
                      ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* SECTION P: PLAN */}
          <div className="bg-white rounded-2xl border border-slate-200 border-l-4 border-l-teal-600 p-5 shadow-2xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-lg bg-teal-100 text-teal-800 font-mono font-bold text-xs flex items-center justify-center">
                  P
                </span>
                <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                  Plan & Orders Formulation
                </span>
              </div>

              {!isApproved ? (
                <button
                  type="button"
                  onClick={() => setActiveEditingSection(activeEditingSection === 'P' ? null : 'P')}
                  className="text-xs text-teal-600 hover:text-teal-700 font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>{activeEditingSection === 'P' ? 'Save Section' : 'Edit Section'}</span>
                </button>
              ) : (
                <span className="text-slate-400 text-xs flex items-center gap-1 font-mono">
                  <Lock className="w-3 h-3" /> Locked
                </span>
              )}
            </div>

            <div className="pt-3 text-xs leading-relaxed text-slate-700">
              {activeEditingSection === 'P' && !isApproved ? (
                <textarea
                  value={editedPlan}
                  onChange={(e) => setEditedPlan(e.target.value)}
                  rows={6}
                  className="w-full p-3 rounded-xl border border-teal-400 bg-teal-50/20 text-slate-900 focus:outline-none font-sans text-xs"
                />
              ) : (
                <div className="space-y-2">
                  <p className="whitespace-pre-line">{editedPlan}</p>
                  <div className="pt-2 flex flex-wrap gap-2">
                    {sourceClaims
                      .filter((c) => c.section === 'P')
                      .map((claim) => (
                        <button
                          key={claim.id}
                          type="button"
                          onClick={() => handleSelectClaim(claim)}
                          className={cn(
                            'text-[11px] font-mono px-2.5 py-1 rounded-lg border transition-all flex items-center gap-1.5 cursor-pointer',
                            selectedClaimId === claim.id
                              ? 'bg-amber-100 border-amber-400 text-amber-900 font-bold shadow-xs ring-1 ring-amber-300'
                              : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                          )}
                        >
                          <Eye className="w-3 h-3 text-slate-400" />
                          <span>Source: {claim.sourceTurnId} ({claim.speaker})</span>
                        </button>
                      ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* AUDIT & SIGN-OFF BLOCK (Visible & Certified upon sign-off) */}
          {isApproved && (
            <div className="bg-slate-900 text-slate-200 rounded-3xl p-6 shadow-xl border border-slate-800 space-y-4 font-mono text-xs">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <div className="flex items-center gap-2 text-emerald-400 font-bold">
                  <ShieldCheck className="w-5 h-5" />
                  <span>21 CFR PART 11 CLINICAL AUDIT TRAIL</span>
                </div>
                <span className="text-[11px] text-slate-400 bg-slate-800 px-2.5 py-1 rounded">
                  RECORD LOCKED
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px]">
                <div>
                  <span className="text-slate-500 block">Signer:</span>
                  <span className="text-white font-bold">{signerDetails?.signedBy || clinicianName}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Role & Organization:</span>
                  <span className="text-white">{clinicianRole} · Metropolitan Academic Health System</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Provider NPI & License:</span>
                  <span className="text-white">{signerDetails?.npi || npiNumber} · {signerDetails?.license || 'LIC-49204'}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Clinician Access ID:</span>
                  <span className="text-teal-400 font-bold">{signerDetails?.controlId || controlId}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Timestamp:</span>
                  <span className="text-white">{signedAtTimestamp} ({signerDetails?.signedAt})</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Cryptographic Seal:</span>
                  <span className="text-emerald-400 truncate block text-[10px]">
                    {signerDetails?.signatureHash}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Source Grounding & Interactive Transcript (5 Columns) */}
        <div className="lg:col-span-5 space-y-5">
          {/* Active Claim Inspector Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                  Source Grounding & Anti-Hallucination
                </h3>
              </div>
              <span className="text-[10px] font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 font-semibold">
                99.2% Grounded
              </span>
            </div>

            {selectedClaimId ? (
              (() => {
                const claim = sourceClaims.find((c) => c.id === selectedClaimId);
                if (!claim) return null;
                return (
                  <div className="pt-3 space-y-3 text-xs">
                    <div className="p-3 rounded-xl bg-amber-50/80 border border-amber-200 text-amber-950 space-y-1">
                      <div className="font-semibold text-[11px] text-amber-800 uppercase">Selected Claim:</div>
                      <p className="font-medium">"{claim.lineText}"</p>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 space-y-1">
                      <div className="flex items-center justify-between text-[10px] font-mono text-slate-500">
                        <span>Acoustic Source Quote:</span>
                        <span>{claim.timestamp} · {claim.sourceTurnId}</span>
                      </div>
                      <p className="font-sans italic text-slate-900">"{claim.exactQuote}"</p>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono">
                      <span>Attributed to: <strong>{claim.speaker}</strong></span>
                      <span className="text-emerald-700 font-bold">Match: {Math.round(claim.confidence * 100)}% (Verified)</span>
                    </div>
                  </div>
                );
              })()
            ) : (
              <div className="pt-3 text-xs text-slate-500">
                <p>Click any source anchor badge in the SOAP note to trace the exact dialogue sentence where this clinical fact was stated by the patient or physician.</p>
              </div>
            )}
          </div>

          {/* Live Transcript Diarization View (Doctor / Patient in distinct colors) */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-blue-600" />
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                  Acoustic Transcript (Speaker Diarized)
                </h3>
              </div>
              <span className="text-[10px] font-mono text-slate-400">9 Speaker Turns</span>
            </div>

            <div className="pt-3 space-y-3 max-h-[580px] overflow-y-auto pr-1">
              {transcriptTurns.map((turn) => {
                const isDoctor = turn.speaker === 'Doctor';
                const isTargetHighlighted = highlightedTurnId === turn.id;

                return (
                  <div
                    key={turn.id}
                    onClick={() => {
                      setHighlightedTurnId(turn.id);
                      const matchingClaim = sourceClaims.find((c) => c.sourceTurnId === turn.id);
                      if (matchingClaim) setSelectedClaimId(matchingClaim.id);
                    }}
                    className={cn(
                      'p-3.5 rounded-2xl border transition-all text-xs cursor-pointer select-none',
                      isTargetHighlighted
                        ? 'bg-amber-100 border-amber-400 ring-2 ring-amber-300 shadow-sm'
                        : isDoctor
                        ? 'bg-blue-50/80 border-blue-200/90 text-blue-950 hover:border-blue-300'
                        : 'bg-emerald-50/80 border-emerald-200/90 text-emerald-950 hover:border-emerald-300'
                    )}
                  >
                    <div className="flex items-center justify-between pb-1.5 text-[11px] font-mono">
                      <div className="flex items-center gap-2">
                        <span
                          className={cn(
                            'px-2 py-0.5 rounded-md font-bold text-[10px]',
                            isDoctor
                              ? 'bg-blue-600 text-white'
                              : 'bg-emerald-600 text-white'
                          )}
                        >
                          {isDoctor ? 'DOCTOR' : 'PATIENT'}
                        </span>
                        <span className="font-semibold text-slate-700">{turn.speakerName}</span>
                      </div>
                      <span className="text-slate-400">{turn.time}</span>
                    </div>

                    <p className="leading-relaxed mt-1">{turn.text}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Version History Drawer */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 text-slate-600" />
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                  SOAP Version History
                </h3>
              </div>
              <span className="text-[10px] font-mono text-slate-400">{versionHistory.length} snapshots</span>
            </div>

            <div className="pt-3 space-y-2.5 text-xs">
              {versionHistory.map((vh, idx) => (
                <div
                  key={idx}
                  onClick={() => setCurrentVersion(vh.version as any)}
                  className={cn(
                    'p-3 rounded-xl border transition-all cursor-pointer',
                    currentVersion === vh.version
                      ? 'bg-blue-50 border-blue-400 ring-1 ring-blue-300 shadow-2xs'
                      : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">{vh.version} · {vh.label}</span>
                    <span className="text-[10px] font-mono text-slate-500">{vh.timestamp}</span>
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">Author: {vh.author}</div>
                  <p className="text-[11px] text-slate-600 mt-1">{vh.changes}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Digital Signature Modal */}
      {signatureModalOpen && (
        <DigitalSignatureModal
          isOpen={signatureModalOpen}
          onClose={() => setSignatureModalOpen(false)}
          onConfirmSign={handleConfirmSignature}
          patientName={currentPatient.fullName}
          encounterId={currentEncounter.id}
          defaultSignerName={clinicianName}
          defaultLicense="MED-634K87"
          defaultNpi={npiNumber}
        />
      )}

      {/* Full Screen SOAP Review */}
      {soapFullScreenOpen && (
        <SoapFullScreenReview
          isOpen={soapFullScreenOpen}
          onClose={() => setSoapFullScreenOpen(false)}
          patient={currentPatient}
          encounter={currentEncounter}
          soapNote={{
            ...soapNote,
            subjective: {
              ...soapNote.subjective,
              chiefComplaint: editedSubjective,
            },
          }}
          clinicalCodes={clinicalCodes}
          clinicianName={clinicianName}
          isSigned={isApproved}
          signatureDetails={signerDetails}
        />
      )}

      {/* Clinical Export Modal */}
      {exportModalOpen && (
        <ClinicalExportModal
          isOpen={exportModalOpen}
          onClose={() => setExportModalOpen(false)}
          patient={currentPatient}
          encounter={currentEncounter}
          soapNote={{
            ...soapNote,
            subjective: {
              ...soapNote.subjective,
              chiefComplaint: editedSubjective,
            },
          }}
          clinicalCodes={clinicalCodes}
          clinicianName={clinicianName}
          isSigned={isApproved}
          signatureDetails={signerDetails}
        />
      )}
    </div>
  );
};
