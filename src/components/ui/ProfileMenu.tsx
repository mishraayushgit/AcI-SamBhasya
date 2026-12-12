import React, { useState, useRef, useEffect } from 'react';
import {
  User,
  Settings,
  HelpCircle,
  LogOut,
  ChevronDown,
  ShieldCheck,
  Building,
  Check,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useRouter } from '../../context/RouterContext';
import { Avatar } from './Avatar';
import { cn } from '../../utils/cn';

export interface ProfileMenuProps {
  className?: string;
  align?: 'left' | 'right';
}

export const ProfileMenu: React.FC<ProfileMenuProps> = ({
  className,
  align = 'right',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const { session, logout } = useAuth();
  const { navigate } = useRouter();

  const user = session.user;
  const clinicianName = user?.name || 'Attending Clinician';
  const clinicianRole = user?.role || 'Physician';
  const organization = user?.organization || user?.hospital || 'Metropolitan Health';

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const handleLogout = () => {
    logout();
    setIsOpen(false);
    navigate('/login');
  };

  return (
    <div ref={containerRef} className={cn('relative inline-block text-left select-none', className)}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        className={cn(
          'flex items-center gap-2.5 p-1 pl-1.5 pr-2.5 rounded-lg border transition-all cursor-pointer text-left',
          isOpen
            ? 'bg-slate-100/90 border-slate-300 ring-1 ring-slate-300'
            : 'bg-white hover:bg-slate-50 border-slate-200/90 hover:border-slate-300 shadow-2xs'
        )}
      >
        <Avatar name={clinicianName} size="sm" statusIndicator="online" />
        <div className="hidden xl:block text-left">
          <div className="text-xs font-semibold text-slate-800 leading-tight truncate max-w-[130px]">
            {clinicianName}
          </div>
          <div className="text-[10px] text-teal-800 font-medium leading-none mt-0.5 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-teal-600 inline-block" />
            <span>Role: {clinicianRole}</span>
          </div>
        </div>
        <ChevronDown
          className={cn(
            'w-3.5 h-3.5 text-slate-400 transition-transform duration-150',
            isOpen && 'transform rotate-180 text-slate-600'
          )}
        />
      </button>

      {isOpen && (
        <div
          role="menu"
          className={cn(
            'absolute z-50 mt-1.5 w-64 rounded-lg bg-white border border-slate-200/90 shadow-lg py-1.5 focus:outline-none animate-in fade-in-50 zoom-in-95',
            align === 'right' ? 'right-0' : 'left-0'
          )}
        >
          {/* Menu Header Identity Box */}
          <div className="px-3.5 py-2.5 border-b border-slate-100 bg-slate-50/60 mb-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900 tracking-tight">
                {user?.salutation ? `${user.salutation} ` : ''}{clinicianName}
              </span>
              <span className="text-[10px] font-mono font-bold text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200">
                {user?.clinicianControlId || 'MED-M-8492'}
              </span>
            </div>
            <div className="text-[11px] text-slate-500 truncate mt-0.5">
              {user?.email || 'clinician@hospital.org'}
            </div>
            <div className="text-[10px] text-slate-400 mt-1 flex items-center justify-between">
              <span className="truncate">{organization}</span>
              <span className="text-emerald-600 font-semibold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                Verified
              </span>
            </div>
          </div>

          {/* Quick Context Items */}
          <div className="px-1 space-y-0.5">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setIsOpen(false);
                navigate('/app/profile');
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-slate-700 hover:text-slate-900 hover:bg-slate-50 rounded-md transition-colors cursor-pointer text-left"
            >
              <User className="w-3.5 h-3.5 text-slate-400" />
              <span>Clinician Profile & NPI</span>
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setIsOpen(false);
                navigate('/app/settings');
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-slate-700 hover:text-slate-900 hover:bg-slate-50 rounded-md transition-colors cursor-pointer text-left"
            >
              <Settings className="w-3.5 h-3.5 text-slate-400" />
              <span>Workstation Settings</span>
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setIsOpen(false);
                navigate('/app/help');
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-slate-700 hover:text-slate-900 hover:bg-slate-50 rounded-md transition-colors cursor-pointer text-left"
            >
              <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
              <span>Help & Clinical Support</span>
            </button>
          </div>

          {/* Clinical Verification Status */}
          <div className="my-1.5 px-3 py-1.5 mx-1 bg-emerald-50/70 border border-emerald-100 rounded text-[11px] text-emerald-800 flex items-center justify-between">
            <div className="flex items-center gap-1.5 font-medium">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>M11 Gate Authorized</span>
            </div>
            <Check className="w-3 h-3 text-emerald-600" />
          </div>

          {/* Sign Out */}
          <div className="pt-1 border-t border-slate-100 px-1">
            <button
              type="button"
              role="menuitem"
              onClick={handleLogout}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-rose-600 hover:text-rose-700 hover:bg-rose-50 rounded-md transition-colors cursor-pointer text-left font-medium"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out Workstation</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
