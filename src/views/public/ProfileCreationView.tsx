import React, { useState } from 'react';
import { useRouter } from '../../context/RouterContext';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import {
  ShieldCheck,
  ArrowRight,
  User,
  Building,
  CheckCircle2,
} from 'lucide-react';

export const ProfileCreationView: React.FC = () => {
  const { navigate } = useRouter();
  const { session, createProfile } = useAuth();

  const [fullName, setFullName] = useState(session.user?.name || '');
  const [role, setRole] = useState(session.user?.role || 'Internal Medicine');
  const [specialization, setSpecialization] = useState(session.user?.specialization || 'Internal Medicine');
  const [organization, setOrganization] = useState(session.user?.organization || 'Metropolitan Academic Health System');
  const [credentials, setCredentials] = useState(session.user?.credentials || 'MD');
  const [department, setDepartment] = useState(session.user?.department || 'Department of Clinical Medicine');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    setTimeout(() => {
      createProfile({
        name: fullName,
        role,
        specialization,
        organization,
        credentials,
        department,
        hospital: organization,
      });
      setIsLoading(false);
      navigate('/app/dashboard');
    }, 350);
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-slate-50 selection:bg-teal-100 selection:text-teal-900">
      <header className="w-full bg-white border-b border-slate-200 py-3.5 px-6 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded bg-teal-800 text-white flex items-center justify-center font-bold text-xs tracking-wider">
            AS
          </div>
          <div>
            <span className="text-sm font-bold text-slate-900 tracking-tight block leading-tight">
              ACI-SAMBHASYA
            </span>
            <span className="text-[10px] text-teal-800 tracking-wider font-semibold block leading-none">
              CLINICAL IDENTITY SETUP
            </span>
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-lg bg-white border border-slate-200/90 rounded-lg shadow-xs overflow-hidden">
          <div className="bg-slate-50/70 border-b border-slate-100 px-6 py-4">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-teal-800 bg-teal-50 px-2 py-0.5 rounded border border-teal-200/60">
                <ShieldCheck className="w-3.5 h-3.5 text-teal-700" />
                <span>Practitioner Profile</span>
              </span>
              <span className="text-[11px] text-slate-400 font-mono">STEP 2 OF 2</span>
            </div>
            <h1 className="text-lg font-bold text-slate-900 tracking-tight mt-2.5">
              Verify Your Clinical Profile
            </h1>
            <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
              Confirm your clinical credentials for ambient attribution and automated sign-off validation.
            </p>
          </div>

          <div className="p-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="Full Name with Clinical Prefix"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                leftIcon={<User className="w-4 h-4" />}
              />

              <div className="grid sm:grid-cols-2 gap-4">
                <Select
                  label="Role"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  options={[
                    { value: 'Radiology', label: 'Radiology' },
                    { value: 'Attending Physician', label: 'Attending Physician' },
                    { value: 'Cardiology', label: 'Cardiology' },
                    { value: 'Internal Medicine', label: 'Internal Medicine' },
                    { value: 'Emergency Medicine', label: 'Emergency Medicine' },
                  ]}
                />

                <Input
                  label="Specialization"
                  value={specialization}
                  onChange={(e) => setSpecialization(e.target.value)}
                  required
                />
              </div>

              <Input
                label="Organization / Health System"
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                required
                leftIcon={<Building className="w-4 h-4" />}
              />

              <div className="grid sm:grid-cols-2 gap-4">
                <Input
                  label="Academic Credentials"
                  value={credentials}
                  onChange={(e) => setCredentials(e.target.value)}
                  placeholder="e.g. MD, DNB"
                />
                <Input
                  label="Department"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  placeholder="e.g. Department of Radiology"
                />
              </div>

              <div className="pt-2">
                <Button
                  type="submit"
                  variant="clinical-teal"
                  size="md"
                  className="w-full"
                  isLoading={isLoading}
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                >
                  Confirm Profile & Proceed to Dashboard
                </Button>
              </div>
            </form>
          </div>
        </div>
      </main>

      <footer className="w-full text-center py-4 text-xs text-slate-400 border-t border-slate-200 bg-white">
        ACI-SAMBHASYA Ambient Clinical Intelligence © 2026 ACI-SAMBHASYA
      </footer>
    </div>
  );
};
