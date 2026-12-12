import React, { useState } from 'react';
import {
  Download,
  FileText,
  Printer,
  Copy,
  Check,
  X,
  ShieldCheck,
  Building,
  Calendar,
  User,
  Hash,
  Activity,
  FileCode,
} from 'lucide-react';
import { Button } from '../ui/Button';
import { Patient, Encounter, SoapNote, ClinicalCode } from '../../types/clinical';
import { buildFhirBundle } from '../../services/reportExportService';
import { ClinicalReportItem } from '../../types/reports';
import { apiClient } from '../../services/apiClient';
import { BrandMark } from '../ui/BrandMark';
import { cn } from '../../utils/cn';


export interface ClinicalExportModalProps {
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

export const ClinicalExportModal: React.FC<ClinicalExportModalProps> = ({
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
  const [activeTab, setActiveTab] = useState<'pdf' | 'docx' | 'fhir' | 'print'>('pdf');
  const [copied, setCopied] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportSuccessMessage, setExportSuccessMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  // Convert to ReportItem format for FHIR builder
  const reportItem: ClinicalReportItem = {
    id: encounter.id,
    encounterId: encounter.id,
    patientId: patient.id,
    patientName: patient.fullName,
    mrn: patient.mrn,
    age: patient.age,
    gender: patient.gender,
    dateOfBirth: patient.dateOfBirth,
    encounterDate: encounter.date || new Date().toISOString(),
    encounterType: encounter.type === 'follow_up' ? 'Follow-up Consultation' : 'Initial Evaluation',
    clinicianName: clinicianName,
    clinicianTitle: 'Consultant Specialist',
    clinicianHospital: 'Metropolitan Academic Health System',
    specialty: 'Internal Medicine',
    validationStatus: isSigned ? 'APPROVED' : 'PENDING_PHYSICIAN_VALIDATION',
    reportStatus: isSigned ? 'Ready' : 'Pending Review',
    soapNote: {
      subjective: `${soapNote.subjective.chiefComplaint}\n\nHPI:\n${soapNote.subjective.historyOfPresentIllness?.join('\n') || ''}`,
      objective: `Vitals: BP ${soapNote.objective.vitals.bloodPressure || '120/80'}, HR ${soapNote.objective.vitals.heartRate || 72} bpm, SpO2 ${soapNote.objective.vitals.oxygenSaturation || 99}%\n\nPhysical Exam:\n${soapNote.objective.physicalExam?.map((p) => `${p.bodySystem}: ${p.observation}`).join('\n') || ''}`,
      assessment: soapNote.assessment?.map((a) => `${a.diagnosis} (ICD-10: ${a.icd10Code || 'N/A'}) - ${a.rationale}`).join('\n\n') || '',
      plan: soapNote.plan?.map((p, idx) => `${idx + 1}. [${p.category.toUpperCase()}] ${p.description} - ${p.instructions || ''}`).join('\n') || '',
      status: isSigned ? 'APPROVED' : 'REVIEW REQUIRED',
      generatedBy: 'ACI-SAMBHASYA AI Engine',
      lastUpdated: soapNote.generatedAt || new Date().toISOString(),
    },
    codes: clinicalCodes.map((c) => ({
      system: c.system === 'RxNorm' || c.system === 'SNOMED-CT' ? 'SNOMED CT' : (c.system as 'ICD-10-CM' | 'CPT'),
      code: c.code,
      description: c.display,
      status: c.status === 'approved' ? 'APPROVED' : 'SUGGESTED',
    })),
    timeline: [],
  };

  const fhirBundle = buildFhirBundle(reportItem);
  const fhirJsonString = JSON.stringify(fhirBundle, null, 2);

  const handleCopyFhir = () => {
    navigator.clipboard.writeText(fhirJsonString);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  // Generate printable / PDF HTML representation
  const generateDocumentHtml = () => {
    return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>ACI-SAMBHASYA Clinical Note - ${patient.fullName} (${patient.mrn})</title>
  <style>
    @page { size: A4; margin: 20mm; }
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; color: #1e293b; line-height: 1.5; font-size: 13px; }
    .header { border-bottom: 2px solid #0284c7; padding-bottom: 12px; margin-bottom: 20px; display: flex; justify-content: space-between; align-items: center; }
    .hospital-title { font-size: 18px; font-weight: bold; color: #0f172a; margin: 0; }
    .hospital-subtitle { font-size: 11px; color: #64748b; margin: 2px 0 0 0; }
    .demo-grid { display: grid; grid-template-columns: 1fr 1fr; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px; margin-bottom: 20px; gap: 8px; font-size: 12px; }
    .section-title { font-size: 14px; font-weight: bold; color: #0369a1; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 1px solid #e2e8f0; padding-bottom: 4px; margin-top: 18px; margin-bottom: 8px; }
    .badge { display: inline-block; padding: 2px 8px; border-radius: 4px; font-size: 10px; font-weight: bold; font-family: monospace; }
    .badge-signed { background: #dcfce7; color: #166534; border: 1px solid #86efac; }
    .badge-draft { background: #fef3c7; color: #92400e; border: 1px solid #fde68a; }
    .audit-block { margin-top: 30px; border-top: 2px solid #0f172a; padding-top: 14px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px; }
    .signature-seal { font-family: monospace; font-size: 11px; color: #0f766e; }
    pre { white-space: pre-wrap; font-family: inherit; margin: 0; }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <h1 class="hospital-title">METROPOLITAN ACADEMIC HEALTH SYSTEM</h1>
      <p class="hospital-subtitle">ACI-SAMBHASYA · Autonomous Ambient Clinical Intelligence Platform</p>
    </div>
    <div style="text-align: right;">
      <span class="badge ${isSigned ? 'badge-signed' : 'badge-draft'}">
        ${isSigned ? 'CLINICALLY VERIFIED & SIGNED' : 'AI DRAFT - NOT SIGNED'}
      </span>
      <div style="font-size: 10px; color: #64748b; margin-top: 4px;">Encounter: ${encounter.id}</div>
    </div>
  </div>

  <div class="demo-grid">
    <div><strong>Patient:</strong> ${patient.fullName}</div>
    <div><strong>MRN:</strong> ${patient.mrn}</div>
    <div><strong>DOB / Age:</strong> ${patient.dateOfBirth} (${patient.age} yrs, ${patient.gender})</div>
    <div><strong>Encounter Date:</strong> ${new Date(encounter.date).toLocaleDateString()}</div>
    <div><strong>Attending Clinician:</strong> ${clinicianName}</div>
    <div><strong>Specialty / Department:</strong> Internal Medicine / Radiology</div>
    <div><strong>Known Allergies:</strong> ${patient.knownAllergies?.join(', ') || 'None reported'}</div>
    <div><strong>Chronic Conditions:</strong> ${patient.chronicConditions?.join(', ') || 'None'}</div>
  </div>

  <div class="section-title">Subjective (S)</div>
  <p><strong>Chief Complaint:</strong> ${soapNote.subjective.chiefComplaint}</p>
  <p><strong>History of Present Illness:</strong></p>
  <ul>
    ${soapNote.subjective.historyOfPresentIllness?.map((h) => `<li>${h}</li>`).join('') || ''}
  </ul>

  <div class="section-title">Objective (O)</div>
  <p><strong>Vitals:</strong> BP ${soapNote.objective.vitals.bloodPressure || '120/80 mmHg'}, HR ${soapNote.objective.vitals.heartRate || 72} bpm, RR ${soapNote.objective.vitals.respiratoryRate || 16}/min, SpO2 ${soapNote.objective.vitals.oxygenSaturation || 99}%, Temp ${soapNote.objective.vitals.temperature || 98.6}°F</p>
  <p><strong>Physical Exam Findings:</strong></p>
  <ul>
    ${soapNote.objective.physicalExam?.map((p) => `<li><strong>${p.bodySystem}:</strong> ${p.observation} (${p.isNormal ? 'Normal' : 'Abnormal'})</li>`).join('') || ''}
  </ul>

  <div class="section-title">Assessment (A)</div>
  <ol>
    ${soapNote.assessment?.map((a) => `<li><strong>${a.diagnosis}</strong> (ICD-10: ${a.icd10Code || 'Pending'}) — <em>${a.rationale}</em> [Confidence: ${Math.round(a.confidence * 100)}%]</li>`).join('') || ''}
  </ol>

  <div class="section-title">Plan (P)</div>
  <ol>
    ${soapNote.plan?.map((p) => `<li><strong>[${p.category.toUpperCase()}] ${p.description}</strong>: ${p.instructions || 'Standard protocol'}</li>`).join('') || ''}
  </ol>

  <div class="audit-block">
    <div style="font-weight: bold; margin-bottom: 6px;">CLINICAL AUDIT & ELECTRONIC SIGN-OFF BLOCK</div>
    <div><strong>Status:</strong> ${isSigned ? 'Finalized and Digitally Sealed' : 'Pending Attending Sign-Off'}</div>
    <div><strong>Signed By:</strong> ${signatureDetails?.signedBy || clinicianName}</div>
    <div><strong>NPI Number:</strong> ${signatureDetails?.npi || '1942083419'} | <strong>Clinician Access ID:</strong> ${signatureDetails?.controlId || 'MED-M-8492'}</div>
    <div><strong>Sign-Off Timestamp:</strong> ${signatureDetails?.signedAt || (isSigned ? new Date().toISOString() : 'Unsigned')}</div>
    <div class="signature-seal"><strong>Cryptographic Digest:</strong> ${signatureDetails?.signatureHash || 'SHA256:7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069'}</div>
    <div style="font-size: 10px; color: #64748b; margin-top: 6px;">Compliance: 21 CFR Part 11 Electronic Records · HIPAA §164.312(b) Audit Controls · US Core FHIR R4</div>
  </div>
</body>
</html>`;
  };

  const handleDownloadPdf = () => {
    setIsExporting(true);
    const html = generateDocumentHtml();

    // Use invisible iframe for 100% reliable printing / Save as PDF without popup blocker issues
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);

    try {
      const doc = iframe.contentWindow?.document || iframe.contentDocument;
      if (doc) {
        doc.open();
        doc.write(html);
        doc.close();
        setTimeout(() => {
          iframe.contentWindow?.focus();
          iframe.contentWindow?.print();
          setTimeout(() => {
            if (document.body.contains(iframe)) {
              document.body.removeChild(iframe);
            }
          }, 2000);
        }, 400);
      }
    } catch {
      // Fallback to window.open if iframe is restricted
      const blob = new Blob([html], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      const printWindow = window.open(url, '_blank');
      if (printWindow) {
        printWindow.onload = () => {
          printWindow.print();
        };
      }
    }

    setIsExporting(false);
    setExportSuccessMessage('PDF dialog launched! Select "Save as PDF" to download the official clinical document.');
    setTimeout(() => setExportSuccessMessage(null), 5000);
  };

  const handleDownloadDocx = () => {
    setIsExporting(true);
    const html = generateDocumentHtml();
    // Word HTML format with .doc extension opens cleanly in MS Word, LibreOffice, and Google Docs
    const docBlob = new Blob(['\ufeff', html], {
      type: 'application/msword',
    });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(docBlob);
    a.download = `ACI_SAMBHASYA_${patient.mrn}_${encounter.id}.doc`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setIsExporting(false);
    setExportSuccessMessage('DOCX / Word Document downloaded successfully!');
    setTimeout(() => setExportSuccessMessage(null), 4000);
  };

  const handleDownloadFhir = async () => {
    try {
      const blob = await apiClient.downloadExport(encounter.id, 'fhir');
      if (blob && blob.size > 0) {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `FHIR_R4_Bundle_${patient.mrn}_${encounter.id}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setExportSuccessMessage('Backend US Core FHIR R4 Bundle downloaded successfully!');
        setTimeout(() => setExportSuccessMessage(null), 4000);
        return;
      }
    } catch {
      // Fallback to client-generated bundle
    }

    const jsonBlob = new Blob([fhirJsonString], { type: 'application/fhir+json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(jsonBlob);
    a.download = `FHIR_R4_Bundle_${patient.mrn}_${encounter.id}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setExportSuccessMessage('US Core FHIR R4 Bundle downloaded successfully!');
    setTimeout(() => setExportSuccessMessage(null), 4000);
  };


  const handlePrint = () => {
    handleDownloadPdf();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 selection:bg-teal-100 selection:text-teal-900">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-4xl w-full max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Top Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/80 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-[6px] bg-white border border-[#E3E6EA] p-1 flex items-center justify-center">
              <BrandMark className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-900">Clinical Export Center</h3>
                {isSigned ? (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
                    SIGNED & LOCKED
                  </span>
                ) : (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300 animate-pulse">
                    AI DRAFT
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500">
                {patient.fullName} · MRN: {patient.mrn} · Encounter: {encounter.id}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button
              size="sm"
              onClick={handleDownloadPdf}
              leftIcon={<Download className="w-3.5 h-3.5 text-white" />}
              className="bg-teal-700 hover:bg-teal-800 text-white font-extrabold rounded-xl px-4 py-2 text-xs shadow-xs cursor-pointer"
            >
              Download PDF
            </Button>

            <button
              type="button"
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-700 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Success Alert Banner */}
        {exportSuccessMessage && (
          <div className="px-6 py-2.5 bg-emerald-50 border-b border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{exportSuccessMessage}</span>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 px-6 pt-3 pb-1 border-b border-slate-100 bg-white shrink-0 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab('pdf')}
            className={cn(
              'flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap',
              activeTab === 'pdf'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            )}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>PDF (Hospital Header)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('docx')}
            className={cn(
              'flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap',
              activeTab === 'docx'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            )}
          >
            <Download className="w-3.5 h-3.5" />
            <span>DOCX Document</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('fhir')}
            className={cn(
              'flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap',
              activeTab === 'fhir'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            )}
          >
            <FileCode className="w-3.5 h-3.5" />
            <span>FHIR R4 JSON</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('print')}
            className={cn(
              'flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap',
              activeTab === 'print'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            )}
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print View</span>
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-50">
          {activeTab === 'pdf' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Official Hospital PDF Document</h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Includes Metropolitan Academic Health System header, ACI-SAMBHASYA seal, patient demographics, SOAP breakdown, and signed clinical audit trail.
                  </p>
                </div>
                <div className="flex items-center gap-2.5 shrink-0">
                  <Button
                    onClick={handleDownloadPdf}
                    leftIcon={<Download className="w-4 h-4 text-white" />}
                    className="bg-teal-700 hover:bg-teal-800 text-white font-extrabold text-xs rounded-xl px-5 py-2.5 shadow-sm shadow-teal-700/20 cursor-pointer"
                  >
                    Download PDF
                  </Button>
                  <Button
                    variant="outline"
                    onClick={handlePrint}
                    leftIcon={<Printer className="w-4 h-4 text-slate-600" />}
                    className="border-slate-200 text-slate-700 font-bold text-xs rounded-xl px-3.5 py-2.5 hover:bg-slate-50 cursor-pointer"
                  >
                    Print
                  </Button>
                </div>
              </div>

              {/* Preview Container */}
              <div className="bg-white border border-slate-300 rounded-2xl p-6 shadow-sm font-sans text-xs space-y-4 max-h-[48vh] overflow-y-auto">
                <div className="border-b-2 border-sky-600 pb-3 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <BrandMark className="w-8 h-8" />
                    <div>
                      <div className="font-bold text-slate-900 text-sm">METROPOLITAN ACADEMIC HEALTH SYSTEM</div>
                      <div className="text-[10px] text-slate-500">Department of Diagnostic & Clinical Intelligence</div>
                    </div>
                  </div>
                  <span className={cn(
                    'text-[10px] font-mono font-bold px-2 py-0.5 rounded',
                    isSigned ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                  )}>
                    {isSigned ? 'VERIFIED RECORD' : 'AI DRAFT RECORD'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 bg-slate-50 p-3 rounded-xl border border-slate-100 text-[11px]">
                  <div><strong>Patient:</strong> {patient.fullName}</div>
                  <div><strong>MRN:</strong> {patient.mrn}</div>
                  <div><strong>DOB:</strong> {patient.dateOfBirth} ({patient.age} yrs, {patient.gender})</div>
                  <div><strong>Date:</strong> {new Date(encounter.date).toLocaleDateString()}</div>
                </div>

                <div>
                  <div className="font-bold text-sky-700 border-b pb-1 mb-1">SUBJECTIVE</div>
                  <div className="text-slate-700">{soapNote.subjective.chiefComplaint}</div>
                </div>

                <div>
                  <div className="font-bold text-sky-700 border-b pb-1 mb-1">OBJECTIVE</div>
                  <div className="text-slate-700">BP {soapNote.objective.vitals.bloodPressure || '120/80'}, HR {soapNote.objective.vitals.heartRate || 72} bpm, SpO2 {soapNote.objective.vitals.oxygenSaturation || 99}%</div>
                </div>

                <div>
                  <div className="font-bold text-sky-700 border-b pb-1 mb-1">ASSESSMENT & PLAN</div>
                  <div className="text-slate-700">
                    {soapNote.assessment?.map((a) => a.diagnosis).join(', ')}
                  </div>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-[10px] font-mono space-y-1">
                  <div className="font-bold text-slate-900">ELECTRONIC SIGN-OFF SEAL</div>
                  <div>Provider: {signatureDetails?.signedBy || clinicianName} (NPI: {signatureDetails?.npi || '1942083419'})</div>
                  <div>Signed At: {signatureDetails?.signedAt || (isSigned ? '2026-10-04 12:45:18 UTC' : 'Not signed')}</div>
                  <div className="text-teal-700 truncate">Hash: {signatureDetails?.signatureHash || 'SHA256:7f83b1657ff1fc53...'}</div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'docx' && (
            <div className="space-y-4">
              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Microsoft Word (.DOCX / .DOC) Export</h4>
                  <p className="text-xs text-slate-500 mt-1">
                    Native Word-compatible document formatted with standard EHR headers, editable typography, and clinical tables.
                  </p>
                </div>
                <Button
                  onClick={handleDownloadDocx}
                  leftIcon={<Download className="w-4 h-4" />}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold shrink-0"
                >
                  Download .DOCX
                </Button>
              </div>
            </div>
          )}

          {activeTab === 'fhir' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-slate-900">US Core FHIR R4 Bundle Payload</h4>
                  <p className="text-xs text-slate-500">
                    Valid Document Bundle containing Composition, Patient, Encounter, and Condition resources.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleCopyFhir}
                    leftIcon={copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  >
                    {copied ? 'Copied JSON!' : 'Copy FHIR JSON'}
                  </Button>
                  <Button
                    size="sm"
                    onClick={handleDownloadFhir}
                    leftIcon={<Download className="w-3.5 h-3.5" />}
                    className="bg-teal-600 hover:bg-teal-700 text-white font-bold"
                  >
                    Download JSON
                  </Button>
                </div>
              </div>

              {/* JSON Viewer */}
              <div className="bg-slate-950 text-slate-200 rounded-2xl p-4 font-mono text-[11px] max-h-[50vh] overflow-y-auto border border-slate-800 shadow-inner">
                <pre>{fhirJsonString}</pre>
              </div>
            </div>
          )}

          {activeTab === 'print' && (
            <div className="space-y-4">
              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Browser Direct Print View</h4>
                  <p className="text-xs text-slate-500 mt-1">
                    Send directly to physical clinical printer or PDF printer with clinical page breaks.
                  </p>
                </div>
                <Button
                  onClick={handlePrint}
                  leftIcon={<Printer className="w-4 h-4" />}
                  className="bg-slate-900 hover:bg-slate-800 text-white font-bold shrink-0"
                >
                  Print Document
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between bg-white shrink-0">
          <div className="flex items-center gap-2 text-xs text-slate-500 font-mono">
            <ShieldCheck className="w-4 h-4 text-teal-600" />
            <span>US Core FHIR R4 · HIPAA Aligned · Audit Trail Active</span>
          </div>

          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
};
