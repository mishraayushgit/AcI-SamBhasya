import React from 'react';
import { PageHeader } from '../../components/shell/PageHeader';
import { Card } from '../../components/ui/Card';
import { Avatar } from '../../components/ui/Avatar';
import { Button } from '../../components/ui/Button';
import { useAuth } from '../../context/AuthContext';
import { useRouter } from '../../context/RouterContext';
import { ShieldCheck, Stethoscope, Building, Award, User, Mail, LogOut, CheckCircle2 } from 'lucide-react';

export const ProfilePlaceholderView: React.FC = () => {
  const { session, logout } = useAuth();
  const { navigate } = useRouter();
  const user = session.user;

  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader
        title="Clinician Profile"
        subtitle="Credentials, institutional affiliations, and clinical digital signature keys"
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              logout();
              navigate('/login');
            }}
            leftIcon={<LogOut className="w-3.5 h-3.5" />}
          >
            Sign Out
          </Button>
        }
      />

      <Card className="p-6">
        <div className="flex flex-col sm:flex-row items-start gap-5">
          <Avatar name={user?.name || 'Attending Clinician'} size="lg" statusIndicator="online" />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-slate-900 tracking-tight">{user?.name || 'Attending Clinician'}</h2>
              <span className="text-xs font-mono font-medium text-teal-800 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
                Role: {user?.role || 'Physician'}
              </span>
            </div>
            <p className="text-xs text-teal-800 font-medium mt-0.5">{user?.credentials || 'MD'}</p>
            <p className="text-xs text-slate-500 mt-1">{user?.title || 'Attending Physician'}</p>

            <div className="mt-4 pt-4 border-t border-slate-100 grid sm:grid-cols-2 gap-3.5 text-xs">
              <div className="flex items-center gap-2.5 text-slate-700">
                <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                <span className="truncate">{user?.email || 'clinician@hospital.org'}</span>
              </div>
              <div className="flex items-center gap-2.5 text-slate-700">
                <Building className="w-4 h-4 text-slate-400 shrink-0" />
                <span className="truncate">{user?.organization || user?.hospital || 'Metropolitan Academic Health System'}</span>
              </div>
              <div className="flex items-center gap-2.5 text-slate-700">
                <Stethoscope className="w-4 h-4 text-slate-400 shrink-0" />
                <span className="truncate">{user?.department || 'Department of Diagnostic & Interventional Radiology'}</span>
              </div>
              <div className="flex items-center gap-2.5 text-slate-700">
                <Award className="w-4 h-4 text-slate-400 shrink-0" />
                <span>NPI: <span className="font-mono text-slate-900">{user?.npiNumber || '1942083419'}</span></span>
              </div>
              <div className="flex items-center gap-2.5 text-slate-700 sm:col-span-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="text-emerald-900 font-medium">Digital Signing Authorization: Verified & Active (M11 Gate Ready)</span>
              </div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};
