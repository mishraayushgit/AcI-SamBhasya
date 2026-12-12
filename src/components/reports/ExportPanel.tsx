import React, { useState } from 'react';
import {
  FileText,
  FileDown,
  FileCode,
  Download,
  AlertTriangle,
  ShieldCheck,
  CheckCircle2,
  Loader2,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';
import { Button } from '../ui/Button';
import { ClinicalReportItem, ExportFormat, ExportStep } from '../../types/reports';
import { ExportStatus, ExportStatusKind } from './ExportStatus';
import { FHIRViewer } from './FHIRViewer';
import {
  executeDocumentExport,
  triggerBrowserDownload,
  buildFhirBundle,
} from '../../services/reportExportService';
import { useRouter } from '../../context/RouterContext';
import { cn } from '../../utils/cn';

interface ExportPanelProps {
  report: ClinicalReportItem;
  className?: string;
}

export const ExportPanel: React.FC<ExportPanelProps> = ({ report, className }) => {
  const { navigate } = useRouter();

  const isApproved = report.validationStatus === 'APPROVED';

  // Export states per format
  const [activeExportFormat, setActiveExportFormat] = useState<ExportFormat | null>(null);
  const [currentStepText, setCurrentStepText] = useState<string>('');
  const [pdfStatus, setPdfStatus] = useState<ExportStatusKind>('READY');
  const [docxStatus, setDocxStatus] = useState<ExportStatusKind>('READY');
  const [fhirStatus, setFhirStatus] = useState<ExportStatusKind>('READY');

  // FHIR Modal / Viewer state
  const [showFhirPreview, setShowFhirPreview] = useState(false);
  const [fhirBundle, setFhirBundle] = useState<Record<string, unknown> | null>(null);

  const handleExport = async (format: ExportFormat) => {
    if (!isApproved) return;

    if (format === 'fhir') {
      const bundle = buildFhirBundle(report);
      setFhirBundle(bundle);
      setShowFhirPreview(true);
      setFhirStatus('COMPLETED');
      return;
    }

    setActiveExportFormat(format);
    if (format === 'pdf') setPdfStatus('GENERATING');
    if (format === 'docx') setDocxStatus('GENERATING');

    try {
      const { blob, filename } = await executeDocumentExport(report, format, (step) => {
        if (step === 'preparing') {
          setCurrentStepText(`Preparing ${format.toUpperCase()}...`);
        } else if (step === 'generating') {
          setCurrentStepText(`Generating document...`);
        } else if (step === 'ready') {
          setCurrentStepText(`Download ready`);
        }
      });

      // Browser download trigger
      triggerBrowserDownload(blob, filename);

      if (format === 'pdf') setPdfStatus('COMPLETED');
      if (format === 'docx') setDocxStatus('COMPLETED');

      setTimeout(() => {
        setActiveExportFormat(null);
        setCurrentStepText('');
      }, 1500);
    } catch (err) {
      if (format === 'pdf') setPdfStatus('FAILED');
      if (format === 'docx') setDocxStatus('FAILED');
      setActiveExportFormat(null);
      setCurrentStepText('');
    }
  };

  return (
    <div className={cn('bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden', className)}>
      {/* Panel Header */}
      <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <span>Export Clinical Documentation</span>
            <span className="font-mono text-[10px] text-teal-800 bg-teal-50 px-2 py-0.5 rounded border border-teal-200/60 font-semibold">
              M12 EXPORT ENGINE
            </span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Serialize encounter data into hospital-compliant delivery packages and interoperability bundles.
          </p>
        </div>

        {/* Validation Status Indicator */}
        <div>
          {isApproved ? (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Validated clinical document</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>Clinical review is still pending</span>
            </div>
          )}
        </div>
      </div>

      {/* Validation Rule Notice if pending */}
      {!isApproved && (
        <div className="px-6 py-3.5 bg-amber-50/70 border-b border-amber-200/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-amber-900">
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold block">Clinical review is still pending.</span>
              <span className="text-amber-800 text-[11px]">
                This encounter has not been signed off by the attending clinician. Export actions require physician verification.
              </span>
            </div>
          </div>
          <Button
            size="sm"
            variant="clinical-teal"
            onClick={() => navigate('/app/validation')}
            className="rounded-xl shrink-0 font-bold shadow-2xs"
            rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
          >
            Review & Validate
          </Button>
        </div>
      )}

      {/* Progress Notification Banner during generation */}
      {activeExportFormat && currentStepText && (
        <div className="px-6 py-2.5 bg-teal-50 border-b border-teal-100 flex items-center justify-between text-xs text-teal-900 animate-fadeIn">
          <div className="flex items-center gap-2">
            <Loader2 className="w-3.5 h-3.5 animate-spin text-teal-700" />
            <span className="font-semibold">{currentStepText}</span>
          </div>
          <span className="text-[11px] font-mono text-teal-700">
            {activeExportFormat.toUpperCase()} DOWNLOAD INITIATED
          </span>
        </div>
      )}

      {/* Format Options Grid */}
      <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* 1. PDF */}
        <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/40 hover:bg-slate-50 hover:border-slate-300 transition-all flex flex-col justify-between space-y-3">
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-700 flex items-center justify-center font-bold">
                <FileText className="w-4 h-4" />
              </div>
              <ExportStatus format="PDF" status={pdfStatus} />
            </div>
            <h3 className="text-sm font-bold text-slate-900">PDF</h3>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              Formatted clinical report for viewing and sharing.
            </p>
          </div>

          <Button
            variant="outline"
            size="sm"
            disabled={!isApproved || activeExportFormat === 'pdf'}
            onClick={() => handleExport('pdf')}
            className={cn(
              'w-full rounded-xl text-xs font-semibold py-2 transition-all',
              isApproved
                ? 'border-slate-300 hover:border-teal-400 hover:bg-teal-50/30 text-slate-800'
                : 'opacity-50 cursor-not-allowed'
            )}
            leftIcon={<Download className="w-3.5 h-3.5" />}
          >
            {activeExportFormat === 'pdf' ? 'Preparing...' : 'Export PDF'}
          </Button>
        </div>

        {/* 2. DOCX */}
        <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/40 hover:bg-slate-50 hover:border-slate-300 transition-all flex flex-col justify-between space-y-3">
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center font-bold">
                <FileDown className="w-4 h-4" />
              </div>
              <ExportStatus format="DOCX" status={docxStatus} />
            </div>
            <h3 className="text-sm font-bold text-slate-900">DOCX</h3>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              Editable clinical documentation.
            </p>
          </div>

          <Button
            variant="outline"
            size="sm"
            disabled={!isApproved || activeExportFormat === 'docx'}
            onClick={() => handleExport('docx')}
            className={cn(
              'w-full rounded-xl text-xs font-semibold py-2 transition-all',
              isApproved
                ? 'border-slate-300 hover:border-teal-400 hover:bg-teal-50/30 text-slate-800'
                : 'opacity-50 cursor-not-allowed'
            )}
            leftIcon={<Download className="w-3.5 h-3.5" />}
          >
            {activeExportFormat === 'docx' ? 'Preparing...' : 'Export DOCX'}
          </Button>
        </div>

        {/* 3. FHIR R4 */}
        <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/40 hover:bg-slate-50 hover:border-slate-300 transition-all flex flex-col justify-between space-y-3">
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-800 flex items-center justify-center font-bold">
                <FileCode className="w-4 h-4" />
              </div>
              <ExportStatus format="FHIR R4" status={fhirStatus} />
            </div>
            <h3 className="text-sm font-bold text-slate-900">FHIR R4</h3>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              Structured interoperability bundle.
            </p>
          </div>

          <Button
            variant="clinical-teal"
            size="sm"
            disabled={!isApproved}
            onClick={() => handleExport('fhir')}
            className={cn(
              'w-full rounded-xl text-xs font-semibold py-2 transition-all shadow-2xs',
              isApproved ? '' : 'opacity-50 cursor-not-allowed'
            )}
            leftIcon={<FileCode className="w-3.5 h-3.5" />}
          >
            Export FHIR R4
          </Button>
        </div>
      </div>

      {/* FHIR Structured JSON Modal / Preview */}
      {showFhirPreview && fhirBundle && (
        <div className="p-6 border-t border-slate-100 bg-slate-900/5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-900">Structured FHIR R4 Payload</span>
              <span className="text-[10px] text-teal-700 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
                JSON Preview Active
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowFhirPreview(false)}
              className="text-xs text-slate-500 hover:text-slate-800 font-medium cursor-pointer"
            >
              Collapse Viewer
            </button>
          </div>
          <FHIRViewer
            bundle={fhirBundle}
            filename={`ACI_SAMBHASYA_FHIR_Bundle_${report.mrn}_${report.encounterId.replace('#', '')}.json`}
          />
        </div>
      )}
    </div>
  );
};
