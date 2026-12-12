import React, { useState } from 'react';
import { useRouter } from '../../context/RouterContext';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import {
  ShieldCheck,
  ArrowRight,
  ArrowLeft,
  User,
  Mail,
  Building,
  KeyRound,
  Stethoscope,
  CheckCircle2,
  Lock,
} from 'lucide-react';

export const SignupView: React.FC = () => {
  const { navigate } = useRouter();
  const { register } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [role, setRole] = useState('Internal Medicine');
  const [specialization, setSpecialization] = useState('Internal Medicine');
  const [organization, setOrganization] = useState('Metropolitan Academic Health System');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const roleOptions = [
    { value: 'Radiology', label: 'Radiology / Diagnostic Imaging' },
    { value: 'Attending Physician', label: 'Attending Physician (Inpatient/Outpatient)' },
    { value: 'Cardiology', label: 'Cardiology' },
    { value: 'Internal Medicine', label: 'Internal Medicine / Hospitalist' },
    { value: 'Emergency Medicine', label: 'Emergency Medicine / Urgent Care' },
    { value: 'Clinical Supervisor', label: 'Clinical Department Supervisor' },
  ];

  const specializationOptions = [
    { value: 'Radiology', label: 'Diagnostic Radiology & Interventional Imaging' },
    { value: 'Internal Medicine', label: 'Internal Medicine' },
    { value: 'Cardiovascular Disease', label: 'Cardiovascular Disease' },
    { value: 'Pulmonology', label: 'Pulmonology & Critical Care' },
    { value: 'Family Practice', label: 'Family Medicine' },
    { value: 'Neurology', label: 'Neurology & Neuroimaging' },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!fullName.trim()) {
      setError('Please provide your full legal or clinician name.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setError('Please provide a valid institutional professional email.');
      return;
    }
    if (!organization.trim()) {
      setError('Please specify your hospital or healthcare organization.');
      return;
    }
    if (!password || password.length < 6) {
      setError('Passphrase must be at least 6 characters in length.');
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      register({
        fullName,
        email,
        role,
        specialization,
        organization,
        password,
        gender,
      });
      setIsLoading(false);
      // Navigate to app workspace - ClinicianAccessModal security gate will lock workspace until MED-M/F-XXXX is verified
      navigate('/app/dashboard');
    }, 400);
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-slate-50 selection:bg-teal-100 selection:text-teal-900">
      {/* Top Clinical Header Bar */}
      <header className="w-full bg-white border-b border-slate-200 py-3.5 px-6 flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="flex items-center gap-2.5 cursor-pointer text-left focus:outline-none"
        >
          <div className="w-7 h-7 rounded bg-teal-800 text-white flex items-center justify-center font-bold text-xs tracking-wider">
            AS
          </div>
          <div>
            <span className="text-sm font-bold text-slate-900 tracking-tight block leading-tight">
              ACI-SAMBHASYA
            </span>
            <span className="text-[10px] text-teal-800 tracking-wider font-semibold block leading-none">
              ACI-SAMBHASYA CLINICAL INTELLIGENCE
            </span>
          </div>
        </button>

        <div className="flex items-center gap-3 text-xs">
          <span className="text-slate-500 hidden sm:inline">Already registered?</span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/login')}
          >
            Sign In
          </Button>
        </div>
      </header>

      {/* Main Registration Card */}
      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-lg bg-white border border-slate-200/90 rounded-lg shadow-xs overflow-hidden">
          {/* Card Top Clinical Context Header */}
          <div className="bg-slate-50/70 border-b border-slate-100 px-6 py-4">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-teal-800 bg-teal-50 px-2 py-0.5 rounded border border-teal-200/60">
                <ShieldCheck className="w-3.5 h-3.5 text-teal-700" />
                <span>Clinician Onboarding</span>
              </span>
              <span className="text-[11px] text-slate-400 font-mono">
                PROFILE CREATION
              </span>
            </div>
            <h1 className="text-lg font-bold text-slate-900 tracking-tight mt-2.5">
              Create Clinician Profile
            </h1>
            <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
              Register your practitioner identity to initialize your ambient workspace.
            </p>
          </div>

          <div className="p-6">
            {error && (
              <div
                role="alert"
                className="mb-5 p-3 rounded-md bg-rose-50 border border-rose-200 text-xs text-rose-800 font-medium"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Full Name */}
              <Input
                label="Full Name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Dr. Ananya Sharma"
                required
                leftIcon={<User className="w-4 h-4" />}
                helperText="Include clinical prefixes or title credentials (e.g. Dr. / MD)"
              />

              {/* Professional Email */}
              <Input
                label="Professional Email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@hospital.org"
                required
                leftIcon={<Mail className="w-4 h-4" />}
                helperText="Institutional healthcare or clinical practice email"
              />

              {/* Gender Identity (For Clinician Access ID: MED-M or MED-F) */}
              <Select
                label="Gender Identity (Determines Control ID Format: MED-M / MED-F)"
                value={gender}
                onChange={(e) => setGender(e.target.value as 'male' | 'female')}
                options={[
                  { value: 'male', label: 'Male — Assigned MED-M-XXXX (Mr. Salutation)' },
                  { value: 'female', label: 'Female — Assigned MED-F-XXXX (Mrs. Salutation)' },
                ]}
              />

              {/* Role & Specialization */}
              <div className="grid sm:grid-cols-2 gap-4">
                <Select
                  label="Role"
                  value={role}
                  onChange={(e) => {
                    setRole(e.target.value);
                    if (e.target.value === 'Radiology') setSpecialization('Radiology');
                  }}
                  options={roleOptions}
                />

                <Select
                  label="Specialization"
                  value={specialization}
                  onChange={(e) => setSpecialization(e.target.value)}
                  options={specializationOptions}
                />
              </div>

              {/* Organization */}
              <Input
                label="Organization"
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                placeholder="e.g. Metropolitan Academic Health System"
                required
                leftIcon={<Building className="w-4 h-4" />}
              />

              {/* Password */}
              <Input
                label="Password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create clinical security passphrase"
                required
                autoComplete="new-password"
                leftIcon={<KeyRound className="w-4 h-4" />}
                helperText="Must be at least 6 characters"
              />

              <div className="pt-2">
                <Button
                  type="submit"
                  variant="clinical-teal"
                  size="md"
                  className="w-full"
                  isLoading={isLoading}
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                >
                  Create Clinician Profile & Enter Workspace
                </Button>
              </div>
            </form>
          </div>

          {/* Footer note */}
          <div className="px-6 py-3 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
            <div className="flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-slate-400" />
              <span>HIPAA Compliant · Zero Public Model Training</span>
            </div>
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="text-teal-800 hover:text-teal-900 font-medium cursor-pointer"
            >
              Sign In Instead
            </button>
          </div>
        </div>
      </main>

      <footer className="w-full text-center py-4 text-xs text-slate-400 border-t border-slate-200 bg-white">
        ACI-SAMBHASYA Ambient Clinical Intelligence © 2026 ACI-SAMBHASYA
      </footer>
    </div>
  );
};
