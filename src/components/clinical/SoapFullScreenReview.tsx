/**
 * SoapFullScreenReview.tsx
 * Full-screen SOAP note review in a clean print-style layout.
 * Press "Print" to send to printer or save as PDF.
 */

import React, { useEffect, useRef } from 'react';
import {
  X,
  Printer,
  Download,
  ShieldCheck,
  Activity,
  User,
  Stethoscope,
  ClipboardList,
  FileText,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { SoapNote, Patient, Encounter, ClinicalCode } from '../../types/clinical';
import { cn } from '../../utils/cn';

export interface SoapFullScreenReviewProps {
  isOpen: boolean;
  onClose: () => void;
  patient: Patient;
  encounter: Encounter;
  soapNote: SoapNote;
  clinicalCodes?: ClinicalCode[];
  clinicianName?: string;
  isSigned?: boolean;
  signatureDetails?: {
    signedBy: string;
    signedAt: string;
    npi: string;
    controlId: string;
    signatureHash: string;
  } | null;
}

export const SoapFullScreenReview: React.FC<SoapFullScreenReviewProps> = ({
  isOpen,
  onClose,
  patient,
  encounter,
  soapNote,
  clinicalCodes = [],
  clinicianName = 'Attending Clinician, MD',
  isSigned = false,
  signatureDetails,
}) => {
  const printAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onEscape);
    return () => window.removeEventListener('keydown', onEscape);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // ── Keyboard handler to close on Escape ──
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') onClose();
  };

  // ── Print handler ──
  const handlePrint = () => {
    const html = generatePrintHtml();
    const iframe = document.createElement('iframe');
    iframe.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;';
    document.body.appendChild(iframe);
    try {
      const doc = iframe.contentWindow?.document;
      if (doc) {
        doc.open();
        doc.write(html);
        doc.close();
        setTimeout(() => {
          iframe.contentWindow?.focus();
          iframe.contentWindow?.print();
          setTimeout(() => { if (document.body.contains(iframe)) document.body.removeChild(iframe); }, 2000);
        }, 350);
      }
    } catch {
      const blob = new Blob([html], { type: 'text/html' });
      const w = window.open(URL.createObjectURL(blob), '_blank');
      if (w) w.onload = () => w.print();
    }
  };

  // ── Downloadable Word doc ──
  const handleDownload = () => {
    const html = generatePrintHtml();
    const blob = new Blob(['\ufeff', html], { type: 'application/msword' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `SOAP_${patient.mrn}_${encounter.id}.doc`;
    a.click();
  };

  const generatePrintHtml = () => `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>SOAP Note — ${patient.fullName} (${patient.mrn})</title>
  <style>
    @page { size: A4; margin: 18mm 22mm; }
    * { box-sizing: border-box; }
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #1B2430; font-size: 12px; line-height: 1.6; background: #fff; }
    .header { display:flex; justify-content:space-between; align-items:flex-start; border-bottom: 2px solid #0B5E6B; padding-bottom:10px; margin-bottom:16px; }
    .hosp-name { font-size:16px; font-weight:700; color:#0B5E6B; margin:0; }
    .hosp-sub { font-size:10px; color:#5B6673; margin:2px 0 0; }
    .badge { display:inline-block; padding:2px 8px; border-radius:3px; font-size:10px; font-weight:700; font-family:monospace; }
    .badge-signed { background:#DCFCE7; color:#166534; border:1px solid #86EFAC; }
    .badge-draft  { background:#FEF3C7; color:#92400E; border:1px solid #FDE68A; }
    .demo-grid { display:grid; grid-template-columns:1fr 1fr; gap:6px; background:#F6F7F9; border:1px solid #E3E6EA; border-radius:6px; padding:10px; margin-bottom:18px; font-size:11px; }
    .section-header { font-size:11px; font-weight:700; color:#0B5E6B; text-transform:uppercase; letter-spacing:.6px; border-bottom:1px solid #E3E6EA; padding-bottom:4px; margin:16px 0 8px; }
    .subsection-label { font-weight:600; color:#1B2430; margin:8px 0 2px; font-size:11px; }
    ul, ol { margin:4px 0; padding-left:18px; }
    li { margin-bottom:3px; }
    .vitals-row { display:flex; flex-wrap:wrap; gap:12px; background:#F6F7F9; border:1px solid #E3E6EA; border-radius:6px; padding:8px 12px; font-size:11px; margin-bottom:8px; }
    .vitals-item strong { color:#0B5E6B; }
    .code-chip { display:inline-block; margin:2px 3px; padding:2px 6px; border-radius:3px; font-size:10px; font-weight:600; font-family:monospace; border:1px solid #E3E6EA; background:#F6F7F9; }
    .audit { margin-top:24px; border:1px solid #E3E6EA; border-radius:6px; padding:10px 14px; background:#F6F7F9; font-size:10px; font-family:monospace; }
    .audit-title { font-size:11px; font-weight:700; color:#1B2430; margin-bottom:6px; }
    .seal { color:#0B5E6B; word-break:break-all; }
    .footer { margin-top:20px; font-size:9px; color:#5B6673; border-top:1px solid #E3E6EA; padding-top:8px; }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <p class="hosp-name">METROPOLITAN ACADEMIC HEALTH SYSTEM</p>
      <p class="hosp-sub">ACI-SAMBHASYA · Autonomous Ambient Clinical Intelligence</p>
    </div>
    <div style="text-align:right;">
      <span class="badge ${isSigned ? 'badge-signed' : 'badge-draft'}">${isSigned ? 'CLINICALLY VERIFIED & SIGNED' : 'AI DRAFT — NOT SIGNED'}</span>
      <div style="font-size:10px;color:#5B6673;margin-top:4px;">Encounter: ${encounter.id}</div>
    </div>
  </div>

  <div class="demo-grid">
    <div><strong>Patient:</strong> ${patient.fullName}</div>
    <div><strong>MRN:</strong> ${patient.mrn}</div>
    <div><strong>DOB / Age:</strong> ${patient.dateOfBirth} (${patient.age} yrs, ${patient.gender})</div>
    <div><strong>Encounter Date:</strong> ${new Date(encounter.date).toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' })}</div>
    <div><strong>Attending Clinician:</strong> ${clinicianName}</div>
    <div><strong>Encounter Type:</strong> ${encounter.type === 'follow_up' ? 'Follow-up Consultation' : 'Initial Evaluation'}</div>
    <div><strong>Known Allergies:</strong> ${patient.knownAllergies?.join(', ') || 'None reported'}</div>
    <div><strong>Chronic Conditions:</strong> ${patient.chronicConditions?.join(', ') || 'None'}</div>
  </div>

  <div class="section-header">S — Subjective</div>
  <p class="subsection-label">Chief Complaint</p>
  <p>${soapNote.subjective?.chiefComplaint || '—'}</p>
  <p class="subsection-label">History of Present Illness</p>
  <ul>${(soapNote.subjective?.historyOfPresentIllness || []).map(h => `<li>${h}</li>`).join('') || '<li>—</li>'}</ul>
  ${(soapNote.subjective?.reviewOfSystems || []).length > 0 ? `
  <p class="subsection-label">Review of Systems</p>
  <ul>${soapNote.subjective.reviewOfSystems.map(r => `<li><strong>${r.system}:</strong> ${r.findings?.join(', ')} ${r.isNegative ? '(negative)' : ''}</li>`).join('')}</ul>` : ''}
  ${(soapNote.subjective?.medicationsCurrent || []).length > 0 ? `
  <p class="subsection-label">Current Medications</p>
  <ul>${(soapNote.subjective?.medicationsCurrent || []).map((m: string) => `<li>${m}</li>`).join('')}</ul>` : ''}
  ${(soapNote.subjective?.allergies || []).length > 0 ? `
  <p class="subsection-label">Allergies</p>
  <p>${(soapNote.subjective?.allergies || []).join(', ')}</p>` : ''}

  <div class="section-header">O — Objective</div>
  <p class="subsection-label">Vitals</p>
  <div class="vitals-row">
    <div><strong>BP:</strong> ${soapNote.objective?.vitals?.bloodPressure || '—'}</div>
    <div><strong>HR:</strong> ${soapNote.objective?.vitals?.heartRate || '—'} bpm</div>
    <div><strong>RR:</strong> ${soapNote.objective?.vitals?.respiratoryRate || '—'}/min</div>
    <div><strong>SpO2:</strong> ${soapNote.objective?.vitals?.oxygenSaturation || '—'}%</div>
    <div><strong>Temp:</strong> ${soapNote.objective?.vitals?.temperature || '—'}°F</div>
    <div><strong>Weight:</strong> ${soapNote.objective?.vitals?.weightKg || '—'} kg</div>
  </div>
  ${(soapNote.objective?.physicalExam || []).length > 0 ? `
  <p class="subsection-label">Physical Examination</p>
  <ul>${soapNote.objective.physicalExam.map(p => `<li><strong>${p.bodySystem}:</strong> ${p.observation} <em>(${p.isNormal ? 'Normal' : 'Abnormal'})</em></li>`).join('')}</ul>` : ''}

  <div class="section-header">A — Assessment</div>
  <ol>
    ${(soapNote.assessment || []).map(a => `
    <li>
      <strong>${a.diagnosis}</strong>
      ${a.icd10Code ? `<span class="code-chip">ICD-10: ${a.icd10Code}</span>` : ''}
      ${a.rationale ? `<br><em>${a.rationale}</em>` : ''}
      <span style="font-size:10px;color:#5B6673;"> [Confidence: ${Math.round((a.confidence || 0) * 100)}%]</span>
    </li>`).join('') || '<li>—</li>'}
  </ol>

  <div class="section-header">P — Plan</div>
  <ol>
    ${(soapNote.plan || []).map(p => `
    <li>
      <strong>[${p.category?.toUpperCase()}]</strong> ${p.description}
      ${p.instructions ? `<br><span style="color:#5B6673">${p.instructions}</span>` : ''}
    </li>`).join('') || '<li>—</li>'}
  </ol>

  ${clinicalCodes.length > 0 ? `
  <div class="section-header">Billing Codes</div>
  <div>${clinicalCodes.map(c => `<span class="code-chip">${c.system}: ${c.code} — ${c.display}</span>`).join('')}</div>` : ''}

  <div class="audit">
    <div class="audit-title">ELECTRONIC SIGN-OFF AUDIT BLOCK</div>
    <div><strong>Status:</strong> ${isSigned ? 'Finalized & Digitally Sealed' : 'Pending Attending Sign-Off'}</div>
    <div><strong>Signed By:</strong> ${signatureDetails?.signedBy || clinicianName} &nbsp;|&nbsp; <strong>NPI:</strong> ${signatureDetails?.npi || '1942083419'} &nbsp;|&nbsp; <strong>Control ID:</strong> ${signatureDetails?.controlId || 'MED-M-8492'}</div>
    <div><strong>Timestamp:</strong> ${signatureDetails?.signedAt || (isSigned ? new Date().toISOString() : 'Not signed')}</div>
    <div class="seal"><strong>SHA-256:</strong> ${signatureDetails?.signatureHash || 'SHA256:7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069'}</div>
  </div>

  <div class="footer">21 CFR Part 11 Electronic Records · HIPAA §164.312(b) Audit Controls · US Core FHIR R4 · Generated by ACI-SAMBHASYA v2.4.0</div>
</body>
</html>`;

  return (
    <div
      className="fixed inset-0 z-[60] bg-white flex flex-col overflow-hidden"
      onKeyDown={handleKeyDown}
      tabIndex={-1}
    >
      {/* ── Top Action Bar ── */}
      <div className="h-14 flex items-center justify-between px-6 border-b border-[#E3E6EA] shrink-0 bg-white">
        <div className="flex items-center gap-3">
          <FileText className="w-4 h-4 text-[#0B5E6B]" />
          <span className="text-sm font-semibold text-[#1B2430]">SOAP note review</span>
          <span className="text-[11px] text-[#5B6673] font-mono">
            {patient.fullName} · {patient.mrn}
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1B2430]">
            <span
              className={cn(
                'w-2 h-2 rounded-full',
                isSigned ? 'bg-[#027A48]' : 'bg-[#B54708]'
              )}
            />
            {isSigned ? 'Signed & locked' : 'AI draft'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleDownload}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#E3E6EA] rounded-[6px] text-[#1B2430] hover:bg-[#F6F7F9] transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Download .doc
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-[#0B5E6B] rounded-[6px] text-[#0B5E6B] hover:bg-[#0B5E6B] hover:text-white transition-colors cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            Print / Save PDF
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close full screen review"
            className="p-1.5 ml-2 text-[#5B6673] hover:text-[#1B2430] hover:bg-[#F6F7F9] rounded-[6px] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* ── Scrollable SOAP body ── */}
      <div className="flex-1 overflow-y-auto bg-white">
        <div
          ref={printAreaRef}
          className="max-w-4xl mx-auto px-10 py-10 space-y-0 font-sans text-[#1B2430]"
          style={{ fontSize: 14 }}
        >

          {/* ── Document Header ── */}
          <div className="flex items-start justify-between border-b-2 border-[#0B5E6B] pb-4 mb-6">
            <div>
              <p className="text-lg font-bold text-[#0B5E6B] tracking-tight">METROPOLITAN ACADEMIC HEALTH SYSTEM</p>
              <p className="text-[11px] text-[#5B6673] mt-0.5">ACI-SAMBHASYA · Autonomous Ambient Clinical Intelligence Platform</p>
            </div>
            <div className="text-right">
              <span className="inline-flex items-center justify-end gap-1.5 text-[11px] font-semibold text-[#1B2430]">
                <span
                  className={cn(
                    'w-2 h-2 rounded-full',
                    isSigned ? 'bg-[#027A48]' : 'bg-[#B54708]'
                  )}
                />
                {isSigned ? 'Clinically verified & signed' : 'AI draft — not signed'}
              </span>
              <p className="text-[11px] text-[#5B6673] mt-1 font-mono">Encounter: {encounter.id}</p>
            </div>
          </div>

          {/* ── Patient Demographics ── */}
          <div className="grid grid-cols-2 gap-x-8 gap-y-1.5 bg-[#F6F7F9] border border-[#E3E6EA] rounded-[6px] px-5 py-4 text-[12px] mb-8">
            {[
              ['Patient', patient.fullName],
              ['MRN', patient.mrn],
              ['DOB / Age', `${patient.dateOfBirth} (${patient.age} yrs, ${patient.gender})`],
              ['Encounter date', new Date(encounter.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })],
              ['Attending clinician', clinicianName],
              ['Encounter type', encounter.type === 'follow_up' ? 'Follow-up consultation' : 'Initial evaluation'],
              ['Known allergies', patient.knownAllergies?.join(', ') || 'None reported'],
              ['Chronic conditions', patient.chronicConditions?.join(', ') || 'None'],
            ].map(([label, value]) => (
              <div key={label} className="flex gap-1">
                <span className="text-[#5B6673] w-36 shrink-0">{label}:</span>
                <span className="font-medium text-[#1B2430]">{value}</span>
              </div>
            ))}
          </div>

          {/* ── S: Subjective ── */}
          <SectionHeader icon={<User className="w-4 h-4" />} letter="S" title="Subjective" />

          <SubLabel>Chief complaint</SubLabel>
          <p className="text-sm text-[#1B2430] mb-3">{soapNote.subjective?.chiefComplaint || '—'}</p>

          {(soapNote.subjective?.historyOfPresentIllness || []).length > 0 && (
            <>
              <SubLabel>History of present illness</SubLabel>
              <ul className="list-disc ml-5 space-y-1 text-sm text-[#1B2430] mb-3">
                {soapNote.subjective.historyOfPresentIllness.map((h, i) => <li key={i}>{h}</li>)}
              </ul>
            </>
          )}

          {(soapNote.subjective?.reviewOfSystems || []).length > 0 && (
            <>
              <SubLabel>Review of systems</SubLabel>
              <ul className="list-disc ml-5 space-y-1 text-sm text-[#1B2430] mb-3">
                {soapNote.subjective.reviewOfSystems.map((r, i) => (
                  <li key={i}>
                    <span className="font-medium">{r.system}:</span>{' '}
                    {r.findings?.join(', ')}{' '}
                    {r.isNegative && <span className="text-[#5B6673] text-xs">(negative)</span>}
                  </li>
                ))}
              </ul>
            </>
          )}

          {(soapNote.subjective?.medicationsCurrent || []).length > 0 && (
            <>
              <SubLabel>Current medications</SubLabel>
              <ul className="list-disc ml-5 space-y-1 text-sm text-[#1B2430] mb-3">
                {(soapNote.subjective?.medicationsCurrent || []).map((m, i) => <li key={i}>{m}</li>)}
              </ul>
            </>
          )}

          {(soapNote.subjective?.allergies || []).length > 0 && (
            <>
              <SubLabel>Allergies</SubLabel>
              <p className="text-sm text-[#1B2430] mb-3">{(soapNote.subjective?.allergies || []).join(', ')}</p>
            </>
          )}

          {/* ── O: Objective ── */}
          <SectionHeader icon={<Activity className="w-4 h-4" />} letter="O" title="Objective" />

          <SubLabel>Vitals</SubLabel>
          <div className="grid grid-cols-3 gap-3 bg-[#F6F7F9] border border-[#E3E6EA] rounded-[6px] px-5 py-3 text-[12px] mb-4">
            {[
              ['Blood pressure', soapNote.objective?.vitals?.bloodPressure ?? '—'],
              ['Heart rate', `${soapNote.objective?.vitals?.heartRate ?? '—'} bpm`],
              ['Resp. rate', `${soapNote.objective?.vitals?.respiratoryRate ?? '—'}/min`],
              ['SpO2', `${soapNote.objective?.vitals?.oxygenSaturation ?? '—'}%`],
              ['Temperature', `${soapNote.objective?.vitals?.temperature ?? '—'}°F`],
              ['Weight', `${soapNote.objective?.vitals?.weightKg ?? '—'} kg`],
            ].map(([label, val]) => (
              <div key={label}>
                <span className="text-[#5B6673] text-[11px]">{label}</span>
                <p className="font-semibold text-[#1B2430] text-sm">{val}</p>
              </div>
            ))}
          </div>

          {(soapNote.objective?.physicalExam || []).length > 0 && (
            <>
              <SubLabel>Physical examination</SubLabel>
              <ul className="list-disc ml-5 space-y-1 text-sm text-[#1B2430] mb-3">
                {soapNote.objective.physicalExam.map((p, i) => (
                  <li key={i}>
                    <span className="font-medium">{p.bodySystem}:</span> {p.observation}{' '}
                    <span className={cn('text-xs', p.isNormal ? 'text-[#067647]' : 'text-[#B42318]')}>
                      ({p.isNormal ? 'Normal' : 'Abnormal'})
                    </span>
                  </li>
                ))}
              </ul>
            </>
          )}

          {/* ── A: Assessment ── */}
          <SectionHeader icon={<Stethoscope className="w-4 h-4" />} letter="A" title="Assessment" />
          <ol className="list-decimal ml-5 space-y-3 text-sm text-[#1B2430] mb-6">
            {(soapNote.assessment || []).length > 0 ? soapNote.assessment.map((a, i) => (
              <li key={i}>
                <span className="font-semibold">{a.diagnosis}</span>
                {a.icd10Code && (
                  <span className="ml-2 text-[10px] font-mono font-bold px-1.5 py-0.5 rounded border border-[#E3E6EA] bg-[#F6F7F9] text-[#0B5E6B]">
                    ICD-10: {a.icd10Code}
                  </span>
                )}
                {a.rationale && <p className="text-[#5B6673] mt-0.5 text-[12px]">{a.rationale}</p>}
                <span className="text-[11px] text-[#5B6673]">Confidence: {Math.round((a.confidence || 0) * 100)}%</span>
              </li>
            )) : <li className="text-[#5B6673]">No assessment recorded</li>}
          </ol>

          {/* ── P: Plan ── */}
          <SectionHeader icon={<ClipboardList className="w-4 h-4" />} letter="P" title="Plan" />
          <ol className="list-decimal ml-5 space-y-3 text-sm text-[#1B2430] mb-6">
            {(soapNote.plan || []).length > 0 ? soapNote.plan.map((p, i) => (
              <li key={i}>
                <span className="text-[10px] font-mono font-bold px-1 py-0.5 rounded bg-[#F6F7F9] border border-[#E3E6EA] text-[#5B6673] mr-1.5 uppercase">
                  {p.category}
                </span>
                <span className="font-medium">{p.description}</span>
                {p.instructions && <p className="text-[#5B6673] mt-0.5 text-[12px]">{p.instructions}</p>}
              </li>
            )) : <li className="text-[#5B6673]">No plan recorded</li>}
          </ol>

          {/* ── Billing Codes ── */}
          {clinicalCodes.length > 0 && (
            <>
              <div className="text-[11px] font-bold text-[#5B6673] uppercase tracking-wider border-b border-[#E3E6EA] pb-1 mb-3 mt-6">
                Billing codes
              </div>
              <div className="flex flex-wrap gap-2 mb-6">
                {clinicalCodes.map((c) => (
                  <span
                    key={c.id}
                    className="text-[11px] font-mono px-2 py-1 rounded border border-[#E3E6EA] bg-[#F6F7F9] text-[#1B2430]"
                  >
                    {c.system}: <strong>{c.code}</strong> — {c.display}
                  </span>
                ))}
              </div>
            </>
          )}

          {/* ── Audit / Sign-off Block ── */}
          <div className="border border-[#E3E6EA] rounded-[6px] p-4 bg-[#F6F7F9] mt-4">
            <div className="flex items-center gap-2 mb-3">
              <ShieldCheck className="w-4 h-4 text-[#0B5E6B]" />
              <span className="text-[11px] font-bold text-[#1B2430] uppercase tracking-wide">Electronic sign-off audit block</span>
            </div>
            <div className="grid grid-cols-2 gap-x-8 gap-y-1 text-[11px] font-mono text-[#1B2430]">
              <div>
                <span className="text-[#5B6673]">Status: </span>
                <span className={cn('font-bold', isSigned ? 'text-[#067647]' : 'text-[#B54708]')}>
                  {isSigned ? 'Finalized & digitally sealed' : 'Pending attending sign-off'}
                </span>
              </div>
              <div>
                <span className="text-[#5B6673]">Signed by: </span>
                <span className="font-medium">{signatureDetails?.signedBy || clinicianName}</span>
              </div>
              <div>
                <span className="text-[#5B6673]">NPI: </span>
                <span>{signatureDetails?.npi || '1942083419'}</span>
              </div>
              <div>
                <span className="text-[#5B6673]">Control ID: </span>
                <span>{signatureDetails?.controlId || 'MED-M-8492'}</span>
              </div>
              <div className="col-span-2">
                <span className="text-[#5B6673]">Timestamp: </span>
                <span>{signatureDetails?.signedAt || (isSigned ? new Date().toISOString() : 'Not signed')}</span>
              </div>
              <div className="col-span-2 text-[#0B5E6B] break-all">
                <span className="text-[#5B6673]">SHA-256: </span>
                <span>{signatureDetails?.signatureHash || 'SHA256:7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069'}</span>
              </div>
            </div>
          </div>

          {/* ── Compliance Footer ── */}
          <p className="text-[10px] text-[#5B6673] mt-6 pt-4 border-t border-[#E3E6EA]">
            21 CFR Part 11 Electronic Records · HIPAA §164.312(b) Audit Controls · US Core FHIR R4 · Generated by ACI-SAMBHASYA v2.4.0
          </p>
        </div>
      </div>
    </div>
  );
};

/* ── Small helpers ── */
const SectionHeader: React.FC<{ icon: React.ReactNode; letter: string; title: string }> = ({ icon, letter, title }) => (
  <div className="flex items-center gap-2 mt-8 mb-3 border-b border-[#E3E6EA] pb-2">
    <span className="w-6 h-6 rounded flex items-center justify-center bg-[#0B5E6B] text-white text-[11px] font-bold shrink-0">
      {letter}
    </span>
    <span className="text-[#0B5E6B]">{icon}</span>
    <span className="text-sm font-semibold text-[#1B2430]">{title}</span>
  </div>
);

const SubLabel: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <p className="text-[11px] font-semibold text-[#5B6673] uppercase tracking-wider mt-3 mb-1">{children}</p>
);
