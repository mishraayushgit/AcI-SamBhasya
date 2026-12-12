import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  FileText,
  Clock,
  CheckCircle2,
  Sliders,
  X,
  Play,
  Pause,
  Check,
  ArrowRight,
  ShieldCheck,
  Mic,
  MicOff,
  ChevronDown,
  Download,
  Lock,
  Sparkles,
  Trash2,
  MessageSquare,
  Send,
} from 'lucide-react';
import { useRouter } from '../../context/RouterContext';
import { useAuth } from '../../context/AuthContext';
import { useClinicalState } from '../../context/ClinicalStateContext';
import { INITIAL_PATIENTS } from '../../data/clinicalPatientStore';
import { SoapFullScreenReview } from '../../components/clinical/SoapFullScreenReview';
import { PatientInstructionsModal } from '../../components/clinical/PatientInstructionsModal';
import { ClinicalCode, SoapNote } from '../../types/clinical';
import { computeClinicalSignatureHash } from '../../utils/clinicalHash';
import { cn } from '../../utils/cn';

type NoteTemplate = 'soap' | 'soap_merged' | 'progress';

interface TranscriptEntry {
  id: string;
  speaker: 'Doctor' | 'Patient';
  time: string;
  text: string;
  linkedSections: Array<'cc' | 'hpi' | 'obj' | 'ap'>;
}

interface DiagnosisChip {
  id: string;
  code: string;
  name: string;
  system: 'ICD-10-CM' | 'CPT';
  status: 'suggested' | 'accepted';
}

function toBullets(text: string): string {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => (line.startsWith('•') || line.startsWith('-') ? line : `• ${line}`))
    .join('\n');
}

function toParagraph(text: string): string {
  return text
    .split('\n')
    .map((line) => line.replace(/^[•\-*]\s*/, '').trim())
    .filter(Boolean)
    .join(' ');
}

export const NotesPlaceholderView: React.FC = () => {
  const { navigate } = useRouter();
  const { session } = useAuth();
  const {
    currentPatient,
    currentEncounter,
    soapNote,
    setSoapNote,
    clinicalCodes,
    speakerTurns,
  } = useClinicalState();

  const clinicianName = session.user?.name || 'Attending Clinician';
  const clinicianRole = session.user?.role || 'Attending Physician';
  const department = session.user?.department || 'Internal Medicine';
  const npiNumber = session.user?.npiNumber || '1942083419';
  const controlId = session.user?.clinicianControlId || 'MED-M-8492';

  const patient = useMemo(() => {
    if (currentPatient) return currentPatient;
    return INITIAL_PATIENTS[0];
  }, [currentPatient]);

  // Two Tabs: 'Note' | 'Transcript'
  const [activeTab, setActiveTab] = useState<'Note' | 'Transcript'>('Note');
  const [template, setTemplate] = useState<NoteTemplate>('soap_merged');

  // Save Status Indicator
  const [saveStatus, setSaveStatus] = useState<string>('Saved 2s ago');
  const saveTimeoutRef = useRef<number | null>(null);

  const triggerAutoSave = () => {
    setSaveStatus('Saving...');
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = window.setTimeout(() => {
      setSaveStatus('Saved just now');
    }, 500);
  };

  // SOAP Note Sections (single-column inline editable)
  const [chiefComplaint, setChiefComplaint] = useState(
    soapNote.subjective.chiefComplaint ||
      'Persistent morning throbbing headaches with photophobia and mild nausea for 3 days.'
  );

  const [hpiText, setHpiText] = useState(
    soapNote.subjective.historyOfPresentIllness && soapNote.subjective.historyOfPresentIllness.length > 0
      ? soapNote.subjective.historyOfPresentIllness.join('\n')
      : 'Patient presents with recurring frontotemporal throbbing headaches occurring upon waking.\nHeadache intensity is 6-7/10, exacerbated by bright screen exposure and movement.\nAssociated symptoms include photophobia and mild morning nausea. Denies emesis, visual aura, fever, or neck stiffness.\nOTC ibuprofen provides partial, temporary relief.'
  );

  const [objectiveText, setObjectiveText] = useState(
    `VITAL SIGNS:
• Blood Pressure: ${soapNote.objective.vitals.bloodPressure || '122/78 mmHg'}
• Heart Rate: ${soapNote.objective.vitals.heartRate || 72} bpm (Regular)
• SpO2: ${soapNote.objective.vitals.oxygenSaturation || 99}% on room air
• Body Weight: ${soapNote.objective.vitals.weightKg || 74.5} kg
• Temperature: ${soapNote.objective.vitals.temperature || 98.4}°F (Afebrile)

PHYSICAL EXAMINATION:
• General: Alert, oriented x4, in no acute distress.
• HEENT: Normocephalic, atraumatic. Pupils equal, round, and reactive to light. Sharp optic disc margins bilaterally without papilledema.
• Neurological: Cranial nerves II-XII grossly intact. Motor strength 5/5 in all extremities. Kernig and Brudzinski signs negative.`
  );

  const [assessmentText, setAssessmentText] = useState(
    soapNote.assessment && soapNote.assessment.length > 0
      ? soapNote.assessment
          .map(
            (a, i) =>
              `${i + 1}. ${a.diagnosis}${a.icd10Code ? ` (ICD-10: ${a.icd10Code})` : ''} — ${a.rationale}`
          )
          .join('\n')
      : `1. Episodic Migraine without Aura (ICD-10: G43.909) — Primary diagnosis based on frontotemporal throbbing headache with photophobia and nausea.
2. Differential: Tension-type headache (ICD-10: G44.209) — Less likely given photophobia.`
  );

  const [planText, setPlanText] = useState(
    soapNote.plan && soapNote.plan.length > 0
      ? soapNote.plan
          .map((p, i) => `${i + 1}. ${p.description}${p.instructions ? ` (${p.instructions})` : ''}`)
          .join('\n')
      : `1. Sumatriptan 50 mg PO at earliest onset of moderate headache (Max 200 mg/24h).
2. Naproxen 500 mg PO PRN with food for adjunctive pain relief.
3. Maintain regular sleep schedule, hydration, and blue-light screen reduction.
4. Follow-up clinic review in 4 weeks. Return immediately for sudden severe headache, fever, or weakness.`
  );

  // Sync if context soapNote changes (e.g. from a fresh recording)
  useEffect(() => {
    if (soapNote.subjective.chiefComplaint) {
      setChiefComplaint(soapNote.subjective.chiefComplaint);
    }
    if (soapNote.subjective.historyOfPresentIllness?.length) {
      setHpiText(soapNote.subjective.historyOfPresentIllness.join('\n'));
    }
  }, [soapNote.id]);

  // Suggested diagnoses chips under note
  const [diagnosisChips, setDiagnosisChips] = useState<DiagnosisChip[]>(() => {
    const icdFromContext = clinicalCodes
      .filter((c) => c.system === 'ICD-10-CM')
      .map((c) => ({
        id: c.id,
        code: c.code,
        name: c.display,
        system: 'ICD-10-CM' as const,
        status: c.status === 'approved' ? ('accepted' as const) : ('suggested' as const),
      }));

    if (icdFromContext.length > 0) return icdFromContext;

    return [
      { id: 'dx-1', code: 'G43.909', name: 'Migraine, unspecified, not intractable', system: 'ICD-10-CM', status: 'accepted' },
      { id: 'dx-2', code: 'R11.0', name: 'Nausea without vomiting', system: 'ICD-10-CM', status: 'suggested' },
      { id: 'dx-3', code: 'R51.9', name: 'Headache, unspecified', system: 'ICD-10-CM', status: 'suggested' },
    ];
  });

  // Per-section menu & inline instruction state
  const [openSectionMenu, setOpenSectionMenu] = useState<string | null>(null);
  const [instructionTarget, setInstructionTarget] = useState<string | null>(null);
  const [sectionInstructionText, setSectionInstructionText] = useState('');

  // Bottom AI Edit Box
  const [aiEditPrompt, setAiEditPrompt] = useState('');
  const [aiEditStatus, setAiEditStatus] = useState<string | null>(null);
  const [isAiListening, setIsAiListening] = useState(false);
  const aiRecognitionRef = useRef<any>(null);

  // Transcript source highlighting
  const [highlightedSection, setHighlightedSection] = useState<'cc' | 'hpi' | 'obj' | 'ap' | null>(null);
  const transcriptEntries: TranscriptEntry[] = useMemo(() => {
    if (speakerTurns && speakerTurns.length > 0) {
      return speakerTurns.map((t, idx) => ({
        id: t.id,
        speaker: t.role === 'patient' ? 'Patient' : 'Doctor',
        time: `00:${String(idx * 8 + 4).padStart(2, '0')}`,
        text: t.text,
        linkedSections: idx % 2 === 0 ? ['hpi'] : ['cc', 'hpi'],
      }));
    }
    return [
      {
        id: 'tr-1',
        speaker: 'Doctor',
        time: '00:04',
        text: `Good morning, ${patient.fullName.split(' ')[0]}. What brings you in today?`,
        linkedSections: ['cc'],
      },
      {
        id: 'tr-2',
        speaker: 'Patient',
        time: '00:10',
        text: 'I have had these persistent throbbing headaches for the last three days, mostly waking up in the morning.',
        linkedSections: ['cc', 'hpi'],
      },
      {
        id: 'tr-3',
        speaker: 'Doctor',
        time: '00:22',
        text: 'Are they on one side or both sides? Any nausea, vomiting, or light sensitivity?',
        linkedSections: ['hpi'],
      },
      {
        id: 'tr-4',
        speaker: 'Patient',
        time: '00:30',
        text: 'Both sides across my temples. Bright light makes it worse and I have mild morning nausea, but no vomiting.',
        linkedSections: ['hpi'],
      },
      {
        id: 'tr-5',
        speaker: 'Doctor',
        time: '00:46',
        text: "Let's check your blood pressure, examine your eyes, and review your neurological exam. We will start Sumatriptan 50 mg at onset and follow up in 4 weeks.",
        linkedSections: ['obj', 'ap'],
      },
    ];
  }, [speakerTurns, patient.fullName]);

  // Modals, Drawer, Signing & Export State
  const [isSigned, setIsSigned] = useState(false);
  const [signedTimestamp, setSignedTimestamp] = useState<string | null>(null);
  const [signatureHash, setSignatureHash] = useState<string>('');
  const [isAuditDrawerOpen, setIsAuditDrawerOpen] = useState(false);
  const [soapFullScreenOpen, setSoapFullScreenOpen] = useState(false);
  const [patientInstructionsOpen, setPatientInstructionsOpen] = useState(false);
  const [instructionsBanner, setInstructionsBanner] = useState<string | null>(null);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [exportToast, setExportToast] = useState<string | null>(null);

  // Audio Replay inside Drawer
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [audioPlaybackRate, setAudioPlaybackRate] = useState<1 | 1.2 | 1.5>(1);

  const exportMenuRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const closeOnClick = (e: MouseEvent) => {
      if (exportMenuRef.current && !exportMenuRef.current.contains(e.target as Node)) {
        setExportMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', closeOnClick);
    return () => document.removeEventListener('mousedown', closeOnClick);
  }, []);

  // Build live SoapNote object for SoapFullScreenReview & exports
  const liveSoapNote: SoapNote = useMemo(
    () => ({
      ...soapNote,
      id: soapNote.id || `soap-${Date.now()}`,
      encounterId: currentEncounter?.id || 'ENC-2026-00984',
      generatedAt: soapNote.generatedAt || new Date().toISOString(),
      governanceState: isSigned ? 'finalized' : 'review_required',
      subjective: {
        ...soapNote.subjective,
        chiefComplaint,
        historyOfPresentIllness: hpiText.split('\n').filter((l) => l.trim()),
      },
      objective: {
        ...soapNote.objective,
        physicalExam: objectiveText
          .split('\n')
          .filter((l) => l.trim())
          .map((line) => ({
            bodySystem: 'Exam',
            observation: line.replace(/^[•\-]\s*/, ''),
            isNormal: true,
          })),
      },
      assessment: assessmentText
        .split('\n')
        .filter((l) => l.trim())
        .map((line, idx) => ({
          id: `live-as-${idx}`,
          diagnosis: line.replace(/^\d+\.\s*/, ''),
          status: 'confirmed',
          icd10Code: diagnosisChips[idx]?.code,
          rationale: '',
          confidence: 0.96,
          clinicianVerified: isSigned,
        })),
      plan: planText
        .split('\n')
        .filter((l) => l.trim())
        .map((line, idx) => ({
          id: `live-pl-${idx}`,
          category: 'medication',
          description: line.replace(/^\d+\.\s*/, ''),
          status: isSigned ? 'approved' : 'draft',
          clinicianVerified: isSigned,
        })),
    }),
    [soapNote, currentEncounter, isSigned, chiefComplaint, hpiText, objectiveText, assessmentText, planText, diagnosisChips]
  );

  const liveClinicalCodes: ClinicalCode[] = useMemo(
    () =>
      diagnosisChips.map((chip) => ({
        id: chip.id,
        system: chip.system,
        code: chip.code,
        display: chip.name,
        confidence: 0.96,
        billable: true,
        rationale: 'Verified in note review',
        status: chip.status === 'accepted' ? 'approved' : 'suggested',
      })),
    [diagnosisChips]
  );

  const jumpToTranscriptSource = (sectionKey: 'cc' | 'hpi' | 'obj' | 'ap') => {
    setHighlightedSection(sectionKey);
    setActiveTab('Transcript');
  };

  const applySectionStyle = (section: 'hpi' | 'obj' | 'assessment' | 'plan', style: 'bullets' | 'paragraph') => {
    if (isSigned) return;
    const transform = style === 'bullets' ? toBullets : toParagraph;
    if (section === 'hpi') setHpiText((prev) => transform(prev));
    if (section === 'obj') setObjectiveText((prev) => transform(prev));
    if (section === 'assessment') setAssessmentText((prev) => transform(prev));
    if (section === 'plan') setPlanText((prev) => transform(prev));
    setOpenSectionMenu(null);
    triggerAutoSave();
  };

  const applySectionInstruction = (section: 'cc' | 'hpi' | 'obj' | 'assessment' | 'plan') => {
    const inst = sectionInstructionText.trim();
    if (!inst || isSigned) return;
    if (section === 'cc') setChiefComplaint((prev) => `${prev.trim()} (${inst})`);
    if (section === 'hpi') setHpiText((prev) => `${prev.trim()}\n• Note: ${inst}`);
    if (section === 'obj') setObjectiveText((prev) => `${prev.trim()}\n• Addendum: ${inst}`);
    if (section === 'assessment') setAssessmentText((prev) => `${prev.trim()}\n• ${inst}`);
    if (section === 'plan') setPlanText((prev) => `${prev.trim()}\n• ${inst}`);
    setSectionInstructionText('');
    setInstructionTarget(null);
    triggerAutoSave();
  };

  const handleApplyAiEdit = (e?: React.FormEvent) => {
    e?.preventDefault();
    const prompt = aiEditPrompt.trim();
    if (!prompt || isSigned) return;
    const lower = prompt.toLowerCase();

    if (lower.includes('short') || lower.includes('concise') || lower.includes('brief')) {
      setHpiText((prev) => {
        const lines = prev.split('\n').filter((l) => l.trim());
        return lines.slice(0, Math.max(2, Math.ceil(lines.length / 2))).join('\n');
      });
      setAiEditStatus('Shortened HPI section.');
    } else if (lower.includes('bullet')) {
      setHpiText((prev) => toBullets(prev));
      setAiEditStatus('Converted HPI to bullet points.');
    } else if (lower.includes('paragraph')) {
      setHpiText((prev) => toParagraph(prev));
      setAiEditStatus('Converted HPI to paragraph format.');
    } else {
      setPlanText((prev) => `${prev.trim()}\n• ${prompt}`);
      setAiEditStatus('Added note update to Plan.');
    }

    setAiEditPrompt('');
    triggerAutoSave();
    setTimeout(() => setAiEditStatus(null), 2500);
  };

  const handleToggleAiVoice = () => {
    if (isAiListening && aiRecognitionRef.current) {
      try {
        aiRecognitionRef.current.stop();
      } catch {}
      setIsAiListening(false);
      return;
    }

    const SpeechRec =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRec) {
      setAiEditStatus('Voice input unavailable in this browser; type your edit instruction.');
      setTimeout(() => setAiEditStatus(null), 2500);
      return;
    }

    try {
      const rec = new SpeechRec();
      rec.lang = 'en-IN';
      rec.interimResults = false;
      rec.onresult = (event: any) => {
        const spoken = event.results?.[0]?.[0]?.transcript || '';
        if (spoken.trim()) {
          setAiEditPrompt((prev) => (prev ? `${prev} ${spoken.trim()}` : spoken.trim()));
        }
      };
      rec.onerror = () => setIsAiListening(false);
      rec.onend = () => setIsAiListening(false);
      aiRecognitionRef.current = rec;
      setIsAiListening(true);
      rec.start();
    } catch {
      setIsAiListening(false);
    }
  };

  const handleSignNote = async () => {
    const nowIso = new Date().toISOString();
    const ts = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const digest = await computeClinicalSignatureHash({
      encounterId: currentEncounter?.id || 'ENC-2026-00984',
      clinicianName,
      controlId,
      signedAtIso: nowIso,
      noteDigest: `${chiefComplaint}|${hpiText}|${objectiveText}|${assessmentText}|${planText}`,
    });
    setSignatureHash(digest);
    setSignedTimestamp(ts);
    setIsSigned(true);
    setOpenSectionMenu(null);
    setInstructionTarget(null);
    setSoapNote(liveSoapNote);

    fetch(`/api/encounters/${currentEncounter?.id || 'ENC-2026'}/sign`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        signedBy: clinicianName,
        role: clinicianRole,
        department,
        signatureHash: digest,
        timestamp: nowIso,
        ehrTarget: 'FHIR R4',
      }),
    }).catch(() => {});
  };

  const handleExportAction = (format: 'pdf' | 'word' | 'fhir' | 'ehr') => {
    setExportMenuOpen(false);
    if (format === 'pdf') {
      setSoapFullScreenOpen(true);
      return;
    }

    if (format === 'word') {
      const content = `ACI-SAMBHASYA CLINICAL NOTE\nPatient: ${patient.fullName} (${patient.mrn})\nClinician: ${clinicianName}\n\nCHIEF COMPLAINT\n${chiefComplaint}\n\nHPI\n${hpiText}\n\nOBJECTIVE\n${objectiveText}\n\nASSESSMENT\n${assessmentText}\n\nPLAN\n${planText}`;
      const blob = new Blob(['\ufeff', content], { type: 'application/msword' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `Clinical_Note_${patient.mrn}.doc`;
      a.click();
      setExportToast('Word document downloaded.');
    } else if (format === 'fhir') {
      const bundle = {
        resourceType: 'Bundle',
        type: 'document',
        timestamp: new Date().toISOString(),
        entry: [
          {
            resource: {
              resourceType: 'Composition',
              status: 'final',
              subject: { display: `${patient.fullName} (${patient.mrn})` },
              author: [{ display: clinicianName }],
              title: chiefComplaint,
            },
          },
        ],
      };
      const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `FHIR_Bundle_${patient.mrn}.json`;
      a.click();
      setExportToast('FHIR R4 bundle downloaded.');
    } else {
      setExportToast('Sent to EHR via FHIR R4.');
    }

    setTimeout(() => setExportToast(null), 2500);
  };

  const handleDiscardDraft = () => {
    if (window.confirm('Are you sure you want to discard this draft note?')) {
      navigate('/app/dashboard');
    }
  };

  const renderSectionHeader = (
    title: string,
    sectionKey: 'cc' | 'hpi' | 'obj' | 'assessment' | 'plan',
    sourceKey: 'cc' | 'hpi' | 'obj' | 'ap',
    supportsStyle = true
  ) => (
    <div className="flex items-center justify-between gap-2">
      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#5B6673]">
        {title}
      </span>

      <div className="flex items-center gap-2 relative">
        <button
          type="button"
          onClick={() => jumpToTranscriptSource(sourceKey)}
          className="text-[11px] text-[#0B5E6B] hover:underline cursor-pointer"
          title="Jump to source lines in Transcript"
        >
          View source
        </button>

        {!isSigned && (
          <button
            type="button"
            onClick={() => setOpenSectionMenu(openSectionMenu === sectionKey ? null : sectionKey)}
            className="px-2 py-0.5 text-[11px] text-[#5B6673] hover:text-[#1B2430] border border-[#E3E6EA] rounded-[4px] bg-white cursor-pointer"
          >
            Format
          </button>
        )}

        {openSectionMenu === sectionKey && !isSigned && (
          <div className="absolute right-0 top-6 z-30 w-40 bg-white border border-[#E3E6EA] rounded-[4px] py-1 text-xs">
            {supportsStyle && sectionKey !== 'cc' && (
              <>
                <button
                  type="button"
                  onClick={() => applySectionStyle(sectionKey, 'bullets')}
                  className="w-full px-3 py-1.5 text-left text-[#1B2430] hover:bg-[#F6F7F9] cursor-pointer"
                >
                  Bullet points
                </button>
                <button
                  type="button"
                  onClick={() => applySectionStyle(sectionKey, 'paragraph')}
                  className="w-full px-3 py-1.5 text-left text-[#1B2430] hover:bg-[#F6F7F9] cursor-pointer"
                >
                  Paragraph
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => {
                setInstructionTarget(sectionKey);
                setOpenSectionMenu(null);
              }}
              className="w-full px-3 py-1.5 text-left text-[#0B5E6B] hover:bg-[#F6F7F9] cursor-pointer"
            >
              Add instruction
            </button>
          </div>
        )}
      </div>
    </div>
  );

  const renderInlineInstructionBox = (sectionKey: 'cc' | 'hpi' | 'obj' | 'assessment' | 'plan') =>
    instructionTarget === sectionKey && !isSigned ? (
      <div className="flex items-center gap-2 mt-1">
        <input
          type="text"
          value={sectionInstructionText}
          onChange={(e) => setSectionInstructionText(e.target.value)}
          placeholder="Add instruction for this section..."
          className="flex-1 px-2.5 py-1 text-xs border border-[#0B5E6B] rounded-[4px] bg-white text-[#1B2430] focus:outline-none"
        />
        <button
          type="button"
          onClick={() => applySectionInstruction(sectionKey)}
          className="px-2.5 py-1 text-xs bg-[#0B5E6B] text-white rounded-[4px] cursor-pointer"
        >
          Apply
        </button>
        <button
          type="button"
          onClick={() => {
            setInstructionTarget(null);
            setSectionInstructionText('');
          }}
          className="px-2 py-1 text-xs text-[#5B6673] hover:text-[#1B2430] cursor-pointer"
        >
          Cancel
        </button>
      </div>
    ) : null;

  return (
    <div className="h-[calc(100vh-56px)] bg-white text-[#1B2430] flex flex-col font-sans overflow-hidden">
      {/* 1. TOP BAR */}
      <div className="h-14 bg-white border-b border-[#E3E6EA] px-6 flex items-center justify-between gap-4 shrink-0">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-[#1B2430] truncate">
              {patient.fullName}
            </span>
            <span className="text-xs text-[#5B6673] font-mono">
              {patient.age}y / {patient.gender.toUpperCase()} · {patient.mrn}
            </span>
          </div>
          <div className="text-[11px] text-[#5B6673] truncate">
            Today · {department} consultation
          </div>
        </div>

        {/* Status & Save indicator */}
        <div className="flex items-center gap-2.5 shrink-0">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1B2430]">
            <span
              className={cn(
                'w-2 h-2 rounded-full',
                isSigned ? 'bg-[#027A48]' : 'bg-[#0B5E6B]'
              )}
            />
            {isSigned ? `Signed by ${clinicianName}, ${signedTimestamp}` : 'AI draft'}
          </span>
          <span className="text-xs text-[#5B6673] font-mono">· {saveStatus}</span>
        </div>

        {/* Right: Template Switcher, Full screen SOAP, Drawer */}
        <div className="flex items-center gap-2 shrink-0">
          <select
            aria-label="Note template"
            value={template}
            disabled={isSigned}
            onChange={(e) => setTemplate(e.target.value as NoteTemplate)}
            className="h-8 px-2.5 text-xs bg-white border border-[#E3E6EA] rounded-[4px] text-[#1B2430] focus:outline-none focus:border-[#0B5E6B] cursor-pointer disabled:opacity-60"
          >
            <option value="soap_merged">SOAP (A &amp; P merged)</option>
            <option value="soap">SOAP</option>
            <option value="progress">Progress note</option>
          </select>

          <button
            type="button"
            onClick={() => setSoapFullScreenOpen(true)}
            className="h-8 px-3 text-xs font-medium border border-[#E3E6EA] text-[#0B5E6B] hover:bg-[#F6F7F9] rounded-[4px] cursor-pointer inline-flex items-center gap-1.5"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Full screen SOAP</span>
          </button>

          <button
            type="button"
            onClick={() => setIsAuditDrawerOpen((prev) => !prev)}
            className={cn(
              'h-8 px-2.5 text-xs border rounded-[4px] transition-colors cursor-pointer flex items-center gap-1.5',
              isAuditDrawerOpen
                ? 'border-[#0B5E6B] text-[#0B5E6B] font-semibold'
                : 'border-[#E3E6EA] text-[#1B2430] hover:bg-[#F6F7F9]'
            )}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Add details</span>
          </button>
        </div>
      </div>

      {/* 2. TWO TABS ONLY: Note & Transcript */}
      <div className="h-10 bg-white border-b border-[#E3E6EA] px-6 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2 h-full">
          <button
            type="button"
            onClick={() => setActiveTab('Note')}
            className={cn(
              'h-full px-4 text-xs font-medium border-b-2 transition-colors cursor-pointer flex items-center gap-1.5',
              activeTab === 'Note'
                ? 'border-[#0B5E6B] text-[#0B5E6B] font-semibold'
                : 'border-transparent text-[#5B6673] hover:text-[#1B2430]'
            )}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Note</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('Transcript')}
            className={cn(
              'h-full px-4 text-xs font-medium border-b-2 transition-colors cursor-pointer flex items-center gap-1.5',
              activeTab === 'Transcript'
                ? 'border-[#0B5E6B] text-[#0B5E6B] font-semibold'
                : 'border-transparent text-[#5B6673] hover:text-[#1B2430]'
            )}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Transcript</span>
          </button>
        </div>

        {instructionsBanner && (
          <span className="inline-flex items-center gap-1.5 text-xs text-[#027A48] font-medium">
            <span className="w-2 h-2 rounded-full bg-[#027A48]" />
            {instructionsBanner}
          </span>
        )}
      </div>

      {/* 3. MAIN WORKSPACE */}
      <div className="flex-1 flex overflow-hidden bg-white">
        <div className="flex-1 overflow-y-auto p-6 bg-white">
          <div className="max-w-[760px] mx-auto space-y-5">
            {activeTab === 'Note' && (
              <>
                {isSigned && (
                  <div className="px-3.5 py-2 border border-[#E3E6EA] rounded-[4px] bg-white flex items-center justify-between text-xs text-[#1B2430]">
                    <span className="inline-flex items-center gap-2 font-medium">
                      <Lock className="w-3.5 h-3.5 text-[#027A48]" />
                      Signed by {clinicianName}, {signedTimestamp}. Note is locked.
                    </span>
                    <span className="text-[11px] font-mono text-[#5B6673]">FHIR R4 ready</span>
                  </div>
                )}

                <div className="bg-white border border-[#E3E6EA] rounded-[6px] p-6 space-y-5">
                  {template !== 'progress' && (
                    <div className="space-y-1.5">
                      {renderSectionHeader('Chief complaint', 'cc', 'cc', false)}
                      <textarea
                        rows={2}
                        readOnly={isSigned}
                        value={chiefComplaint}
                        onChange={(e) => {
                          setChiefComplaint(e.target.value);
                          triggerAutoSave();
                        }}
                        className="w-full p-2.5 text-[14px] text-[#1B2430] bg-white border border-[#E3E6EA] rounded-[4px] focus:outline-none focus:border-[#0B5E6B] leading-relaxed resize-y read-only:bg-[#FAFAFA]"
                      />
                      {renderInlineInstructionBox('cc')}
                    </div>
                  )}

                  <div className="space-y-1.5">
                    {renderSectionHeader(
                      template === 'progress' ? 'Interval history' : 'History of present illness',
                      'hpi',
                      'hpi'
                    )}
                    <textarea
                      rows={5}
                      readOnly={isSigned}
                      value={hpiText}
                      onChange={(e) => {
                        setHpiText(e.target.value);
                        triggerAutoSave();
                      }}
                      className="w-full p-2.5 text-[14px] text-[#1B2430] bg-white border border-[#E3E6EA] rounded-[4px] focus:outline-none focus:border-[#0B5E6B] leading-relaxed resize-y read-only:bg-[#FAFAFA]"
                    />
                    {renderInlineInstructionBox('hpi')}
                  </div>

                  <div className="space-y-1.5">
                    {renderSectionHeader('Objective', 'obj', 'obj')}
                    <textarea
                      rows={7}
                      readOnly={isSigned}
                      value={objectiveText}
                      onChange={(e) => {
                        setObjectiveText(e.target.value);
                        triggerAutoSave();
                      }}
                      className="w-full p-2.5 text-[14px] text-[#1B2430] bg-white border border-[#E3E6EA] rounded-[4px] focus:outline-none focus:border-[#0B5E6B] leading-relaxed resize-y read-only:bg-[#FAFAFA]"
                    />
                    {renderInlineInstructionBox('obj')}
                  </div>

                  {template === 'soap' ? (
                    <>
                      <div className="space-y-1.5">
                        {renderSectionHeader('Assessment', 'assessment', 'ap')}
                        <textarea
                          rows={4}
                          readOnly={isSigned}
                          value={assessmentText}
                          onChange={(e) => {
                            setAssessmentText(e.target.value);
                            triggerAutoSave();
                          }}
                          className="w-full p-2.5 text-[14px] text-[#1B2430] bg-white border border-[#E3E6EA] rounded-[4px] focus:outline-none focus:border-[#0B5E6B] leading-relaxed resize-y read-only:bg-[#FAFAFA]"
                        />
                        {renderInlineInstructionBox('assessment')}
                      </div>

                      <div className="space-y-1.5">
                        {renderSectionHeader('Plan', 'plan', 'ap')}
                        <textarea
                          rows={5}
                          readOnly={isSigned}
                          value={planText}
                          onChange={(e) => {
                            setPlanText(e.target.value);
                            triggerAutoSave();
                          }}
                          className="w-full p-2.5 text-[14px] text-[#1B2430] bg-white border border-[#E3E6EA] rounded-[4px] focus:outline-none focus:border-[#0B5E6B] leading-relaxed resize-y read-only:bg-[#FAFAFA]"
                        />
                        {renderInlineInstructionBox('plan')}
                      </div>
                    </>
                  ) : (
                    <div className="space-y-1.5">
                      {renderSectionHeader('Assessment and plan', 'plan', 'ap')}
                      <textarea
                        rows={8}
                        readOnly={isSigned}
                        value={`${assessmentText}\n\nPLAN:\n${planText}`}
                        onChange={(e) => {
                          const parts = e.target.value.split(/\n\s*PLAN:\s*\n/i);
                          setAssessmentText(parts[0] || '');
                          if (parts[1] !== undefined) setPlanText(parts[1]);
                          triggerAutoSave();
                        }}
                        className="w-full p-2.5 text-[14px] text-[#1B2430] bg-white border border-[#E3E6EA] rounded-[4px] focus:outline-none focus:border-[#0B5E6B] leading-relaxed resize-y read-only:bg-[#FAFAFA]"
                      />
                      {renderInlineInstructionBox('plan')}
                    </div>
                  )}
                </div>

                {/* Suggested diagnoses chips */}
                <div className="bg-white border border-[#E3E6EA] rounded-[6px] p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#1B2430]">
                      Suggested diagnoses
                    </span>
                    <span className="text-[11px] text-[#5B6673]">
                      ICD-10 codes
                    </span>
                  </div>

                  {diagnosisChips.length === 0 ? (
                    <p className="text-xs text-[#5B6673]">No diagnosis codes selected.</p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {diagnosisChips.map((chip) => (
                        <div
                          key={chip.id}
                          className={cn(
                            'inline-flex items-center gap-2 px-2.5 py-1.5 border rounded-[4px] text-xs bg-white',
                            chip.status === 'accepted'
                              ? 'border-[#0B5E6B] text-[#1B2430]'
                              : 'border-[#E3E6EA] text-[#5B6673]'
                          )}
                        >
                          <span
                            className={cn(
                              'w-2 h-2 rounded-full shrink-0',
                              chip.status === 'accepted' ? 'bg-[#027A48]' : 'bg-[#A4ACB9]'
                            )}
                          />
                          <span className="font-mono font-semibold text-[#0B5E6B]">
                            {chip.code}
                          </span>
                          <span className="truncate max-w-[220px]">{chip.name}</span>

                          {!isSigned && (
                            <div className="flex items-center gap-1 ml-1 pl-1.5 border-l border-[#E3E6EA]">
                              <button
                                type="button"
                                title="Accept diagnosis"
                                onClick={() =>
                                  setDiagnosisChips((prev) =>
                                    prev.map((c) =>
                                      c.id === chip.id ? { ...c, status: 'accepted' } : c
                                    )
                                  )
                                }
                                className={cn(
                                  'p-0.5 rounded-[2px] cursor-pointer',
                                  chip.status === 'accepted'
                                    ? 'text-[#027A48]'
                                    : 'text-[#5B6673] hover:text-[#027A48]'
                                )}
                              >
                                <Check className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                title="Remove diagnosis"
                                onClick={() =>
                                  setDiagnosisChips((prev) =>
                                    prev.filter((c) => c.id !== chip.id)
                                  )
                                }
                                className="p-0.5 text-[#5B6673] hover:text-[#B42318] rounded-[2px] cursor-pointer"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* AI edit box */}
                {!isSigned && (
                  <form
                    onSubmit={handleApplyAiEdit}
                    className="bg-white border border-[#E3E6EA] rounded-[6px] p-3 flex items-center gap-2"
                  >
                    <Sparkles className="w-4 h-4 text-[#0B5E6B] shrink-0" />
                    <input
                      type="text"
                      value={aiEditPrompt}
                      onChange={(e) => setAiEditPrompt(e.target.value)}
                      placeholder="Ask to change the note (e.g. make the HPI shorter)"
                      className="flex-1 text-xs text-[#1B2430] bg-white focus:outline-none placeholder:text-[#8E9AA8]"
                    />
                    {aiEditStatus && (
                      <span className="text-[11px] text-[#0B5E6B] shrink-0">
                        {aiEditStatus}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={handleToggleAiVoice}
                      title={isAiListening ? 'Stop voice input' : 'Voice input'}
                      className={cn(
                        'p-1.5 border rounded-[4px] cursor-pointer transition-colors',
                        isAiListening
                          ? 'border-[#B42318] text-[#B42318]'
                          : 'border-[#E3E6EA] text-[#5B6673] hover:text-[#0B5E6B]'
                      )}
                    >
                      {isAiListening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      type="submit"
                      disabled={!aiEditPrompt.trim()}
                      className="px-3 py-1.5 bg-[#0B5E6B] hover:bg-[#084953] disabled:opacity-40 text-white text-xs font-medium rounded-[4px] cursor-pointer"
                    >
                      Apply
                    </button>
                  </form>
                )}
              </>
            )}

            {/* TRANSCRIPT TAB */}
            {activeTab === 'Transcript' && (
              <div className="bg-white border border-[#E3E6EA] rounded-[6px] p-6 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#E3E6EA]">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-semibold text-[#1B2430]">
                      Consultation transcript
                    </span>
                    {highlightedSection && (
                      <button
                        type="button"
                        onClick={() => setHighlightedSection(null)}
                        className="text-[11px] text-[#0B5E6B] hover:underline cursor-pointer"
                      >
                        Clear source highlight
                      </button>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const txt = transcriptEntries
                        .map((t) => `${t.speaker} (${t.time}): ${t.text}`)
                        .join('\n');
                      navigator.clipboard.writeText(txt);
                    }}
                    className="text-xs text-[#0B5E6B] hover:underline cursor-pointer font-medium"
                  >
                    Copy transcript
                  </button>
                </div>

                <div className="space-y-2.5 text-xs">
                  {transcriptEntries.map((entry) => {
                    const isHighlighted =
                      highlightedSection !== null &&
                      entry.linkedSections.includes(highlightedSection);
                    return (
                      <div
                        key={entry.id}
                        className={cn(
                          'p-3 border rounded-[4px] space-y-1 transition-colors',
                          isHighlighted
                            ? 'border-[#0B5E6B] bg-[#0B5E6B]/5'
                            : 'border-[#E3E6EA] bg-white'
                        )}
                      >
                        <div className="flex items-center justify-between">
                          <span
                            className={cn(
                              'font-semibold',
                              entry.speaker === 'Doctor' ? 'text-[#0B5E6B]' : 'text-[#1B2430]'
                            )}
                          >
                            {entry.speaker}
                          </span>
                          <span className="text-[11px] font-mono text-[#5B6673]">
                            {entry.time}
                          </span>
                        </div>
                        <p className="text-[#1B2430] text-[13px] leading-relaxed">
                          {entry.text}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* DRAWER (Closed by default) */}
        {isAuditDrawerOpen && (
          <div className="w-[360px] bg-white border-l border-[#E3E6EA] flex flex-col shrink-0 z-20">
            <div className="h-12 px-4 border-b border-[#E3E6EA] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sliders className="w-4 h-4 text-[#0B5E6B]" />
                <span className="text-xs font-semibold text-[#1B2430]">
                  Audit &amp; details
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsAuditDrawerOpen(false)}
                className="p-1 text-[#5B6673] hover:text-[#1B2430] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-5">
              {/* Audio Replay */}
              <div className="p-3 border border-[#E3E6EA] rounded-[4px] bg-white space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#1B2430]">Audio replay</span>
                  <div className="flex items-center gap-1">
                    {([1, 1.2, 1.5] as const).map((rate) => (
                      <button
                        key={rate}
                        type="button"
                        onClick={() => setAudioPlaybackRate(rate)}
                        className={cn(
                          'px-1.5 py-0.5 text-[10px] font-mono rounded-[2px] cursor-pointer',
                          audioPlaybackRate === rate
                            ? 'bg-[#0B5E6B] text-white'
                            : 'text-[#5B6673] hover:bg-[#F6F7F9]'
                        )}
                      >
                        {rate}x
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setIsPlayingAudio((p) => !p)}
                    className="w-8 h-8 rounded-[4px] bg-[#0B5E6B] text-white flex items-center justify-center cursor-pointer shrink-0"
                  >
                    {isPlayingAudio ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  </button>
                  <div className="flex-1">
                    <div className="w-full bg-[#E3E6EA] h-1.5 rounded-[2px] overflow-hidden">
                      <div
                        className="h-full bg-[#0B5E6B]"
                        style={{ width: isPlayingAudio ? '45%' : '15%' }}
                      />
                    </div>
                    <div className="flex justify-between text-[10px] font-mono text-[#5B6673] mt-1">
                      <span>02:14</span>
                      <span>05:32</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Governance Metadata */}
              <div className="p-3 border border-[#E3E6EA] rounded-[4px] bg-white space-y-2 text-xs">
                <div className="flex items-center gap-1.5 font-semibold text-[#1B2430]">
                  <ShieldCheck className="w-4 h-4 text-[#0B5E6B]" />
                  <span>Clinical audit governance</span>
                </div>
                <div className="space-y-1 text-[11px] text-[#5B6673] font-mono">
                  <div>Encounter: {currentEncounter?.id || 'ENC-2026-00984'}</div>
                  <div>Control ID: {controlId}</div>
                  <div>NPI: {npiNumber}</div>
                  <div>EHR Protocol: FHIR R4 bundle ready</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 4. STICKY BOTTOM BAR */}
      <div className="h-14 bg-white border-t border-[#E3E6EA] px-6 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setPatientInstructionsOpen(true)}
            className="px-3.5 py-1.5 border border-[#E3E6EA] hover:bg-[#F6F7F9] text-xs font-medium text-[#1B2430] rounded-[4px] cursor-pointer inline-flex items-center gap-1.5"
          >
            <MessageSquare className="w-3.5 h-3.5 text-[#0B5E6B]" />
            <span>Patient instructions</span>
          </button>

          {!isSigned && (
            <button
              type="button"
              onClick={handleDiscardDraft}
              className="text-xs text-[#B42318] hover:underline cursor-pointer inline-flex items-center gap-1 font-medium"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Discard draft</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-3">
          {exportToast && (
            <span className="inline-flex items-center gap-1.5 text-xs text-[#027A48] font-medium">
              <span className="w-2 h-2 rounded-full bg-[#027A48]" />
              {exportToast}
            </span>
          )}

          {!isSigned ? (
            <button
              type="button"
              onClick={handleSignNote}
              className="px-4 py-2 text-xs font-semibold rounded-[4px] bg-[#0B5E6B] hover:bg-[#084953] text-white cursor-pointer inline-flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Sign note</span>
            </button>
          ) : (
            <div ref={exportMenuRef} className="relative flex items-center gap-2">
              <button
                type="button"
                onClick={() => navigate('/app/consultations/new')}
                className="px-3 py-1.5 text-xs border border-[#E3E6EA] hover:bg-[#F6F7F9] text-[#1B2430] rounded-[4px] cursor-pointer inline-flex items-center gap-1"
              >
                <span>Next patient</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => setExportMenuOpen((p) => !p)}
                className="px-4 py-2 text-xs font-semibold rounded-[4px] bg-[#0B5E6B] hover:bg-[#084953] text-white cursor-pointer inline-flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>

              {exportMenuOpen && (
                <div className="absolute right-0 bottom-11 w-44 bg-white border border-[#E3E6EA] rounded-[4px] py-1 z-40 text-xs">
                  <button
                    type="button"
                    onClick={() => handleExportAction('pdf')}
                    className="w-full px-3 py-2 text-left text-[#1B2430] hover:bg-[#F6F7F9] cursor-pointer"
                  >
                    PDF (Full screen print)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleExportAction('word')}
                    className="w-full px-3 py-2 text-left text-[#1B2430] hover:bg-[#F6F7F9] cursor-pointer"
                  >
                    Word (.doc)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleExportAction('fhir')}
                    className="w-full px-3 py-2 text-left text-[#1B2430] hover:bg-[#F6F7F9] cursor-pointer"
                  >
                    FHIR R4 JSON
                  </button>
                  <button
                    type="button"
                    onClick={() => handleExportAction('ehr')}
                    className="w-full px-3 py-2 text-left text-[#0B5E6B] font-medium hover:bg-[#F6F7F9] border-t border-[#E3E6EA] cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <Send className="w-3 h-3" />
                    <span>Send to EHR</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* FULL-SCREEN SOAP PRINT REVIEW */}
      <SoapFullScreenReview
        isOpen={soapFullScreenOpen}
        onClose={() => setSoapFullScreenOpen(false)}
        patient={patient}
        encounter={
          currentEncounter || {
            id: 'ENC-2026-00984',
            patientId: patient.id,
            patient,
            clinicianId: 'doc-1',
            clinicianName,
            date: new Date().toISOString(),
            type: 'follow_up',
            status: isSigned ? 'validated' : 'ready_for_review',
          }
        }
        soapNote={liveSoapNote}
        clinicalCodes={liveClinicalCodes}
        clinicianName={clinicianName}
        isSigned={isSigned}
        signatureDetails={
          isSigned
            ? {
                signedBy: clinicianName,
                signedAt: signedTimestamp || new Date().toISOString(),
                npi: npiNumber,
                controlId,
                signatureHash: signatureHash || 'SHA256:pending',
              }
            : null
        }
      />

      {/* PATIENT INSTRUCTIONS MODAL */}
      <PatientInstructionsModal
        isOpen={patientInstructionsOpen}
        onClose={() => setPatientInstructionsOpen(false)}
        patientName={patient.fullName}
        chiefComplaint={chiefComplaint}
        planSummary={planText}
        onSent={(lang) => {
          setInstructionsBanner(
            `Patient instructions sent (${lang === 'hi' ? 'Hindi' : 'English'}).`
          );
          setTimeout(() => setInstructionsBanner(null), 3000);
        }}
      />
    </div>
  );
};
