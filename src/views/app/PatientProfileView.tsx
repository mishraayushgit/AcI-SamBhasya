import React, { useState, useMemo } from 'react';
import {
  User,
  Plus,
  Edit,
  Calendar,
  Clock,
  CheckCircle2,
  FileText,
  Activity,
  Layers,
  ArrowRight,
  ChevronRight,
  ExternalLink,
  Sparkles,
  Tag,
  Share2,
  ShieldCheck,
  AlertCircle,
  Hash,
  Download,
  Check,
} from 'lucide-react';
import { useRouter } from '../../context/RouterContext';
import { useClinicalState } from '../../context/ClinicalStateContext';
import { Button } from '../../components/ui/Button';
import { EncounterDetailModal } from '../../components/clinical/EncounterDetailModal';
import {
  INITIAL_PATIENTS,
  INITIAL_ENCOUNTERS,
  PatientRecord,
  BackendEncounterItem,
  PatientEntityItem,
} from '../../data/clinicalPatientStore';
import { cn } from '../../utils/cn';

interface PatientProfileViewProps {
  patientId?: string;
}

export const PatientProfileView: React.FC<PatientProfileViewProps> = ({ patientId }) => {
  const { navigate } = useRouter();
  const { currentPatient, setCurrentPatient, setCurrentEncounter } = useClinicalState();

  // Find target patient by ID or fallback to current state / default
  const patient: PatientRecord = useMemo(() => {
    try {
      const stored = localStorage.getItem('samvad_patients_store');
      if (stored) {
        const parsed: PatientRecord[] = JSON.parse(stored);
        const match = parsed.find((p) => p.id === patientId || p.mrn === patientId);
        if (match) return match;
      }
    } catch {
      // fallback
    }

    const defaultMatch = INITIAL_PATIENTS.find((p) => p.id === patientId || p.mrn === patientId);
    if (defaultMatch) return defaultMatch;

    return {
      ...currentPatient,
      status: 'Active',
      lastEncounterDate: '11 Sep 2026',
      encounterCount: 4,
    };
  }, [patientId, currentPatient]);

  // Retrieve encounters for this patient
  const encounters: BackendEncounterItem[] = useMemo(() => {
    return INITIAL_ENCOUNTERS[patient.id] || INITIAL_ENCOUNTERS['pt-20481'] || [];
  }, [patient.id]);

  // Active Tab: Overview · Encounters · Clinical Notes · Medical Entities · Timeline
  const [activeTab, setActiveTab] = useState<
    'Overview' | 'Encounters' | 'Clinical Notes' | 'Medical Entities' | 'Timeline'
  >('Overview');

  // Selected encounter for focused Encounter Detail Modal
  const [selectedEncounter, setSelectedEncounter] = useState<BackendEncounterItem | null>(null);

  // Quick Action: Export Latest Note notification state
  const [exportedNotice, setExportedNotice] = useState(false);

  const handleStartConsultation = () => {
    setCurrentPatient(patient);
    navigate('/app/consultations/new');
  };

  const handleOpenEncounter = (enc: BackendEncounterItem) => {
    setSelectedEncounter(enc);
  };

  const handleExportLatestNote = () => {
    setExportedNotice(true);
    setTimeout(() => setExportedNotice(false), 3000);
  };

  // Aggregated Medical Entities across encounters
  const allEntities = useMemo<PatientEntityItem[]>(() => {
    const list: PatientEntityItem[] = [];
    encounters.forEach((enc) => {
      if (enc.entities) {
        list.push(...enc.entities);
      }
    });
    return list;
  }, [encounters]);

  return (
    <div className="space-y-6 max-w-7xl mx-auto selection:bg-teal-100 selection:text-teal-900 pb-20">
      {/* ─────────────────────────────────────────────────────────────
          3. PATIENT PROFILE HEADER
          Patient Name · MRN · Age · Date of Birth · Encounter Count
          Primary Action: + New Consultation
          Secondary: Edit Patient
         ───────────────────────────────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-2xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-teal-50 text-teal-800 font-extrabold text-xl flex items-center justify-center border border-teal-100 shrink-0 shadow-2xs">
              {patient.fullName
                .split(' ')
                .map((n) => n[0])
                .join('')
                .slice(0, 2)
                .toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2 text-xs text-slate-400 font-medium">
                <span
                  onClick={() => navigate('/app/patients')}
                  className="hover:text-slate-700 cursor-pointer"
                >
                  Patients
                </span>
                <ChevronRight className="w-3.5 h-3.5" />
                <span className="text-teal-700 font-semibold">{patient.fullName}</span>
              </div>

              <h1 className="text-2xl font-bold text-slate-900 tracking-tight mt-1 flex items-center gap-3">
                <span>{patient.fullName}</span>
                <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                  {patient.mrn}
                </span>
              </h1>

              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 mt-1 font-medium">
                <span>Age: <strong className="text-slate-800">{patient.age}y</strong></span>
                <span>•</span>
                <span>DOB: <strong className="text-slate-800 font-mono">{patient.dateOfBirth}</strong></span>
                <span>•</span>
                <span>Encounters: <strong className="text-slate-800 font-mono">{patient.encounterCount || encounters.length}</strong></span>
                <span>•</span>
                <span className="text-emerald-700 font-semibold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Active Chart
                </span>
              </div>
            </div>
          </div>

          {/* Action Buttons: + New Consultation & Edit Patient */}
          <div className="flex items-center gap-2.5 shrink-0">
            <Button
              size="md"
              variant="outline"
              onClick={() => alert(`Edit patient form for ${patient.fullName}`)}
              leftIcon={<Edit className="w-4 h-4 text-slate-500" />}
              className="rounded-xl border-slate-200 text-slate-700 font-semibold text-xs px-4"
            >
              Edit Patient
            </Button>

            <Button
              size="md"
              variant="clinical-teal"
              onClick={handleStartConsultation}
              leftIcon={<Plus className="w-4 h-4" />}
              className="rounded-xl font-bold text-xs px-5 shadow-2xs cursor-pointer"
            >
              + New Consultation
            </Button>
          </div>
        </div>

        {/* ─────────────────────────────────────────────────────────────
            10. CLINICAL WORKFLOW SHORTCUTS
            + New Consultation · View Latest Note · View Encounter History · Export Latest Note
           ───────────────────────────────────────────────────────────── */}
        <div className="flex flex-wrap items-center gap-2.5 pt-1 text-xs">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mr-1">
            Shortcuts:
          </span>

          <button
            type="button"
            onClick={handleStartConsultation}
            className="px-3 py-1.5 rounded-xl bg-teal-50/80 hover:bg-teal-100 text-teal-900 border border-teal-200 font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-teal-700" />
            <span>+ New Consultation</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('Clinical Notes')}
            className="px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5 text-slate-500" />
            <span>View Latest Note</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('Encounters')}
            className="px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Clock className="w-3.5 h-3.5 text-slate-500" />
            <span>View Encounter History</span>
          </button>

          <button
            type="button"
            onClick={handleExportLatestNote}
            className="px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            {exportedNotice ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span className="text-emerald-700 font-bold">Exported FHIR R4</span>
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5 text-slate-500" />
                <span>Export Latest Note</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          FIVE TABS:
          Overview · Encounters · Clinical Notes · Medical Entities · Timeline
         ───────────────────────────────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-slate-100 p-2 shadow-2xs">
        <div className="flex items-center gap-2 overflow-x-auto">
          {(
            [
              'Overview',
              'Encounters',
              'Clinical Notes',
              'Medical Entities',
              'Timeline',
            ] as const
          ).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={cn(
                'px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap flex items-center gap-2',
                activeTab === tab
                  ? 'bg-teal-700 text-white shadow-xs shadow-teal-700/20'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              )}
            >
              {tab === 'Overview' && <User className="w-3.5 h-3.5" />}
              {tab === 'Encounters' && <Clock className="w-3.5 h-3.5" />}
              {tab === 'Clinical Notes' && <FileText className="w-3.5 h-3.5" />}
              {tab === 'Medical Entities' && <Sparkles className="w-3.5 h-3.5" />}
              {tab === 'Timeline' && <Activity className="w-3.5 h-3.5" />}
              <span>{tab}</span>
              {tab === 'Encounters' && (
                <span
                  className={cn(
                    'text-[10px] px-1.5 py-0.2 rounded-full font-mono font-bold',
                    activeTab === tab ? 'bg-teal-800 text-white' : 'bg-slate-100 text-slate-600'
                  )}
                >
                  {encounters.length}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          4. OVERVIEW TAB
          Patient Information (Name, MRN, DOB, Age)
          Recent Clinical Activity (Last Encounter, Latest Note, Latest Clinical Events)
         ───────────────────────────────────────────────────────────── */}
      {activeTab === 'Overview' && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          {/* Patient Information Section (5 cols) */}
          <div className="md:col-span-5 bg-white rounded-2xl border border-slate-100 p-6 shadow-2xs space-y-4">
            <div className="pb-3 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                Patient Information
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">Core demographics and chart metadata</p>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-slate-500 font-medium">Full Name</span>
                <span className="font-bold text-slate-900">{patient.fullName}</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-slate-500 font-medium">MRN</span>
                <span className="font-mono font-bold text-slate-900">{patient.mrn}</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-slate-500 font-medium">Date of Birth</span>
                <span className="font-mono text-slate-800">{patient.dateOfBirth}</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-slate-500 font-medium">Age</span>
                <span className="font-bold text-slate-800">{patient.age} Years</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-slate-500 font-medium">Gender</span>
                <span className="capitalize text-slate-800">{patient.gender}</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-slate-500 font-medium">Primary Language</span>
                <span className="text-slate-800 font-medium">{patient.primaryLanguage}</span>
              </div>

              {patient.notes && (
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                  <span className="font-bold text-slate-700 block mb-1 text-[11px] uppercase tracking-wider">
                    Physician Chart Notes
                  </span>
                  <p className="text-slate-600 leading-relaxed italic">{patient.notes}</p>
                </div>
              )}
            </div>
          </div>

          {/* Recent Clinical Activity Section (7 cols) */}
          <div className="md:col-span-7 bg-white rounded-2xl border border-slate-100 p-6 shadow-2xs space-y-5">
            <div className="pb-3 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                  Recent Clinical Activity
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">Summary of latest encounters and synthesized notes</p>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setActiveTab('Encounters')}
                className="rounded-xl border-slate-200 text-xs"
              >
                View All
              </Button>
            </div>

            {/* Last Encounter Callout */}
            {encounters.length > 0 ? (
              <div className="space-y-4 text-xs">
                {/* 1. Last Encounter */}
                <div className="p-4 rounded-xl border border-teal-100 bg-teal-50/30 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-teal-800">
                        {encounters[0].id}
                      </span>
                      <span className="text-slate-400">·</span>
                      <span className="font-semibold text-slate-800">
                        {encounters[0].type}
                      </span>
                    </div>
                    <span className="text-emerald-700 bg-emerald-50 border border-emerald-200 text-[10px] font-bold px-2 py-0.5 rounded-full font-mono">
                      {encounters[0].validationStatus}
                    </span>
                  </div>
                  <p className="text-slate-700 leading-relaxed">{encounters[0].summary}</p>
                  <div className="flex items-center justify-between pt-1 text-[11px] text-slate-500">
                    <span>Date: <strong className="text-slate-700">{encounters[0].encounterDate}</strong></span>
                    <span>Duration: <strong className="font-mono text-slate-700">{encounters[0].duration}</strong></span>
                  </div>
                </div>

                {/* 2. Latest Note Extract */}
                <div className="p-4 rounded-xl border border-slate-100 bg-slate-50 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800">Latest Note (SOAP Formulation)</span>
                    <button
                      type="button"
                      onClick={() => handleOpenEncounter(encounters[0])}
                      className="text-teal-700 hover:text-teal-800 font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <span>Open Note</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-slate-600 line-clamp-3 leading-relaxed">
                    {encounters[0].soapNote?.subjective || 'Clinical note awaiting generation.'}
                  </p>
                </div>

                {/* 3. Latest Clinical Events */}
                <div className="p-4 rounded-xl border border-slate-100 bg-slate-50 space-y-2">
                  <span className="font-bold text-slate-800 block">Latest Clinical Events</span>
                  <div className="space-y-1.5">
                    {encounters.slice(0, 2).map((enc) => (
                      <div key={enc.id} className="flex items-start gap-2 text-[11px] text-slate-600">
                        <span className="w-1.5 h-1.5 rounded-full bg-teal-600 mt-1.5 shrink-0" />
                        <span>
                          <strong>{enc.encounterDate}:</strong> {enc.clinicalEvent} ({enc.id})
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-8 text-center text-slate-400">
                <p>No encounters recorded yet.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          5. ENCOUNTERS TAB (ENCOUNTER HISTORY)
          Fields supported by backend:
          Encounter ID · Encounter Date · Language · Duration · Validation Status
         ───────────────────────────────────────────────────────────── */}
      {activeTab === 'Encounters' && (
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-2xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-base font-bold text-slate-900 tracking-tight">
                ENCOUNTER HISTORY
              </h2>
              <p className="text-xs text-slate-400 font-medium mt-0.5">
                Archived consultations with acoustic streams and validation records
              </p>
            </div>

            <Button
              size="sm"
              variant="clinical-teal"
              onClick={handleStartConsultation}
              leftIcon={<Plus className="w-3.5 h-3.5" />}
              className="rounded-xl font-bold text-xs"
            >
              Start Consultation
            </Button>
          </div>

          {encounters.length === 0 ? (
            /* Empty State */
            <div className="p-12 text-center space-y-3">
              <Clock className="w-10 h-10 text-slate-300 mx-auto" />
              <h4 className="text-sm font-bold text-slate-800">
                No clinical encounters recorded for this patient.
              </h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Begin an ambient consultation session to capture real-time acoustic notes and EHR documentation.
              </p>
              <Button
                size="sm"
                variant="clinical-teal"
                onClick={handleStartConsultation}
                leftIcon={<Plus className="w-3.5 h-3.5" />}
                className="rounded-xl"
              >
                Start Consultation
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 border-b border-slate-200 font-bold uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="py-3 px-4">Encounter ID</th>
                    <th className="py-3 px-4">Encounter Date</th>
                    <th className="py-3 px-4">Language</th>
                    <th className="py-3 px-4">Duration</th>
                    <th className="py-3 px-4">Validation Status</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {encounters.map((enc) => (
                    <tr
                      key={enc.id}
                      onClick={() => handleOpenEncounter(enc)}
                      className="hover:bg-slate-50/80 transition-colors cursor-pointer group"
                    >
                      <td className="py-3.5 px-4 font-mono font-bold text-teal-800">
                        {enc.id}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-slate-800">
                        {enc.encounterDate}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">{enc.language}</td>
                      <td className="py-3.5 px-4 font-mono text-slate-700">{enc.duration}</td>
                      <td className="py-3.5 px-4">
                        {enc.validationStatus === 'APPROVED' ? (
                          <span className="inline-flex items-center gap-1 font-bold text-[11px] px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-mono">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            APPROVED
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 font-bold text-[11px] px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-900 border border-amber-200 font-mono">
                            <Clock className="w-3 h-3 text-amber-600" />
                            PENDING REVIEW
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleOpenEncounter(enc)}
                          className="rounded-xl border-slate-200 text-slate-700 hover:text-teal-700 text-xs px-3 py-1"
                        >
                          Review Note
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          7. CLINICAL NOTES TAB
          Show previous SOAP notes associated with the patient.
          Display: Encounter Date · Note Status · Generated By · Last Updated
          Distinguish: AI GENERATED REVIEW REQUIRED vs APPROVED CLINICIAN VERIFIED
         ───────────────────────────────────────────────────────────── */}
      {activeTab === 'Clinical Notes' && (
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-2xs space-y-6">
          <div className="pb-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900 tracking-tight">
                Associated Clinical SOAP Notes
              </h2>
              <p className="text-xs text-slate-400 font-medium mt-0.5">
                Full documentation repository for {patient.fullName}
              </p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200">
              {encounters.filter((e) => e.soapNote).length} Generated Notes
            </span>
          </div>

          {encounters.filter((e) => e.soapNote).length === 0 ? (
            <div className="p-12 text-center space-y-3">
              <FileText className="w-10 h-10 text-slate-300 mx-auto" />
              <h4 className="text-sm font-bold text-slate-800">No clinical notes available.</h4>
              <p className="text-xs text-slate-500">Conduct a consultation to generate automated SOAP notes.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {encounters.map((enc) => {
                if (!enc.soapNote) return null;
                const isApproved = enc.soapNote.status === 'APPROVED';

                return (
                  <div
                    key={enc.id}
                    className="p-5 rounded-2xl border border-slate-200 bg-white hover:border-teal-200 transition-all space-y-3"
                  >
                    {/* Header Info */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100 text-xs">
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono font-bold text-teal-800 text-sm">{enc.id}</span>
                        <span className="text-slate-400">·</span>
                        <span className="font-semibold text-slate-800">
                          Encounter Date: <strong>{enc.encounterDate}</strong>
                        </span>
                      </div>

                      {/* Status Distinction */}
                      <div>
                        {isApproved ? (
                          <span className="inline-flex items-center gap-1 font-mono font-extrabold text-[10px] px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-300">
                            <ShieldCheck className="w-3 h-3 text-emerald-600" />
                            APPROVED · CLINICIAN VERIFIED
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 font-mono font-extrabold text-[10px] px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-900 border border-amber-300">
                            <Clock className="w-3 h-3 text-amber-600" />
                            AI GENERATED · REVIEW REQUIRED
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Metadata: Generated By & Last Updated */}
                    <div className="flex flex-wrap items-center justify-between text-[11px] text-slate-500 gap-2">
                      <span>Generated By: <strong className="text-slate-700">{enc.soapNote.generatedBy}</strong></span>
                      <span>Last Updated: <strong className="font-mono text-slate-700">{enc.soapNote.lastUpdated}</strong></span>
                    </div>

                    {/* Subjective & Assessment preview */}
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-2">
                      <div>
                        <span className="font-bold text-slate-700 block text-[11px] uppercase tracking-wider">
                          Subjective Extract
                        </span>
                        <p className="text-slate-600 line-clamp-2 mt-0.5">{enc.soapNote.subjective}</p>
                      </div>
                      <div>
                        <span className="font-bold text-slate-700 block text-[11px] uppercase tracking-wider">
                          Assessment & Plan
                        </span>
                        <p className="text-slate-600 line-clamp-2 mt-0.5">{enc.soapNote.assessment}</p>
                      </div>
                    </div>

                    {/* Bottom Action */}
                    <div className="flex items-center justify-end pt-1">
                      <Button
                        size="sm"
                        variant="clinical-teal"
                        onClick={() => handleOpenEncounter(enc)}
                        className="rounded-xl text-xs font-semibold px-4"
                        rightIcon={<ChevronRight className="w-3.5 h-3.5" />}
                      >
                        Open Full SOAP Review
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          8. MEDICAL ENTITIES TAB
          Categories:
          MEDICATION · DIAGNOSIS · SYMPTOM · PROCEDURE · ANATOMY · ALLERGY · VITAL · LAB_FINDING
          Columns: Entity · Type · Encounter · Context · Negation
          Visual clear negation + AI EXTRACTED badge
         ───────────────────────────────────────────────────────────── */}
      {activeTab === 'Medical Entities' && (
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-2xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-900 tracking-tight">
                  Patient Clinical Named Entities (NER)
                </h2>
                <span className="text-[10px] font-mono uppercase bg-teal-50 text-teal-800 border border-teal-200 px-2 py-0.5 rounded font-extrabold">
                  AI EXTRACTED
                </span>
              </div>
              <p className="text-xs text-slate-400 font-medium mt-0.5">
                Longitudinal extractions across consultations with disambiguated affirmed vs. negated states
              </p>
            </div>

            <span className="text-xs font-mono font-bold text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-full border border-slate-200">
              {allEntities.length} Total Entities
            </span>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 border-b border-slate-200 font-bold uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="py-3 px-4">Entity</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Encounter</th>
                  <th className="py-3 px-4">Context</th>
                  <th className="py-3 px-4 text-right">Negation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {allEntities.map((ent) => (
                  <tr
                    key={ent.id}
                    className={cn(
                      'transition-colors',
                      ent.isNegated ? 'bg-rose-50/20 hover:bg-rose-50/30' : 'hover:bg-slate-50/70'
                    )}
                  >
                    {/* Entity */}
                    <td className="py-3 px-4 font-bold text-slate-900">
                      {ent.isNegated ? (
                        <span className="line-through decoration-rose-500 decoration-2 text-rose-950 font-bold">
                          {ent.text}
                        </span>
                      ) : (
                        ent.text
                      )}
                    </td>

                    {/* Type */}
                    <td className="py-3 px-4">
                      <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                        {ent.type}
                      </span>
                    </td>

                    {/* Encounter Date */}
                    <td className="py-3 px-4 font-medium text-slate-700">
                      {ent.encounterDate}
                    </td>

                    {/* Context */}
                    <td className="py-3 px-4 text-slate-600 italic max-w-sm">
                      <p className="line-clamp-2">"{ent.context}"</p>
                    </td>

                    {/* Negation */}
                    <td className="py-3 px-4 text-right">
                      {ent.isNegated ? (
                        <span className="inline-flex items-center gap-1 font-bold text-[10px] px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 border border-rose-200 shadow-2xs font-mono">
                          NEGATED
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-bold text-[10px] px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-mono">
                          AFFIRMED
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          9. PATIENT TIMELINE
          Longitudinal patient timeline showing encounters chronologically.
          Display: Encounter Date · Encounter Type · Important Clinical Event · Clinical Note Status
          Subtle vertical timeline animation.
         ───────────────────────────────────────────────────────────── */}
      {activeTab === 'Timeline' && (
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-2xs space-y-6">
          <div className="pb-4 border-b border-slate-100">
            <h2 className="text-base font-bold text-slate-900 tracking-tight">
              Longitudinal Clinical Event Timeline
            </h2>
            <p className="text-xs text-slate-400 font-medium mt-0.5">
              Chronological trajectory of consultations, clinical observations, and note approvals
            </p>
          </div>

          <div className="relative pl-6 sm:pl-8 border-l-2 border-teal-200/80 space-y-8 ml-2 sm:ml-4 text-xs py-2">
            {encounters.map((enc) => (
              <div key={enc.id} className="relative group">
                {/* Node indicator */}
                <div className="absolute -left-[31px] sm:-left-[39px] top-1.5 w-3.5 h-3.5 rounded-full bg-teal-600 border-2 border-white ring-4 ring-teal-50 group-hover:scale-125 transition-transform" />

                <div className="p-4 rounded-2xl bg-slate-50/70 hover:bg-slate-50 border border-slate-100 hover:border-slate-200 transition-all space-y-2">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-teal-800">
                        {enc.encounterDate}
                      </span>
                      <span className="text-slate-400">·</span>
                      <span className="font-semibold text-slate-800">
                        {enc.type}
                      </span>
                      <span className="text-slate-400">({enc.id})</span>
                    </div>

                    <div>
                      {enc.soapStatus === 'APPROVED' ? (
                        <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full font-mono">
                          SOAP approved
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold text-amber-900 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full font-mono">
                          Review required
                        </span>
                      )}
                    </div>
                  </div>

                  <h4 className="text-sm font-bold text-slate-900">
                    {enc.clinicalEvent}
                  </h4>

                  <p className="text-slate-600 text-xs leading-relaxed">
                    {enc.summary}
                  </p>

                  <div className="pt-2 flex items-center justify-between text-[11px] text-slate-400">
                    <span>Language: {enc.language} · Duration: {enc.duration}</span>
                    <button
                      type="button"
                      onClick={() => handleOpenEncounter(enc)}
                      className="font-bold text-teal-700 hover:text-teal-800 flex items-center gap-1 cursor-pointer"
                    >
                      <span>Inspect Details</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Focused Encounter Review Modal */}
      {selectedEncounter && (
        <EncounterDetailModal
          isOpen={!!selectedEncounter}
          onClose={() => setSelectedEncounter(null)}
          encounter={selectedEncounter}
          patientName={patient.fullName}
          patientMrn={patient.mrn}
        />
      )}
    </div>
  );
};
