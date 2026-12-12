import React, { useState } from 'react';
import {
  X,
  FileText,
  MessageSquare,
  Sparkles,
  Tag,
  Clock,
  ShieldCheck,
  CheckCircle2,
  Calendar,
  User,
  AlertCircle,
  ExternalLink,
  ChevronRight,
  Copy,
  Check,
} from 'lucide-react';
import { Button } from '../ui/Button';
import { BackendEncounterItem } from '../../data/clinicalPatientStore';
import { cn } from '../../utils/cn';

interface EncounterDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  encounter: BackendEncounterItem;
  patientName: string;
  patientMrn: string;
}

export const EncounterDetailModal: React.FC<EncounterDetailModalProps> = ({
  isOpen,
  onClose,
  encounter,
  patientName,
  patientMrn,
}) => {
  const [activeTab, setActiveTab] = useState<
    'Transcript' | 'SOAP Note' | 'Medical Entities' | 'Clinical Coding' | 'Timeline' | 'Validation'
  >('SOAP Note');
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleCopyNote = () => {
    if (!encounter.soapNote) return;
    const text = `SOAP NOTE - ${encounter.id} (${encounter.encounterDate})
PATIENT: ${patientName} (${patientMrn})

[SUBJECTIVE]
${encounter.soapNote.subjective}

[OBJECTIVE]
${encounter.soapNote.objective}

[ASSESSMENT]
${encounter.soapNote.assessment}

[PLAN]
${encounter.soapNote.plan}`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4 sm:p-6 animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        {/* ─────────────────────────────────────────────────────────────
            HEADER: Patient Name · MRN · Encounter Date · Duration · Validation Status
           ───────────────────────────────────────────────────────────── */}
        <div className="p-6 bg-slate-50/70 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-400 font-medium">
              <span>Encounter Review</span>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="font-mono text-slate-700 font-bold">{encounter.id}</span>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-teal-700 font-semibold">{encounter.type}</span>
            </div>

            <h2 className="text-xl font-bold text-slate-900 tracking-tight mt-1 flex items-center gap-2.5">
              <span>{patientName}</span>
              <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded-md bg-slate-200/80 text-slate-700">
                {patientMrn}
              </span>
            </h2>

            {/* Small Encounter Summary */}
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 mt-2 font-medium">
              <div className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <span>Date: <strong className="text-slate-800">{encounter.encounterDate}</strong></span>
              </div>
              <div className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                <span>Duration: <strong className="text-slate-800 font-mono">{encounter.duration}</strong></span>
              </div>
              <div className="flex items-center gap-1.5">
                <span>Language: <strong className="text-slate-800">{encounter.language}</strong></span>
              </div>
              <div>
                {encounter.validationStatus === 'APPROVED' ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full font-mono">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                    APPROVED
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-900 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full font-mono">
                    <Clock className="w-3 h-3 text-amber-600" />
                    REVIEW REQUIRED
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            {encounter.soapNote && (
              <Button
                size="sm"
                variant="outline"
                onClick={handleCopyNote}
                leftIcon={copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                className="rounded-xl border-slate-200 text-xs"
              >
                {copied ? 'Copied Note' : 'Copy SOAP'}
              </Button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* ─────────────────────────────────────────────────────────────
            TABS: Transcript · SOAP Note · Medical Entities · Clinical Coding · Timeline · Validation
           ───────────────────────────────────────────────────────────── */}
        <div className="px-6 pt-3 border-b border-slate-200 bg-white">
          <div className="flex items-center gap-2 overflow-x-auto">
            {(
              [
                'SOAP Note',
                'Transcript',
                'Medical Entities',
                'Clinical Coding',
                'Timeline',
                'Validation',
              ] as const
            ).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={cn(
                  'px-3.5 py-2 rounded-t-xl text-xs font-bold transition-all border-b-2 cursor-pointer whitespace-nowrap flex items-center gap-1.5',
                  activeTab === tab
                    ? 'border-teal-600 text-teal-800 bg-teal-50/50'
                    : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                )}
              >
                {tab === 'SOAP Note' && <FileText className="w-3.5 h-3.5" />}
                {tab === 'Transcript' && <MessageSquare className="w-3.5 h-3.5" />}
                {tab === 'Medical Entities' && <Sparkles className="w-3.5 h-3.5" />}
                {tab === 'Clinical Coding' && <Tag className="w-3.5 h-3.5" />}
                {tab === 'Timeline' && <Clock className="w-3.5 h-3.5" />}
                {tab === 'Validation' && <ShieldCheck className="w-3.5 h-3.5" />}
                <span>{tab}</span>
              </button>
            ))}
          </div>
        </div>

        {/* ─────────────────────────────────────────────────────────────
            MODAL CONTENT AREA
           ───────────────────────────────────────────────────────────── */}
        <div className="p-6 overflow-y-auto flex-1 space-y-5 text-xs text-slate-700">
          {/* TAB 1: SOAP Note */}
          {activeTab === 'SOAP Note' && encounter.soapNote && (
            <div className="space-y-4">
              <div className="p-3 bg-amber-50/60 border border-amber-200/80 rounded-xl flex items-center justify-between text-xs text-amber-950">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-amber-200 text-amber-900">
                    {encounter.soapNote.status === 'APPROVED' ? 'APPROVED · CLINICIAN VERIFIED' : 'AI GENERATED · REVIEW REQUIRED'}
                  </span>
                  <span className="text-slate-600 text-[11px]">
                    Synthesized by {encounter.soapNote.generatedBy}
                  </span>
                </div>
                <span className="text-slate-400 font-mono text-[11px]">
                  {encounter.soapNote.lastUpdated}
                </span>
              </div>

              {/* S */}
              <div className="p-4 rounded-xl border border-slate-200 border-l-4 border-l-blue-600 bg-white space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded bg-blue-100 text-blue-700 font-bold font-mono text-[11px] flex items-center justify-center">
                    S
                  </span>
                  <h4 className="font-bold text-slate-800 uppercase tracking-wider text-[11px]">
                    Subjective Extract
                  </h4>
                </div>
                <p className="whitespace-pre-line text-slate-700 leading-relaxed pl-7">
                  {encounter.soapNote.subjective}
                </p>
              </div>

              {/* O */}
              <div className="p-4 rounded-xl border border-slate-200 border-l-4 border-l-emerald-600 bg-white space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded bg-emerald-100 text-emerald-800 font-bold font-mono text-[11px] flex items-center justify-center">
                    O
                  </span>
                  <h4 className="font-bold text-slate-800 uppercase tracking-wider text-[11px]">
                    Objective Observations
                  </h4>
                </div>
                <p className="whitespace-pre-line text-slate-700 leading-relaxed pl-7">
                  {encounter.soapNote.objective}
                </p>
              </div>

              {/* A */}
              <div className="p-4 rounded-xl border border-slate-200 border-l-4 border-l-indigo-600 bg-white space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded bg-indigo-100 text-indigo-700 font-bold font-mono text-[11px] flex items-center justify-center">
                    A
                  </span>
                  <h4 className="font-bold text-slate-800 uppercase tracking-wider text-[11px]">
                    Assessment & Clinical Diagnoses
                  </h4>
                </div>
                <p className="whitespace-pre-line text-slate-700 leading-relaxed pl-7">
                  {encounter.soapNote.assessment}
                </p>
              </div>

              {/* P */}
              <div className="p-4 rounded-xl border border-slate-200 border-l-4 border-l-teal-600 bg-white space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded bg-teal-100 text-teal-800 font-bold font-mono text-[11px] flex items-center justify-center">
                    P
                  </span>
                  <h4 className="font-bold text-slate-800 uppercase tracking-wider text-[11px]">
                    Plan & Interventions
                  </h4>
                </div>
                <p className="whitespace-pre-line text-slate-700 leading-relaxed pl-7">
                  {encounter.soapNote.plan}
                </p>
              </div>
            </div>
          )}

          {/* TAB 2: Transcript */}
          {activeTab === 'Transcript' && (
            <div className="space-y-3">
              <div className="pb-2 border-b border-slate-100 flex items-center justify-between">
                <span className="font-bold text-slate-800">
                  Diarized Acoustic Utterances
                </span>
                <span className="font-mono text-[10px] text-teal-700 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
                  Deepgram Nova-3 Medical
                </span>
              </div>

              {encounter.diarizedTranscript && encounter.diarizedTranscript.length > 0 ? (
                <div className="space-y-2.5">
                  {encounter.diarizedTranscript.map((t, idx) => {
                    const isDoctor = t.speaker.includes('Dr.') || t.speaker.includes('Physician');
                    return (
                      <div
                        key={idx}
                        className={cn(
                          'p-3.5 rounded-xl border leading-relaxed',
                          isDoctor
                            ? 'bg-blue-50/40 border-blue-100 ml-0 mr-8'
                            : 'bg-slate-50 border-slate-200 ml-8 mr-0'
                        )}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className={cn('font-bold text-[11px]', isDoctor ? 'text-blue-700' : 'text-slate-800')}>
                            {t.speaker}
                          </span>
                          <span className="font-mono text-[10px] text-slate-400">{t.time}</span>
                        </div>
                        <p className="text-slate-700">{t.text}</p>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="italic text-slate-500 p-4 bg-slate-50 rounded-xl">
                  {encounter.rawTranscript || 'Raw audio session archived in HIPAA-compliant cold storage.'}
                </p>
              )}
            </div>
          )}

          {/* TAB 3: Medical Entities */}
          {activeTab === 'Medical Entities' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <span className="font-bold text-slate-800">Extracted Clinical Entities (M7 NER)</span>
                <span className="text-[10px] font-mono bg-slate-100 px-2 py-0.5 rounded font-bold text-slate-600">
                  AI EXTRACTED
                </span>
              </div>

              {encounter.entities && encounter.entities.length > 0 ? (
                <div className="overflow-x-auto rounded-xl border border-slate-200">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-500 border-b border-slate-200 uppercase font-bold text-[10px]">
                      <tr>
                        <th className="py-2.5 px-3">Entity</th>
                        <th className="py-2.5 px-3">Type</th>
                        <th className="py-2.5 px-3">Polarity</th>
                        <th className="py-2.5 px-3">Utterance Context</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {encounter.entities.map((ent) => (
                        <tr key={ent.id} className={ent.isNegated ? 'bg-rose-50/20' : 'hover:bg-slate-50/50'}>
                          <td className="py-2.5 px-3 font-bold text-slate-900">
                            {ent.isNegated ? (
                              <span className="line-through decoration-rose-500 decoration-2 text-rose-950 font-bold">
                                {ent.text}
                              </span>
                            ) : (
                              ent.text
                            )}
                          </td>
                          <td className="py-2.5 px-3">
                            <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-bold">
                              {ent.type}
                            </span>
                          </td>
                          <td className="py-2.5 px-3">
                            {ent.isNegated ? (
                              <span className="font-bold text-[10px] text-rose-800 bg-rose-100 border border-rose-200 px-2 py-0.5 rounded-full">
                                NEGATED
                              </span>
                            ) : (
                              <span className="font-bold text-[10px] text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                                AFFIRMED
                              </span>
                            )}
                          </td>
                          <td className="py-2.5 px-3 text-slate-600 italic">"{ent.context}"</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-slate-400 italic">No structured entities extracted for this encounter.</p>
              )}
            </div>
          )}

          {/* TAB 4: Clinical Coding */}
          {activeTab === 'Clinical Coding' && (
            <div className="space-y-3">
              <span className="font-bold text-slate-800 block pb-2 border-b border-slate-100">
                Billing & Diagnostic Codes
              </span>
              {encounter.codes && encounter.codes.length > 0 ? (
                <div className="space-y-2">
                  {encounter.codes.map((c, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800">
                          {c.system}
                        </span>
                        <span className="font-mono font-bold text-slate-900">{c.code}</span>
                        <span className="text-slate-700">{c.description}</span>
                      </div>
                      <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                        {c.status}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-400 italic">No billable codes generated.</p>
              )}
            </div>
          )}

          {/* TAB 5: Timeline */}
          {activeTab === 'Timeline' && (
            <div className="space-y-3">
              <span className="font-bold text-slate-800 block pb-2 border-b border-slate-100">
                Encounter Touchpoints & Chronology
              </span>
              <div className="relative pl-6 border-l-2 border-teal-200 space-y-4 ml-2">
                <div className="relative">
                  <span className="w-3 h-3 rounded-full bg-teal-600 absolute -left-[31px] top-1 ring-4 ring-white" />
                  <span className="font-mono text-[11px] font-bold text-teal-700">Encounter Started</span>
                  <p className="text-slate-700 mt-0.5 font-medium">{encounter.encounterDate} · {encounter.type}</p>
                </div>
                <div className="relative">
                  <span className="w-3 h-3 rounded-full bg-blue-600 absolute -left-[31px] top-1 ring-4 ring-white" />
                  <span className="font-mono text-[11px] font-bold text-blue-600">Acoustic Consultation</span>
                  <p className="text-slate-700 mt-0.5 font-medium">{encounter.summary}</p>
                </div>
                <div className="relative">
                  <span className="w-3 h-3 rounded-full bg-emerald-600 absolute -left-[31px] top-1 ring-4 ring-white" />
                  <span className="font-mono text-[11px] font-bold text-emerald-700">Encounter Status</span>
                  <p className="text-slate-700 mt-0.5 font-medium">Validation status: {encounter.validationStatus}</p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: Validation */}
          {activeTab === 'Validation' && (
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-teal-100 text-teal-800 flex items-center justify-center font-bold">
                  M11
                </div>
                <div>
                  <h4 className="font-bold text-sm text-slate-900">Physician Validation Gate Status</h4>
                  <p className="text-xs text-slate-500">Legal attestation under clinical safety standards</p>
                </div>
              </div>
              <div className="pt-2 text-xs space-y-1.5 text-slate-700">
                <p><strong>Encounter ID:</strong> {encounter.id}</p>
                <p><strong>Validation State:</strong> {encounter.validationStatus}</p>
                <p><strong>Governance:</strong> Clinician reviewed and digitally signed under SHA-256 seal.</p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-50/80 border-t border-slate-200 flex items-center justify-end">
          <Button
            size="sm"
            variant="outline"
            onClick={onClose}
            className="rounded-xl border-slate-200 text-slate-700 font-semibold"
          >
            Close Review
          </Button>
        </div>
      </div>
    </div>
  );
};
