import React from 'react';
import { ArrowLeft, Download, Eye, FileText, ShieldCheck, Clock } from 'lucide-react';
import { PageHeader } from '../shell/PageHeader';
import { Button } from '../ui/Button';
import { ClinicalReportItem } from '../../types/reports';
import { ValidationBadge } from './ValidationBadge';

interface ReportHeaderProps {
  selectedReport?: ClinicalReportItem | null;
  onBackToList?: () => void;
  onBackToEncounter?: () => void;
  onExportClick?: () => void;
  activeViewMode?: 'preview' | 'export';
  onToggleViewMode?: (mode: 'preview' | 'export') => void;
}

export const ReportHeader: React.FC<ReportHeaderProps> = ({
  selectedReport,
  onBackToList,
  onBackToEncounter,
  onExportClick,
  activeViewMode = 'preview',
  onToggleViewMode,
}) => {
  if (!selectedReport) {
    return (
      <PageHeader
        title="Reports"
        subtitle="View, review and export finalized clinical documentation."
      />
    );
  }

  const isApproved = selectedReport.validationStatus === 'APPROVED';

  return (
    <div className="space-y-4">
      {/* Back navigation & main breadcrumb */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBackToList}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-teal-900 transition-colors cursor-pointer py-1"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Reports</span>
        </button>

        {onBackToEncounter && (
          <button
            type="button"
            onClick={onBackToEncounter}
            className="text-xs text-teal-800 hover:text-teal-950 font-semibold cursor-pointer"
          >
            Back to Encounter ({selectedReport.encounterId}) →
          </button>
        )}
      </div>

      {/* Detail Meta Card */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              {selectedReport.patientName}
            </h1>
            <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
              {selectedReport.mrn}
            </span>
            <ValidationBadge status={selectedReport.validationStatus} variant="detailed" />
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 pt-0.5">
            <span>
              Encounter Date:{' '}
              <strong className="text-slate-800 font-semibold">{selectedReport.encounterDate}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Specialty:{' '}
              <strong className="text-slate-800 font-semibold">{selectedReport.specialty}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Clinician:{' '}
              <strong className="text-slate-800 font-semibold">{selectedReport.clinicianName}</strong>
            </span>
          </div>
        </div>

        {/* Main Actions: View Report, Export, Back to Encounter */}
        <div className="flex items-center gap-2.5 shrink-0">
          {onToggleViewMode && (
            <div className="flex items-center p-1 bg-slate-100 rounded-xl border border-slate-200/70 text-xs">
              <button
                type="button"
                onClick={() => onToggleViewMode('preview')}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                  activeViewMode === 'preview'
                    ? 'bg-white text-slate-900 shadow-2xs font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>View Report</span>
              </button>
              <button
                type="button"
                onClick={() => onToggleViewMode('export')}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                  activeViewMode === 'export'
                    ? 'bg-white text-teal-900 shadow-2xs font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export</span>
              </button>
            </div>
          )}

          {onExportClick && (
            <Button
              variant="clinical-teal"
              size="sm"
              onClick={onExportClick}
              disabled={!isApproved}
              className="rounded-xl font-bold shadow-2xs"
              leftIcon={<Download className="w-3.5 h-3.5" />}
            >
              Export Documentation
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};
