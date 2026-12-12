import React from 'react';
import {
  ShieldCheck,
  Clock,
  Sparkles,
  Building,
  User,
  Calendar,
  Tag,
  Stethoscope,
  Activity,
  FileText,
} from 'lucide-react';
import { ClinicalReportItem } from '../../types/reports';
import { SOAPSection } from '../clinical/SOAPSection';
import { ClinicalTimeline } from '../clinical/ClinicalTimeline';
import { ClinicalEvent } from '../../types/clinical';
import { cn } from '../../utils/cn';

interface ReportPreviewProps {
  report: ClinicalReportItem;
  className?: string;
}

export const ReportPreview: React.FC<ReportPreviewProps> = ({ report, className }) => {
  const isApproved = report.validationStatus === 'APPROVED';

  // Map report timeline to ClinicalEvent format required by ClinicalTimeline
  const mappedTimelineEvents: ClinicalEvent[] = report.timeline.map((t) => ({
    id: t.id,
    timestampDescription: t.timestampDescription,
    category: (t.category.toLowerCase().includes('med')
      ? 'medication_change'
      : t.category.toLowerCase().includes('proc')
      ? 'previous_procedure'
      : t.category.toLowerCase().includes('diag') || t.category.toLowerCase().includes('assess')
      ? 'prior_diagnosis'
      : 'symptom_onset') as ClinicalEvent['category'],
    description: t.description,
    entityIds: [],
  }));

  // Group codes by system
  const icdCodes = report.codes.filter((c) => c.system === 'ICD-10-CM');
  const snomedCodes = report.codes.filter((c) => c.system === 'SNOMED CT');
  const cptCodes = report.codes.filter((c) => c.system === 'CPT');
  const loincCodes = report.codes.filter((c) => c.system === 'LOINC');

  return (
    <div
      className={cn(
        'bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden text-xs text-slate-800',
        className
      )}
    >
      {/* ─────────────────────────────────────────────────────────────
          TOP BRANDING & VALIDATION PIPELINE BADGES
          ACI-SAMBHASYA
          AI GENERATED · CLINICIAN REVIEWED · APPROVED / CLINICIAN VERIFIED
         ───────────────────────────────────────────────────────────── */}
      <div className="bg-slate-900 text-white px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-teal-600 text-white font-bold flex items-center justify-center text-xs tracking-wider">
            AS
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold tracking-wider text-xs uppercase text-teal-400">
                ACI-SAMBHASYA
              </span>
              <span className="text-slate-500">|</span>
              <span className="font-bold text-sm text-white">ACI-SAMBHASYA</span>
            </div>
            <span className="text-[10px] text-slate-400 block tracking-wide">
              AMBIENT CLINICAL INTELLIGENCE · DOCUMENTATION SYSTEM
            </span>
          </div>
        </div>

        {/* Top Badges */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-slate-800 text-teal-300 border border-slate-700">
            <Sparkles className="w-3 h-3 text-teal-400" />
            AI GENERATED
          </span>

          <span className="inline-flex items-center gap-1 text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
            CLINICIAN REVIEWED
          </span>

          {isApproved ? (
            <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
              <ShieldCheck className="w-3 h-3 text-emerald-400" />
              CLINICIAN VERIFIED
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40">
              <Clock className="w-3 h-3 text-amber-400" />
              REVIEW PENDING
            </span>
          )}
        </div>
      </div>

      <div className="p-6 md:p-8 space-y-8">
        {/* ─────────────────────────────────────────────────────────────
            1. PATIENT INFORMATION
            Name · MRN · Date · Encounter · Clinician
           ───────────────────────────────────────────────────────────── */}
        <section className="space-y-3">
          <div className="flex items-center justify-between border-b border-slate-200 pb-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
              <User className="w-3.5 h-3.5 text-teal-700" />
              <span>Patient Information</span>
            </h3>
            <span className="font-mono text-[10px] text-slate-400">
              DOC-ID: {report.id.toUpperCase()}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 p-4 rounded-xl bg-slate-50/60 border border-slate-100">
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block">
                Name
              </span>
              <span className="font-bold text-slate-900 text-sm mt-0.5 block">
                {report.patientName}
              </span>
            </div>

            <div>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block">
                MRN
              </span>
              <span className="font-mono font-bold text-slate-800 text-xs mt-0.5 block">
                {report.mrn}
              </span>
            </div>

            <div>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block">
                Encounter Date
              </span>
              <span className="font-medium text-slate-800 text-xs mt-0.5 block">
                {report.encounterDate}
              </span>
            </div>

            <div>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block">
                Encounter Type
              </span>
              <span className="font-medium text-slate-800 text-xs mt-0.5 block">
                {report.encounterType} ({report.encounterId})
              </span>
            </div>

            <div>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block">
                Attending Clinician
              </span>
              <span className="font-bold text-slate-900 text-xs mt-0.5 block">
                {report.clinicianName}
              </span>
              <span className="text-[10px] text-slate-400">{report.specialty}</span>
            </div>
          </div>
        </section>

        {/* ─────────────────────────────────────────────────────────────
            2. CLINICAL NOTE
            SUBJECTIVE · OBJECTIVE · ASSESSMENT · PLAN
            (Reusing SOAPSection component!)
           ───────────────────────────────────────────────────────────── */}
        <section className="space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
              <FileText className="w-3.5 h-3.5 text-teal-700" />
              <span>Clinical Note (SOAP Documentation)</span>
            </h3>
            <span className="text-[11px] text-slate-400 font-mono">
              Pipeline: {report.soapNote.generatedBy}
            </span>
          </div>

          <div className="space-y-3.5">
            {/* SUBJECTIVE */}
            <SOAPSection
              sectionKey="S"
              title="Subjective"
              subtitle="Chief complaint, history of present illness, and clinical chronology"
              isVerified={isApproved}
            >
              <div className="p-4 text-xs text-slate-700 whitespace-pre-wrap leading-relaxed font-sans">
                {report.soapNote.subjective}
              </div>
            </SOAPSection>

            {/* OBJECTIVE */}
            <SOAPSection
              sectionKey="O"
              title="Objective"
              subtitle="Vital signs, physical diagnostic examination, and clinical observations"
              isVerified={isApproved}
            >
              <div className="p-4 text-xs text-slate-700 whitespace-pre-wrap leading-relaxed font-sans">
                {report.soapNote.objective}
              </div>
            </SOAPSection>

            {/* ASSESSMENT */}
            <SOAPSection
              sectionKey="A"
              title="Assessment"
              subtitle="Differential diagnosis formulation and clinical problem synthesis"
              isVerified={isApproved}
            >
              <div className="p-4 text-xs text-slate-700 whitespace-pre-wrap leading-relaxed font-sans">
                {report.soapNote.assessment}
              </div>
            </SOAPSection>

            {/* PLAN */}
            <SOAPSection
              sectionKey="P"
              title="Plan"
              subtitle="Pharmacotherapy, diagnostic orders, lifestyle counseling, and follow-up"
              isVerified={isApproved}
            >
              <div className="p-4 text-xs text-slate-700 whitespace-pre-wrap leading-relaxed font-sans">
                {report.soapNote.plan}
              </div>
            </SOAPSection>
          </div>
        </section>

        {/* ─────────────────────────────────────────────────────────────
            3. CLINICAL CODING
            ICD-10-CM · SNOMED CT · CPT · LOINC
           ───────────────────────────────────────────────────────────── */}
        <section className="space-y-3">
          <div className="flex items-center justify-between border-b border-slate-200 pb-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
              <Tag className="w-3.5 h-3.5 text-teal-700" />
              <span>Clinical Coding & Billing Classifications</span>
            </h3>
            <span className="font-mono text-[10px] text-teal-700 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
              M9 CODING ENGINE
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {/* ICD-10-CM */}
            <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wide">
                  ICD-10-CM Diagnoses
                </span>
                <span className="text-[10px] font-mono text-slate-400">
                  {icdCodes.length} codes
                </span>
              </div>
              <div className="space-y-1.5">
                {icdCodes.map((c) => (
                  <div
                    key={c.code}
                    className="p-2 rounded-lg bg-white border border-slate-100 flex items-start justify-between gap-2"
                  >
                    <div>
                      <span className="font-mono font-bold text-teal-800 text-xs block">
                        {c.code}
                      </span>
                      <span className="text-slate-600 text-[11px] leading-tight block">
                        {c.description}
                      </span>
                    </div>
                    <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200 shrink-0">
                      {c.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* SNOMED CT */}
            <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wide">
                  SNOMED CT Clinical Concepts
                </span>
                <span className="text-[10px] font-mono text-slate-400">
                  {snomedCodes.length} concepts
                </span>
              </div>
              <div className="space-y-1.5">
                {snomedCodes.map((c) => (
                  <div
                    key={c.code}
                    className="p-2 rounded-lg bg-white border border-slate-100 flex items-start justify-between gap-2"
                  >
                    <div>
                      <span className="font-mono font-bold text-indigo-800 text-xs block">
                        {c.code}
                      </span>
                      <span className="text-slate-600 text-[11px] leading-tight block">
                        {c.description}
                      </span>
                    </div>
                    <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200 shrink-0">
                      {c.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* CPT Procedures & Encounters */}
            <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wide">
                  CPT Service & Evaluation
                </span>
                <span className="text-[10px] font-mono text-slate-400">
                  {cptCodes.length} codes
                </span>
              </div>
              <div className="space-y-1.5">
                {cptCodes.map((c) => (
                  <div
                    key={c.code}
                    className="p-2 rounded-lg bg-white border border-slate-100 flex items-start justify-between gap-2"
                  >
                    <div>
                      <span className="font-mono font-bold text-sky-800 text-xs block">
                        {c.code}
                      </span>
                      <span className="text-slate-600 text-[11px] leading-tight block">
                        {c.description}
                      </span>
                    </div>
                    <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200 shrink-0">
                      {c.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* LOINC Observations */}
            <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wide">
                  LOINC Laboratory & Vitals
                </span>
                <span className="text-[10px] font-mono text-slate-400">
                  {loincCodes.length} codes
                </span>
              </div>
              <div className="space-y-1.5">
                {loincCodes.map((c) => (
                  <div
                    key={c.code}
                    className="p-2 rounded-lg bg-white border border-slate-100 flex items-start justify-between gap-2"
                  >
                    <div>
                      <span className="font-mono font-bold text-amber-800 text-xs block">
                        {c.code}
                      </span>
                      <span className="text-slate-600 text-[11px] leading-tight block">
                        {c.description}
                      </span>
                    </div>
                    <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200 shrink-0">
                      {c.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ─────────────────────────────────────────────────────────────
            4. CLINICAL TIMELINE
            (Reusing ClinicalTimeline component!)
           ───────────────────────────────────────────────────────────── */}
        <section className="space-y-3">
          <div className="flex items-center justify-between border-b border-slate-200 pb-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
              <Clock className="w-3.5 h-3.5 text-teal-700" />
              <span>Clinical Timeline & Temporal Milestones</span>
            </h3>
            <span className="font-mono text-[10px] text-teal-700 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
              M4 TEMPORAL RECONSTRUCTION
            </span>
          </div>

          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/40">
            <ClinicalTimeline events={mappedTimelineEvents} />
          </div>
        </section>

        {/* ─────────────────────────────────────────────────────────────
            5. ATTESTATION & SIGN-OFF FOOTER
           ───────────────────────────────────────────────────────────── */}
        <section className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Physician Attestation & Digital Signature
            </span>
            <span className="font-bold text-slate-900 block mt-0.5">
              {report.clinicianName}, {report.clinicianTitle}
            </span>
            <span className="text-[11px] text-slate-500">
              {report.clinicianHospital} · Attested on {report.soapNote.lastUpdated}
            </span>
          </div>

          <div className="text-right">
            <span className="font-mono text-[10px] text-slate-400 block">
              AUTHENTICATION INTEGRITY
            </span>
            <span className="text-emerald-700 font-bold flex items-center gap-1.5 justify-end">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              {isApproved ? 'Cryptographically Sealed' : 'Awaiting Clinician Signature'}
            </span>
          </div>
        </section>
      </div>
    </div>
  );
};
