import React from 'react';
import { X, FileText, CheckCircle2 } from 'lucide-react';
import { PatientRecord } from '../../data/clinicalPatientStore';

interface PreviousVisitSummaryModalProps {
  patient: PatientRecord;
  onClose: () => void;
}

export const PreviousVisitSummaryModal: React.FC<PreviousVisitSummaryModalProps> = ({
  patient,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/25 p-4">
      <div className="bg-white dark:bg-[#161B22] border border-[#E3E6EA] dark:border-[#262D36] rounded-[6px] max-w-2xl w-full p-5 space-y-4 max-h-[85vh] overflow-y-auto text-[#1B2430] dark:text-[#E6EAF0]">
        {/* Header */}
        <div className="flex justify-between items-start pb-3 border-b border-[#E3E6EA] dark:border-[#262D36]">
          <div>
            <h3 className="text-sm font-semibold tracking-tight text-[#1B2430] dark:text-[#E6EAF0]">
              Previous Clinical Note · {patient.fullName}
            </h3>
            <p className="text-xs text-[#5B6673] dark:text-[#9AA5B1] mt-0.5">
              Encounter on {patient.lastEncounterDate || '11 Sep 2026'} · Attending: Attending Clinician
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-[#5B6673] hover:text-[#1B2430] dark:text-[#9AA5B1] dark:hover:text-[#E6EAF0] p-1 rounded-[4px] cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Demographics row */}
        <div className="flex flex-wrap items-center gap-3 text-xs text-[#5B6673] dark:text-[#9AA5B1] pb-2 border-b border-[#E3E6EA] dark:border-[#262D36]">
          <span>MRN: <strong className="text-[#1B2430] dark:text-[#E6EAF0] tabular-nums font-mono">{patient.mrn}</strong></span>
          <span>·</span>
          <span>Age: <strong className="text-[#1B2430] dark:text-[#E6EAF0] tabular-nums">{patient.age}y</strong></span>
          <span>·</span>
          <span>Sex: <strong className="text-[#1B2430] dark:text-[#E6EAF0] capitalize">{patient.gender}</strong></span>
          <span>·</span>
          <span>Setting: <strong className="text-[#1B2430] dark:text-[#E6EAF0]">OPD Clinic</strong></span>
        </div>

        {/* Previous SOAP content */}
        <div className="space-y-3.5 text-xs">
          <div>
            <h4 className="font-semibold text-[#1B2430] dark:text-[#E6EAF0] mb-1">
              Subjective
            </h4>
            <p className="text-[#5B6673] dark:text-[#9AA5B1] leading-relaxed">
              Patient presented with recurring severe right periorbital and temporal headaches for the past 3 weeks, occurring 2 to 3 times weekly. Describes throbbing intensity (7/10), aggravated by screen glare and physical exertion. Mild photophobia and phonophobia. No frank neurological deficits or speech disturbance.
            </p>
          </div>

          <div>
            <h4 className="font-semibold text-[#1B2430] dark:text-[#E6EAF0] mb-1">
              Objective
            </h4>
            <p className="text-[#5B6673] dark:text-[#9AA5B1] leading-relaxed">
              Vitals: BP 124/82 mmHg, Pulse 74 bpm, Temp 98.4°F, SpO2 99%, Weight 70 kg. Alert, oriented x3. Fundus examination normal, sharp disc margins bilaterally. Cranial nerves II-XII intact. No neck stiffness or meningismus.
            </p>
          </div>

          <div>
            <h4 className="font-semibold text-[#1B2430] dark:text-[#E6EAF0] mb-1">
              Assessment
            </h4>
            <div className="space-y-1">
              <p className="text-[#5B6673] dark:text-[#9AA5B1]">
                1. Episodic Migraine without aura (ICD-10: G43.909)
              </p>
              <p className="text-[#5B6673] dark:text-[#9AA5B1]">
                2. Muscle contraction tension headache component
              </p>
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-[#1B2430] dark:text-[#E6EAF0] mb-1">
              Plan
            </h4>
            <ul className="list-disc list-inside space-y-1 text-[#5B6673] dark:text-[#9AA5B1]">
              <li>Tab Dolo (Paracetamol) 650mg - 1 tab SOS for acute pain (maximum 3 tabs in 24 hours).</li>
              <li>Tab Flunarizine 5mg - 1 tab at bedtime daily for migraine prophylaxis.</li>
              <li>Sleep hygiene counseling and headache diary maintenance advised.</li>
              <li>Review in 4 weeks or earlier if headache pattern shifts or red flags develop.</li>
            </ul>
          </div>
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-[#E3E6EA] dark:border-[#262D36] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="bg-white hover:bg-[#F6F7F9] dark:bg-[#161B22] dark:hover:bg-[#262D36] border border-[#E3E6EA] dark:border-[#262D36] text-[#1B2430] dark:text-[#E6EAF0] text-xs font-medium px-4 py-1.5 rounded-[4px] cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
