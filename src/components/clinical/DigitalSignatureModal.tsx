import React, { useState } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  CheckCircle2,
  Clock,
  UserCheck,
  Lock,
  FileText,
  Key,
  Calendar,
  AlertTriangle,
  X,
  Sparkles,
} from 'lucide-react';
import { Button } from '../ui/Button';
import { cn } from '../../utils/cn';

export interface DigitalSignatureModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmSign: (signatureData: {
    signerName: string;
    licenseNumber: string;
    npiNumber: string;
    attestationChecked: boolean;
    digitalPin: string;
    clinicalNotesAddition?: string;
  }) => Promise<void>;
  patientName: string;
  encounterId: string;
  defaultSignerName?: string;
  defaultLicense?: string;
  defaultNpi?: string;
  additionalNotes?: string;
}

export const DigitalSignatureModal: React.FC<DigitalSignatureModalProps> = ({
  isOpen,
  onClose,
  onConfirmSign,
  patientName,
  encounterId,
  defaultSignerName = 'Attending Clinician, MD',
  defaultLicense = 'MED-634K87',
  defaultNpi = '1487293810',
  additionalNotes = '',
}) => {
  const [signerName, setSignerName] = useState(defaultSignerName);
  const [licenseNumber, setLicenseNumber] = useState(defaultLicense);
  const [npiNumber, setNpiNumber] = useState(defaultNpi);
  const [digitalPin, setDigitalPin] = useState('7492');
  const [attestationChecked, setAttestationChecked] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!attestationChecked) {
      setErrorMsg('You must certify the legal attestation checkbox to sign.');
      return;
    }
    if (!digitalPin || digitalPin.length < 4) {
      setErrorMsg('Please enter a valid 4-digit clinician authorization PIN.');
      return;
    }

    try {
      setIsSubmitting(true);
      setErrorMsg('');
      await onConfirmSign({
        signerName,
        licenseNumber,
        npiNumber,
        attestationChecked,
        digitalPin,
        clinicalNotesAddition: additionalNotes,
      });
      setIsSubmitting(false);
      onClose();
    } catch (err: any) {
      setIsSubmitting(false);
      setErrorMsg(err.message || 'Validation request failed. Please check network.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-lg w-full overflow-hidden animate-in fade-in-50 zoom-in-95">
        {/* Top Header */}
        <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-blue-800 p-6 text-white relative">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-5 right-5 text-white/80 hover:text-white p-1.5 rounded-xl hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center shadow-inner">
              <ShieldCheck className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-mono uppercase bg-white/25 px-2 py-0.5 rounded font-bold tracking-wider">
                  M11 Gate
                </span>
                <span className="text-xs text-blue-100 font-mono">POST /api/samvad/validate</span>
              </div>
              <h2 className="text-xl font-bold tracking-tight text-white mt-0.5">
                Physician Digital Signature
              </h2>
            </div>
          </div>
          <p className="text-xs text-blue-100/90 mt-2 leading-relaxed">
            Legal authentication and cryptographically signed lock of the clinical SOAP note, billable codes, and encounter timeline.
          </p>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          {/* Target Encounter Summary Pill */}
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between font-mono text-[11px]">
            <div>
              <span className="text-slate-400 block font-sans text-[10px] uppercase font-bold">Target Patient</span>
              <span className="font-bold text-slate-800 text-xs font-sans">{patientName}</span>
            </div>
            <div className="text-right">
              <span className="text-slate-400 block font-sans text-[10px] uppercase font-bold">Encounter</span>
              <span className="text-blue-600 font-bold">{encounterId}</span>
            </div>
          </div>

          {/* Form Fields: Clinician Name & License */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-bold text-[11px] mb-1">
                Attending Physician
              </label>
              <input
                type="text"
                value={signerName}
                onChange={(e) => setSignerName(e.target.value)}
                required
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900 font-medium"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-bold text-[11px] mb-1">
                State Medical License
              </label>
              <input
                type="text"
                value={licenseNumber}
                onChange={(e) => setLicenseNumber(e.target.value)}
                required
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900 font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-bold text-[11px] mb-1">
                National Provider ID (NPI)
              </label>
              <input
                type="text"
                value={npiNumber}
                onChange={(e) => setNpiNumber(e.target.value)}
                required
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900 font-mono"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-bold text-[11px] mb-1">
                Clinician Authorization PIN
              </label>
              <div className="relative">
                <Key className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  value={digitalPin}
                  onChange={(e) => setDigitalPin(e.target.value)}
                  maxLength={6}
                  required
                  placeholder="4-digit PIN"
                  className="w-full pl-8 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900 font-mono text-center tracking-widest font-bold"
                />
              </div>
            </div>
          </div>

          {/* Legal Attestation Checkbox */}
          <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 text-amber-950 space-y-2">
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={attestationChecked}
                onChange={(e) => setAttestationChecked(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded text-blue-600 border-amber-300 focus:ring-blue-500 cursor-pointer"
              />
              <span className="text-[11px] leading-relaxed font-medium">
                I hereby certify that I have thoroughly reviewed, edited where necessary, and approved the clinical documentation, diagnoses, codes, and orders for this encounter. I accept direct diagnostic and legal responsibility as the licensed attending provider.
              </span>
            </label>
          </div>

          {errorMsg && (
            <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              size="md"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-xl border-slate-200 text-slate-700 font-semibold"
            >
              Cancel
            </Button>

            <Button
              type="submit"
              size="md"
              disabled={isSubmitting}
              leftIcon={<ShieldCheck className="w-4 h-4 text-emerald-200" />}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl px-5 shadow-sm shadow-blue-500/20"
            >
              {isSubmitting ? 'Authenticating & Signing...' : 'Sign & Approve Encounter'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
