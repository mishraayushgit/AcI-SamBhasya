import React from 'react';
import { Search, Filter, Calendar, Stethoscope, User, ShieldCheck, X } from 'lucide-react';
import { ReportFiltersState, ReportSpecialty, ReportValidationStatus } from '../../types/reports';
import { cn } from '../../utils/cn';

interface ReportFiltersProps {
  filters: ReportFiltersState;
  onChange: (updated: ReportFiltersState) => void;
  patientOptions: { id: string; name: string; mrn: string }[];
  className?: string;
}

export const ReportFilters: React.FC<ReportFiltersProps> = ({
  filters,
  onChange,
  patientOptions,
  className,
}) => {
  const specialties: ReportSpecialty[] = [
    'Neurology',
    'Internal Medicine',
    'General Medicine',
    'Cardiology',
    'Pulmonology',
    'Endocrinology',
  ];

  const handleReset = () => {
    onChange({
      search: '',
      dateRange: 'ALL',
      specialty: 'ALL',
      status: 'ALL',
      patientId: 'ALL',
    });
  };

  const isFiltered =
    filters.search !== '' ||
    filters.dateRange !== 'ALL' ||
    filters.specialty !== 'ALL' ||
    filters.status !== 'ALL' ||
    filters.patientId !== 'ALL';

  return (
    <div className={cn('bg-white rounded-2xl border border-slate-200/90 p-4 shadow-2xs space-y-3', className)}>
      {/* Search Bar + Quick Reset */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => onChange({ ...filters, search: e.target.value })}
            placeholder="Search Reports by Patient Name, MRN, Encounter, or Diagnosis..."
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-teal-600 placeholder:text-slate-400 font-medium"
          />
        </div>

        {isFiltered && (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-900 font-medium px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer self-start sm:self-auto"
          >
            <X className="w-3.5 h-3.5 text-slate-400" />
            <span>Reset Filters</span>
          </button>
        )}
      </div>

      {/* Structured Filter Selectors */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5 pt-1 text-xs">
        {/* Date Filter */}
        <div className="space-y-1">
          <label className="text-[11px] font-semibold text-slate-500 flex items-center gap-1">
            <Calendar className="w-3 h-3 text-slate-400" />
            <span>Filter by Date</span>
          </label>
          <select
            value={filters.dateRange}
            onChange={(e) => onChange({ ...filters, dateRange: e.target.value as any })}
            className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-teal-600 font-medium"
          >
            <option value="ALL">All Dates</option>
            <option value="LAST_7_DAYS">Last 7 Days</option>
            <option value="LAST_30_DAYS">Last 30 Days</option>
            <option value="LAST_90_DAYS">Last 90 Days</option>
          </select>
        </div>

        {/* Specialty Filter */}
        <div className="space-y-1">
          <label className="text-[11px] font-semibold text-slate-500 flex items-center gap-1">
            <Stethoscope className="w-3 h-3 text-slate-400" />
            <span>Filter by Specialty</span>
          </label>
          <select
            value={filters.specialty}
            onChange={(e) => onChange({ ...filters, specialty: e.target.value as any })}
            className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-teal-600 font-medium"
          >
            <option value="ALL">All Specialties</option>
            {specialties.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        {/* Status Filter */}
        <div className="space-y-1">
          <label className="text-[11px] font-semibold text-slate-500 flex items-center gap-1">
            <ShieldCheck className="w-3 h-3 text-slate-400" />
            <span>Filter by Status</span>
          </label>
          <select
            value={filters.status}
            onChange={(e) => onChange({ ...filters, status: e.target.value as any })}
            className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-teal-600 font-medium"
          >
            <option value="ALL">All Statuses</option>
            <option value="APPROVED">Approved / Ready</option>
            <option value="PENDING_PHYSICIAN_VALIDATION">Pending Review</option>
          </select>
        </div>

        {/* Patient Filter */}
        <div className="space-y-1">
          <label className="text-[11px] font-semibold text-slate-500 flex items-center gap-1">
            <User className="w-3 h-3 text-slate-400" />
            <span>Filter by Patient</span>
          </label>
          <select
            value={filters.patientId}
            onChange={(e) => onChange({ ...filters, patientId: e.target.value })}
            className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-teal-600 font-medium"
          >
            <option value="ALL">All Patients</option>
            {patientOptions.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.mrn})
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
};
