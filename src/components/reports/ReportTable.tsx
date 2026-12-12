import React from 'react';
import { Eye, Download, CheckCircle2, Clock, ChevronRight } from 'lucide-react';
import { ClinicalReportItem } from '../../types/reports';
import { ValidationBadge } from './ValidationBadge';
import { Button } from '../ui/Button';
import { cn } from '../../utils/cn';

interface ReportTableProps {
  reports: ClinicalReportItem[];
  onSelectReport: (report: ClinicalReportItem) => void;
  onExportReport?: (report: ClinicalReportItem) => void;
  className?: string;
}

export const ReportTable: React.FC<ReportTableProps> = ({
  reports,
  onSelectReport,
  onExportReport,
  className,
}) => {
  return (
    <div className={cn('bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden', className)}>
      <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
        <div>
          <h2 className="text-sm font-bold text-slate-900 tracking-tight">Recent Clinical Reports</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Structured encounter documentation ready for physician review, signature audit, and multi-format EHR delivery.
          </p>
        </div>
        <span className="font-mono text-xs text-slate-500 bg-white px-2.5 py-1 rounded-lg border border-slate-200">
          {reports.length} report{reports.length === 1 ? '' : 's'} available
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50/80 text-slate-500 border-b border-slate-200 font-bold uppercase tracking-wider text-[11px]">
            <tr>
              <th className="py-3 px-5">Patient</th>
              <th className="py-3 px-4">MRN</th>
              <th className="py-3 px-4">Encounter</th>
              <th className="py-3 px-4">Specialty</th>
              <th className="py-3 px-4">Date</th>
              <th className="py-3 px-4">Validation</th>
              <th className="py-3 px-4">Report Status</th>
              <th className="py-3 px-5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {reports.map((rep) => {
              const isApproved = rep.validationStatus === 'APPROVED';

              return (
                <tr
                  key={rep.id}
                  onClick={() => onSelectReport(rep)}
                  className="hover:bg-slate-50/80 transition-colors group cursor-pointer"
                >
                  {/* Patient Name */}
                  <td className="py-3.5 px-5">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-teal-50 text-teal-800 font-bold text-xs flex items-center justify-center border border-teal-100 shrink-0">
                        {rep.patientName
                          .split(' ')
                          .map((n) => n[0])
                          .join('')
                          .slice(0, 2)
                          .toUpperCase()}
                      </div>
                      <div>
                        <span className="font-bold text-slate-900 group-hover:text-teal-800 transition-colors block">
                          {rep.patientName}
                        </span>
                        <span className="text-[11px] text-slate-400 capitalize">
                          {rep.gender} · {rep.age}y
                        </span>
                      </div>
                    </div>
                  </td>

                  {/* MRN */}
                  <td className="py-3.5 px-4 font-mono font-bold text-slate-700">
                    {rep.mrn}
                  </td>

                  {/* Encounter */}
                  <td className="py-3.5 px-4 text-slate-800">
                    <span className="font-semibold block">{rep.encounterType}</span>
                    <span className="text-[10px] text-slate-400 font-mono">{rep.encounterId}</span>
                  </td>

                  {/* Specialty */}
                  <td className="py-3.5 px-4 text-slate-600 font-medium">
                    {rep.specialty}
                  </td>

                  {/* Date */}
                  <td className="py-3.5 px-4 text-slate-700 font-medium whitespace-nowrap">
                    {rep.encounterDate}
                  </td>

                  {/* Validation */}
                  <td className="py-3.5 px-4">
                    <ValidationBadge status={rep.validationStatus} />
                  </td>

                  {/* Report Status */}
                  <td className="py-3.5 px-4">
                    {rep.reportStatus === 'Ready' ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-[11px] text-emerald-700">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        Ready
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 font-semibold text-[11px] text-amber-700">
                        <Clock className="w-3.5 h-3.5 text-amber-600" />
                        Pending Review
                      </span>
                    )}
                  </td>

                  {/* Actions */}
                  <td className="py-3.5 px-5 text-right" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onSelectReport(rep)}
                        className="rounded-xl border-slate-200 text-slate-700 hover:text-teal-800 hover:border-teal-300 font-semibold text-xs px-3 py-1"
                        leftIcon={<Eye className="w-3.5 h-3.5" />}
                      >
                        View
                      </Button>

                      {isApproved && onExportReport && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => onExportReport(rep)}
                          className="rounded-xl text-teal-800 hover:bg-teal-50 px-2 py-1"
                          title="Export Document"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
