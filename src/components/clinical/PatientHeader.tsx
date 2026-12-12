import React from 'react';
import { User, AlertTriangle, Calendar, Phone } from 'lucide-react';
import { Patient } from '../../types/clinical';
import { cn } from '../../utils/cn';

export interface PatientHeaderProps {
  patient: Patient;
  encounterType?: string;
  encounterDate?: string;
  className?: string;
}

export const PatientHeader: React.FC<PatientHeaderProps> = ({
  patient,
  encounterType = 'Follow-up Consultation',
  encounterDate,
  className,
}) => {
  return (
    <div
      className={cn(
        'bg-white border border-slate-200 rounded-lg p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4',
        className
      )}
    >
      {/* Patient Primary Details */}
      <div className="flex items-start gap-3.5 min-w-0">
        <div className="w-10 h-10 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-600 shrink-0">
          <User className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-bold text-slate-900 tracking-tight truncate">
              {patient.fullName}
            </h2>
            <span className="text-xs font-mono tabular-nums bg-slate-100 text-slate-700 px-2 py-0.5 rounded border border-slate-200/60">
              {patient.mrn}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 mt-1">
            <span>{patient.age}y · {patient.gender === 'male' ? 'M' : patient.gender === 'female' ? 'F' : 'Other'}</span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span className="flex items-center gap-1">
              <Calendar className="w-3 h-3 text-slate-400" />
              <span>DOB {patient.dateOfBirth}</span>
            </span>
            {patient.contactNumber && (
              <>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <span className="flex items-center gap-1">
                  <Phone className="w-3 h-3 text-slate-400" />
                  <span>{patient.contactNumber}</span>
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Allergies & Clinical Context */}
      <div className="flex flex-wrap items-center gap-4 lg:border-l lg:border-slate-100 lg:pl-4 text-xs">
        {patient.knownAllergies && patient.knownAllergies.length > 0 && (
          <div className="flex items-center gap-1.5 text-rose-700 bg-rose-50/70 border border-rose-200/60 px-2.5 py-1 rounded">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            <span className="font-semibold text-[11px] uppercase tracking-wider">Allergies:</span>
            <span className="font-medium truncate max-w-[220px]">
              {patient.knownAllergies.join(', ')}
            </span>
          </div>
        )}

        <div className="text-right hidden sm:block">
          <div className="font-medium text-slate-800">{encounterType}</div>
          <div className="text-[11px] text-slate-400">
            {encounterDate || new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
          </div>
        </div>
      </div>
    </div>
  );
};
