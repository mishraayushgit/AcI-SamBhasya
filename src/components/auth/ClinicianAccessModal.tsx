import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../ui/Button';
import {
  ShieldCheck,
  KeyRound,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  UserCheck,
  Lock,
  Sparkles,
} from 'lucide-react';
import {
  parseClinicianControlId,
  ClinicianGender,
  generateClinicianControlId,
  ClinicianUser,
} from '../../types/auth';
import { cn } from '../../utils/cn';

interface ClinicianAccessModalProps {
  onSuccess?: () => void;
}

export const ClinicianAccessModal: React.FC<ClinicianAccessModalProps> = ({ onSuccess }) => {
  const { session, verifyClinicianControlId, createProfile } = useAuth();

  const [activeTab, setActiveTab] = useState<'verify' | 'create'>('verify');
  const [controlIdInput, setControlIdInput] = useState('');

  const [fullName, setFullName] = useState(session.user?.name || '');
  const [email, setEmail] = useState(session.user?.email || '');
  const [gender, setGender] = useState<ClinicianGender>(session.user?.gender || 'male');
  const [role, setRole] = useState(session.user?.role || 'Radiology');
  const [specialization, setSpecialization] = useState(session.user?.specialization || 'Radiology');
  const [organization, setOrganization] = useState(
    session.user?.organization || 'Metropolitan Academic Health System'
  );

  const [error, setError] = useState<string | null>(null);
  const [generatedSuccess, setGeneratedSuccess] = useState<string | null>(null);

  const parseResult = parseClinicianControlId(controlIdInput);

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!controlIdInput.trim()) {
      setError('Please enter your assigned Clinician Access ID (e.g. MED-M-8492 or MED-F-5129).');
      return;
    }

    const res = verifyClinicianControlId(controlIdInput);
    if (!res.success) {
      setError(
        res.message || 'Invalid Access ID. Must start with MED-M- or MED-F- followed by digits.'
      );
      return;
    }

    onSuccess?.();
  };

  const handleCreateProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!fullName.trim()) {
      setError('Please enter your full legal or clinician name.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid institutional email.');
      return;
    }

    const newControlId = generateClinicianControlId(gender);

    const updatedProfile: Partial<ClinicianUser> = {
      name: fullName.trim().startsWith('Dr.') ? fullName.trim() : `Dr. ${fullName.trim()}`,
      email: email.trim(),
      gender,
      salutation: gender === 'male' ? 'Mr.' : 'Mrs.',
      role: role.trim() || 'Radiology',
      specialization: specialization.trim() || 'Radiology',
      organization: organization.trim() || 'Metropolitan Academic Health System',
      hospital: organization.trim() || 'Metropolitan Academic Health System',
      clinicianControlId: newControlId,
      isControlIdVerified: true,
    };

    createProfile(updatedProfile);
    verifyClinicianControlId(newControlId);

    setGeneratedSuccess(
      `Profile Created! Assigned Access ID: ${newControlId} (${
        gender === 'male' ? 'Mr. Salutation' : 'Mrs. Salutation'
      })`
    );

    setTimeout(() => {
      onSuccess?.();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45">
      <div className="w-full max-w-lg bg-white rounded-[6px] border border-[#E3E6EA] overflow-hidden">
        {/* Header */}
        <div className="bg-[#0B5E6B] p-6 text-white">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] text-[11px] font-semibold bg-white/15 text-white mb-3">
            <Lock className="w-3.5 h-3.5" />
            <span>ACI-SAMBHASYA SECURITY GATE</span>
          </div>

          <h2 className="text-lg font-semibold tracking-tight text-white flex items-center gap-2">
            <span>Clinical Access Protocol</span>
            <ShieldCheck className="w-5 h-5" />
          </h2>

          <p className="text-xs text-white/85 mt-1 leading-relaxed">
            Enter your existing Clinician Access ID (MED-M / MED-F) or create a new practitioner profile to receive your Access ID.
          </p>

          <div className="grid grid-cols-2 gap-2 mt-4 p-1 rounded-[4px] bg-white/10 border border-white/20">
            <button
              type="button"
              onClick={() => {
                setActiveTab('verify');
                setError(null);
              }}
              className={cn(
                'py-2 px-3 rounded-[4px] text-xs font-semibold transition-colors cursor-pointer flex items-center justify-center gap-1.5',
                activeTab === 'verify'
                  ? 'bg-white text-[#0B5E6B]'
                  : 'text-white/85 hover:text-white hover:bg-white/10'
              )}
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>1. Enter Access ID</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab('create');
                setError(null);
              }}
              className={cn(
                'py-2 px-3 rounded-[4px] text-xs font-semibold transition-colors cursor-pointer flex items-center justify-center gap-1.5',
                activeTab === 'create'
                  ? 'bg-white text-[#0B5E6B]'
                  : 'text-white/85 hover:text-white hover:bg-white/10'
              )}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>2. Create Profile & Get ID</span>
            </button>
          </div>
        </div>

        <div className="p-6 space-y-4">
          {error && (
            <div className="p-3 bg-white border border-[#B42318] rounded-[4px] flex items-start gap-2.5 text-xs text-[#B42318]">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {generatedSuccess && (
            <div className="p-3 bg-white border border-[#027A48] rounded-[4px] flex items-center gap-2 text-xs font-semibold text-[#027A48]">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{generatedSuccess}</span>
            </div>
          )}

          {activeTab === 'verify' && (
            <form onSubmit={handleVerify} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-[#1B2430] block mb-1">
                  Enter Your Clinician Access ID
                </label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="e.g. MED-M-8492 or MED-F-5129"
                    value={controlIdInput}
                    onChange={(e) => setControlIdInput(e.target.value.toUpperCase())}
                    className="w-full text-sm font-mono font-semibold tracking-wider px-3.5 py-2.5 rounded-[4px] border border-[#E3E6EA] focus:outline-none focus:border-[#0B5E6B] uppercase bg-white"
                    autoFocus
                  />
                  <KeyRound className="w-4 h-4 text-[#5B6673] absolute right-3 top-3" />
                </div>

                {parseResult.valid && (
                  <div className="mt-2.5 p-2.5 rounded-[4px] bg-[#F6F7F9] border border-[#E3E6EA] flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <UserCheck className="w-4 h-4 text-[#0B5E6B]" />
                      <span className="font-semibold text-[#1B2430]">
                        {parseResult.gender === 'male'
                          ? 'Male Clinician Detected'
                          : 'Female Clinician Detected'}
                      </span>
                    </div>
                    <span className="text-[11px] font-mono font-semibold text-[#0B5E6B]">
                      Salutation: {parseResult.salutation}
                    </span>
                  </div>
                )}
              </div>

              <Button
                type="submit"
                size="lg"
                className="w-full bg-[#0B5E6B] hover:bg-[#084953] text-white font-semibold rounded-[4px] text-xs py-2.5"
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                Verify & Enter Workspace
              </Button>

              <div className="pt-3 border-t border-[#E3E6EA] text-center">
                <span className="text-xs text-[#5B6673]">Don&apos;t have an Access ID yet? </span>
                <button
                  type="button"
                  onClick={() => setActiveTab('create')}
                  className="text-xs font-semibold text-[#0B5E6B] hover:underline cursor-pointer"
                >
                  Create Profile & Get ID
                </button>
              </div>
            </form>
          )}

          {activeTab === 'create' && (
            <form onSubmit={handleCreateProfileSubmit} className="space-y-3.5">
              <div>
                <label className="text-xs font-semibold text-[#1B2430] block mb-1">
                  Full Clinician Name
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Dr. Rajesh Verma"
                  required
                  className="w-full px-3 py-2 text-xs rounded-[4px] border border-[#E3E6EA] focus:outline-none focus:border-[#0B5E6B]"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#1B2430] block mb-1">
                  Institutional Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@hospital.org"
                  required
                  className="w-full px-3 py-2 text-xs rounded-[4px] border border-[#E3E6EA] focus:outline-none focus:border-[#0B5E6B]"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#1B2430] block mb-1">
                  Gender Identity (Determines MED-M-XXXX / MED-F-XXXX)
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setGender('male')}
                    className={cn(
                      'p-2.5 rounded-[4px] border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer',
                      gender === 'male'
                        ? 'bg-[#0B5E6B]/10 border-[#0B5E6B] text-[#0B5E6B]'
                        : 'border-[#E3E6EA] text-[#5B6673] hover:bg-[#F6F7F9]'
                    )}
                  >
                    <span>Male (MED-M-XXXX)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setGender('female')}
                    className={cn(
                      'p-2.5 rounded-[4px] border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer',
                      gender === 'female'
                        ? 'bg-[#0B5E6B]/10 border-[#0B5E6B] text-[#0B5E6B]'
                        : 'border-[#E3E6EA] text-[#5B6673] hover:bg-[#F6F7F9]'
                    )}
                  >
                    <span>Female (MED-F-XXXX)</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-[#1B2430] block mb-1">
                    Specialization
                  </label>
                  <input
                    type="text"
                    value={specialization}
                    onChange={(e) => setSpecialization(e.target.value)}
                    placeholder="e.g. Radiology"
                    className="w-full px-3 py-2 text-xs rounded-[4px] border border-[#E3E6EA] focus:outline-none focus:border-[#0B5E6B]"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#1B2430] block mb-1">
                    Organization / Hospital
                  </label>
                  <input
                    type="text"
                    value={organization}
                    onChange={(e) => setOrganization(e.target.value)}
                    placeholder="e.g. Metro Health"
                    className="w-full px-3 py-2 text-xs rounded-[4px] border border-[#E3E6EA] focus:outline-none focus:border-[#0B5E6B]"
                  />
                </div>
              </div>

              <Button
                type="submit"
                size="lg"
                className="w-full bg-[#0B5E6B] hover:bg-[#084953] text-white font-semibold rounded-[4px] text-xs py-2.5 mt-2 cursor-pointer"
                rightIcon={<Sparkles className="w-4 h-4" />}
              >
                Create Profile & Assign My{' '}
                {gender === 'male' ? 'Male (MED-M-XXXX)' : 'Female (MED-F-XXXX)'} ID
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
