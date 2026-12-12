import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  FileText,
  ShieldCheck,
  Download,
  Activity,
  Layers,
  Sparkles,
  ArrowRight,
  Clock,
  Eye,
} from 'lucide-react';
import { useRouter } from '../../context/RouterContext';
import { useClinicalState } from '../../context/ClinicalStateContext';
import {
  ClinicalReportItem,
  ReportFiltersState,
  ExportFormat,
} from '../../types/reports';
import { INITIAL_CLINICAL_REPORTS } from '../../data/clinicalReportsStore';
import { ReportHeader } from '../../components/reports/ReportHeader';
import { ReportFilters } from '../../components/reports/ReportFilters';
import { ReportTable } from '../../components/reports/ReportTable';
import { ReportPreview } from '../../components/reports/ReportPreview';
import { ExportPanel } from '../../components/reports/ExportPanel';
import { EmptyState } from '../../components/reports/EmptyState';
import { ErrorState } from '../../components/reports/ErrorState';
import { LoadingState } from '../../components/reports/LoadingState';
import { DoctorChartsSection, AdminChartsSection } from '../../components/dashboard/DashboardChartsLayer';

export const ReportsPlaceholderView: React.FC = () => {
  const { navigate } = useRouter();
  const { setCurrentPatient } = useClinicalState();

  const [reports, setReports] = useState<ClinicalReportItem[]>(INITIAL_CLINICAL_REPORTS);
  const [selectedReport, setSelectedReport] = useState<ClinicalReportItem | null>(null);
  const [detailTab, setDetailTab] = useState<'preview' | 'export'>('preview');
  const [isLoading, setIsLoading] = useState(false);
  const [hasError, setHasError] = useState(false);

  // Filter state
  const [filters, setFilters] = useState<ReportFiltersState>({
    search: '',
    dateRange: 'ALL',
    specialty: 'ALL',
    status: 'ALL',
    patientId: 'ALL',
  });

  // Patient Options for filter
  const patientOptions = useMemo(() => {
    const map = new Map<string, { id: string; name: string; mrn: string }>();
    reports.forEach((r) => {
      if (!map.has(r.patientId)) {
        map.set(r.patientId, { id: r.patientId, name: r.patientName, mrn: r.mrn });
      }
    });
    return Array.from(map.values());
  }, [reports]);

  // Filtered reports
  const filteredReports = useMemo(() => {
    return reports.filter((rep) => {
      // 1. Text Search across patient, MRN, encounter, diagnosis
      if (filters.search.trim()) {
        const q = filters.search.toLowerCase();
        const matchesPatient = rep.patientName.toLowerCase().includes(q);
        const matchesMrn = rep.mrn.toLowerCase().includes(q);
        const matchesEnc = rep.encounterId.toLowerCase().includes(q);
        const matchesSpecialty = rep.specialty.toLowerCase().includes(q);
        const matchesAssessment = rep.soapNote.assessment.toLowerCase().includes(q);

        if (!matchesPatient && !matchesMrn && !matchesEnc && !matchesSpecialty && !matchesAssessment) {
          return false;
        }
      }

      // 2. Specialty Filter
      if (filters.specialty !== 'ALL' && rep.specialty !== filters.specialty) {
        return false;
      }

      // 3. Validation Status Filter
      if (filters.status !== 'ALL' && rep.validationStatus !== filters.status) {
        return false;
      }

      // 4. Patient Filter
      if (filters.patientId !== 'ALL' && rep.patientId !== filters.patientId) {
        return false;
      }

      // 5. Date Range Filter
      if (filters.dateRange !== 'ALL') {
        // Sample date checks based on demo dates in 2026
        if (filters.dateRange === 'LAST_7_DAYS' && !rep.encounterDate.includes('Sep 2026')) {
          return false;
        }
        if (filters.dateRange === 'LAST_30_DAYS' && !rep.encounterDate.includes('2026')) {
          return false;
        }
      }

      return true;
    });
  }, [reports, filters]);

  const handleSelectReport = (report: ClinicalReportItem) => {
    setSelectedReport(report);
    setDetailTab('preview');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDirectExport = (report: ClinicalReportItem) => {
    setSelectedReport(report);
    setDetailTab('export');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToList = () => {
    setSelectedReport(null);
  };

  const handleBackToEncounter = () => {
    if (selectedReport) {
      navigate(`/app/patients/${selectedReport.patientId}`);
    }
  };

  const isFiltered =
    filters.search !== '' ||
    filters.dateRange !== 'ALL' ||
    filters.specialty !== 'ALL' ||
    filters.status !== 'ALL' ||
    filters.patientId !== 'ALL';

  if (hasError) {
    return (
      <div className="py-12">
        <ErrorState
          onRetry={() => {
            setHasError(false);
            setIsLoading(true);
            setTimeout(() => setIsLoading(false), 500);
          }}
          onBack={() => setSelectedReport(null)}
        />
      </div>
    );
  }

  if (isLoading) {
    return <LoadingState />;
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto selection:bg-teal-100 selection:text-teal-900 pb-16">
      {/* ─────────────────────────────────────────────────────────────
          1. HEADER
          Shows either general Reports header or detailed report header
         ───────────────────────────────────────────────────────────── */}
      <ReportHeader
        selectedReport={selectedReport}
        onBackToList={handleBackToList}
        onBackToEncounter={selectedReport ? handleBackToEncounter : undefined}
        activeViewMode={detailTab}
        onToggleViewMode={setDetailTab}
      />

      <AnimatePresence mode="wait">
        {!selectedReport ? (
          /* ─────────────────────────────────────────────────────────────
              REPORTS LIST WORKSPACE
             ───────────────────────────────────────────────────────────── */
          <motion.div
            key="reports-list"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="space-y-6"
          >
            {/* Quick Metrics Bar */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
              <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-2xs">
                <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  Total Reports
                </div>
                <div className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">
                  {reports.length}
                </div>
                <div className="text-[11px] text-teal-800 font-medium mt-0.5">
                  Archived clinical encounters
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-2xs">
                <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  Clinician Verified
                </div>
                <div className="text-2xl font-bold text-emerald-700 mt-1 tabular-nums">
                  {reports.filter((r) => r.validationStatus === 'APPROVED').length}
                </div>
                <div className="text-[11px] text-emerald-700 font-medium mt-0.5">
                  100% Export-ready
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-2xs">
                <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  Review Pending
                </div>
                <div className="text-2xl font-bold text-amber-700 mt-1 tabular-nums">
                  {reports.filter((r) => r.validationStatus !== 'APPROVED').length}
                </div>
                <div className="text-[11px] text-amber-700 font-medium mt-0.5">
                  Awaiting sign-off
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-2xs">
                <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  Interoperability
                </div>
                <div className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">
                  FHIR R4
                </div>
                <div className="text-[11px] text-slate-500 font-medium mt-0.5">
                  PDF & DOCX supported
                </div>
              </div>
            </div>

            {/* Filter Toolbar */}
            <ReportFilters
              filters={filters}
              onChange={setFilters}
              patientOptions={patientOptions}
            />

            {/* Structured Reports Table or Empty State */}
            {filteredReports.length === 0 ? (
              <EmptyState
                isFiltered={isFiltered}
                onClearFilters={() =>
                  setFilters({
                    search: '',
                    dateRange: 'ALL',
                    specialty: 'ALL',
                    status: 'ALL',
                    patientId: 'ALL',
                  })
                }
              />
            ) : (
              <ReportTable
                reports={filteredReports}
                onSelectReport={handleSelectReport}
                onExportReport={handleDirectExport}
              />
            )}

            {/* Admin & Department Analytics Charts */}
            <div className="pt-6 border-t border-[#E3E6EA] dark:border-[#262D36] space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-[#1B2430] dark:text-[#E6EAF0]">
                    Clinical Activity & Department Analytics
                  </h3>
                  <p className="text-xs text-[#5B6673] dark:text-[#8E9AA8]">
                    Turnaround times, encounter volume, and institutional throughput.
                  </p>
                </div>
              </div>
              <DoctorChartsSection />
              <AdminChartsSection />
            </div>
          </motion.div>
        ) : (
          /* ─────────────────────────────────────────────────────────────
              REPORT DETAIL WORKSPACE
              Tabs: View Report (ReportPreview) / Export (ExportPanel)
             ───────────────────────────────────────────────────────────── */
          <motion.div
            key="report-detail"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="space-y-6"
          >
            {/* View Mode Switcher / Tab Content */}
            {detailTab === 'preview' ? (
              <div className="space-y-6">
                <ReportPreview report={selectedReport} />

                {/* Bottom Quick-Export Banner */}
                <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      Export this Clinical Document
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Ready to serialize into PDF, DOCX, or HL7 FHIR R4 interoperability bundle?
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setDetailTab('export')}
                      className="px-4 py-2 rounded-xl text-xs font-bold bg-teal-800 text-white hover:bg-teal-900 shadow-2xs transition-all flex items-center gap-2 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Open Export Center</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <ExportPanel report={selectedReport} />
                <ReportPreview report={selectedReport} />
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
