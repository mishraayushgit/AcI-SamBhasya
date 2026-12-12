import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Menu,
  Bell,
  HelpCircle,
  ChevronDown,
  X,
  Search,
  User,
  Lock,
  Building,
  LogOut,
} from 'lucide-react';
import { useRouter } from '../../context/RouterContext';
import { useAuth } from '../../context/AuthContext';
import { useClinicalState } from '../../context/ClinicalStateContext';
import { INITIAL_PATIENTS } from '../../data/clinicalPatientStore';
import { BrandMark } from '../ui/BrandMark';
import { cn } from '../../utils/cn';

export interface TopbarProps {
  onToggleSidebar?: () => void;
  facilityName?: string;
}

export const Topbar: React.FC<TopbarProps> = ({
  onToggleSidebar,
  facilityName = 'Metropolitan Academic Health System',
}) => {
  const { navigate } = useRouter();
  const { session, logout } = useAuth();
  const { setCurrentPatient } = useClinicalState();

  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  // Connection State: 'connected' | 'syncing' | 'offline'
  const [connectionStatus] = useState<'connected' | 'syncing' | 'offline'>('connected');

  const notificationsRef = useRef<HTMLDivElement>(null);
  const helpRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  // Detect OS for shortcut hint (⌘K for Mac, Ctrl K for Windows/Linux)
  const isMac = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return /Mac|iPod|iPhone|iPad/.test(navigator.userAgent || navigator.platform || '');
  }, []);
  const shortcutHint = isMac ? '⌘K' : 'Ctrl K';

  // Active logged-in clinician identity (refreshes automatically on login / profile update)
  const resolvedName = session.user?.name || 'Attending Clinician';
  const cleanNameParts = resolvedName
    .replace(/^Dr\.?\s+/i, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const computedInitials =
    cleanNameParts.length >= 2
      ? `${cleanNameParts[0][0]}${cleanNameParts[cleanNameParts.length - 1][0]}`.toUpperCase()
      : (cleanNameParts[0]?.slice(0, 2) || 'CL').toUpperCase();

  const currentUser = {
    name: resolvedName,
    role: session.user?.role || 'Attending Physician',
    department: session.user?.department || 'Clinical Medicine',
    initials: computedInitials,
  };

  // Search Results
  const matchedPatients = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase();
    return INITIAL_PATIENTS.filter(
      (p) => p.fullName.toLowerCase().includes(q) || p.mrn.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (notificationsRef.current && !notificationsRef.current.contains(e.target as Node)) {
        setNotificationsOpen(false);
      }
      if (helpRef.current && !helpRef.current.contains(e.target as Node)) {
        setHelpOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  // Global shortcuts: Ctrl+K / Cmd+K (search), N (new consultation), R (review next pending)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        const searchInput = document.getElementById('global-patient-search') as HTMLInputElement | null;
        searchInput?.focus();
        return;
      }

      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const target = e.target as HTMLElement | null;
      const isEditable =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);
      if (isEditable) return;

      if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        navigate('/app/consultations/new');
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        navigate('/app/notes');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [navigate]);

  const handleLogout = () => {
    setUserMenuOpen(false);
    logout();
    navigate('/login');
  };

  const sampleNotifications = [
    {
      id: 'notif-1',
      title: 'Encounter #1042 awaiting attending signature',
      time: '12m ago',
    },
    {
      id: 'notif-2',
      title: 'EHR transmission successful for Margaret O\'Connor',
      time: '45m ago',
    },
    {
      id: 'notif-3',
      title: 'ICD-10 coding review pending (3 codes)',
      time: '2h ago',
    },
  ];

  return (
    <header className="h-14 bg-white border-b border-[#E3E6EA] px-4 md:px-6 flex items-center justify-between gap-4 shrink-0 z-20 select-none font-sans text-[#1B2430]">
      {/* ─────────────────────────────────────────────────────────────
          LEFT: Logo + Facility Name + Sidebar Toggle
         ───────────────────────────────────────────────────────────── */}
      <div className="flex items-center gap-3 shrink-0">
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label="Toggle navigation sidebar"
          className="p-1.5 text-[#5B6673] hover:text-[#1B2430] hover:bg-[#F6F7F9] rounded-[4px] transition-colors cursor-pointer"
        >
          <Menu className="w-4 h-4" />
        </button>

        <div
          onClick={() => navigate('/app/dashboard')}
          className="flex items-center gap-2 cursor-pointer"
        >
          <BrandMark className="w-6 h-6" />
          <span className="font-semibold text-sm text-[#1B2430] tracking-tight">
            ACI-SAMBHASYA
          </span>
          <span className="text-[#E3E6EA]">/</span>
          <span className="text-xs text-[#5B6673] font-normal truncate max-w-[140px] sm:max-w-none">
            {facilityName}
          </span>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          CENTER: Patient Search (max-width 560px, no mic, OS shortcut)
         ───────────────────────────────────────────────────────────── */}
      <div ref={searchContainerRef} className="flex-1 max-w-[560px] mx-2 relative">
        <div className="relative flex items-center w-full">
          <Search className="w-3.5 h-3.5 absolute left-3 text-[#5B6673] pointer-events-none" />
          <input
            id="global-patient-search"
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setSearchFocused(true);
            }}
            placeholder="Search patient name or MRN"
            className="w-full pl-9 pr-14 py-1.5 text-xs bg-white border border-[#E3E6EA] rounded-[4px] text-[#1B2430] placeholder-[#5B6673] focus:outline-none focus:ring-1 focus:ring-[#0B5E6B] focus:border-[#0B5E6B] transition-all"
          />
          <span className="absolute right-2.5 text-[11px] font-mono text-[#5B6673] bg-[#F6F7F9] border border-[#E3E6EA] px-1.5 py-0.5 rounded-[2px] pointer-events-none">
            {shortcutHint}
          </span>
        </div>

        {/* Patient Fast Search Results Dropdown */}
        {searchFocused && searchQuery.trim().length > 0 && (
          <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-[4px] border border-[#E3E6EA] shadow-none overflow-hidden z-50 text-xs">
            <div className="px-3 py-1.5 bg-[#F6F7F9] border-b border-[#E3E6EA] flex items-center justify-between text-[11px] font-medium text-[#5B6673]">
              <span>Patients</span>
              <span className="tabular-nums">{matchedPatients.length} match(es)</span>
            </div>

            {matchedPatients.length > 0 ? (
              <div className="divide-y divide-[#E3E6EA] max-h-64 overflow-y-auto">
                {matchedPatients.map((p) => (
                  <div
                    key={p.id}
                    onClick={() => {
                      setCurrentPatient(p);
                      navigate(`/app/patients/${p.id}`);
                      setSearchFocused(false);
                      setSearchQuery('');
                    }}
                    className="p-2.5 hover:bg-[#F6F7F9] flex items-center justify-between cursor-pointer transition-colors"
                  >
                    <div>
                      <span className="font-semibold text-[#1B2430] block">{p.fullName}</span>
                      <span className="text-[11px] text-[#5B6673] tabular-nums">
                        {p.mrn} · {p.age}y · Last visit: {p.lastEncounterDate}
                      </span>
                    </div>
                    <span className="text-[11px] text-[#0B5E6B] font-medium">
                      Open chart →
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-3 text-center text-[#5B6673]">
                No patients found matching "{searchQuery}".
              </div>
            )}
          </div>
        )}
      </div>

      {/* ─────────────────────────────────────────────────────────────
          RIGHT: Ordered 32px equal-height elements:
          1. Connection Status
          2. Notifications Bell
          3. Help (?) Popover
          4. User Menu
         ───────────────────────────────────────────────────────────── */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        {/* 1. Connection status: 8px dot + text */}
        <div
          className="h-8 px-2.5 flex items-center gap-2 text-xs text-[#5B6673] rounded-[4px]"
          title="System connectivity status"
        >
          <span
            className={cn(
              'w-2 h-2 rounded-full shrink-0',
              connectionStatus === 'connected' && 'bg-[#067647]',
              connectionStatus === 'syncing' && 'bg-[#B54708]',
              connectionStatus === 'offline' && 'bg-[#B42318]'
            )}
          />
          <span className="hidden xl:inline text-xs font-normal">
            {connectionStatus === 'connected' && 'Connected'}
            {connectionStatus === 'syncing' && 'Syncing'}
            {connectionStatus === 'offline' && 'Offline - drafts saved locally'}
          </span>
        </div>

        {/* 2. Notifications bell with numeric count */}
        <div ref={notificationsRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setNotificationsOpen(!notificationsOpen);
              setHelpOpen(false);
              setUserMenuOpen(false);
            }}
            aria-label="Notifications"
            className="h-8 px-2 flex items-center gap-1 text-[#5B6673] hover:text-[#1B2430] hover:bg-[#F6F7F9] rounded-[4px] transition-colors cursor-pointer"
          >
            <Bell className="w-4 h-4" />
            <span className="text-[11px] font-medium text-[#1B2430] tabular-nums">
              {sampleNotifications.length}
            </span>
          </button>

          {notificationsOpen && (
            <div className="absolute right-0 mt-1 w-72 rounded-[4px] bg-white border border-[#E3E6EA] py-2 z-50 text-xs">
              <div className="px-3 pb-2 border-b border-[#E3E6EA] flex items-center justify-between">
                <span className="font-semibold text-[#1B2430]">Notifications</span>
                <span className="text-[11px] text-[#5B6673] tabular-nums">3 unread</span>
              </div>
              <div className="divide-y divide-[#E3E6EA] max-h-60 overflow-y-auto">
                {sampleNotifications.map((n) => (
                  <div key={n.id} className="p-3 hover:bg-[#F6F7F9] transition-colors cursor-pointer">
                    <p className="font-medium text-[#1B2430] leading-snug">{n.title}</p>
                    <p className="text-[11px] text-[#5B6673] mt-0.5">{n.time}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* 3. Help (?) Popover */}
        <div ref={helpRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setHelpOpen(!helpOpen);
              setNotificationsOpen(false);
              setUserMenuOpen(false);
            }}
            aria-label="Keyboard shortcuts and help"
            className="h-8 w-8 flex items-center justify-center text-[#5B6673] hover:text-[#1B2430] hover:bg-[#F6F7F9] rounded-[4px] transition-colors cursor-pointer"
          >
            <HelpCircle className="w-4 h-4" />
          </button>

          {helpOpen && (
            <div className="absolute right-0 mt-1 w-64 rounded-[4px] bg-white border border-[#E3E6EA] p-3 z-50 text-xs">
              <div className="flex items-center justify-between pb-2 border-b border-[#E3E6EA] mb-2 font-semibold text-[#1B2430]">
                <span>Keyboard shortcuts</span>
                <button
                  type="button"
                  onClick={() => setHelpOpen(false)}
                  className="text-[#5B6673] hover:text-[#1B2430]"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <ul className="space-y-2 text-[#5B6673]">
                <li className="flex justify-between items-center">
                  <span>New consultation</span>
                  <kbd className="px-1.5 py-0.5 bg-[#F6F7F9] border border-[#E3E6EA] rounded-[2px] text-[11px] text-[#1B2430]">N</kbd>
                </li>
                <li className="flex justify-between items-center">
                  <span>Review next pending</span>
                  <kbd className="px-1.5 py-0.5 bg-[#F6F7F9] border border-[#E3E6EA] rounded-[2px] text-[11px] text-[#1B2430]">R</kbd>
                </li>
                <li className="flex justify-between items-center">
                  <span>Patient search</span>
                  <kbd className="px-1.5 py-0.5 bg-[#F6F7F9] border border-[#E3E6EA] rounded-[2px] text-[11px] text-[#1B2430]">{shortcutHint}</kbd>
                </li>
              </ul>
            </div>
          )}
        </div>

        {/* 4. User menu: Neutral avatar initials, name, Role · Department */}
        <div ref={userMenuRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setUserMenuOpen(!userMenuOpen);
              setNotificationsOpen(false);
              setHelpOpen(false);
            }}
            aria-label="User account menu"
            className="h-8 pl-1 pr-2 flex items-center gap-2 hover:bg-[#F6F7F9] rounded-[4px] transition-colors cursor-pointer text-left"
          >
            <div className="w-7 h-7 rounded-full bg-[#E3E6EA] text-[#1B2430] font-medium text-xs flex items-center justify-center shrink-0">
              {currentUser.initials}
            </div>
            <div className="hidden lg:block leading-tight">
              <span className="text-xs font-semibold text-[#1B2430] block truncate max-w-[140px]">
                {currentUser.name}
              </span>
              <span className="text-[11px] text-[#5B6673] block truncate max-w-[140px]">
                {currentUser.role} · {currentUser.department}
              </span>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-[#5B6673]" />
          </button>

          {userMenuOpen && (
            <div className="absolute right-0 mt-1 w-56 rounded-[4px] bg-white border border-[#E3E6EA] py-1 z-50 text-xs">
              <div className="px-3 py-2 border-b border-[#E3E6EA]">
                <p className="font-semibold text-[#1B2430]">{currentUser.name}</p>
                <p className="text-[11px] text-[#5B6673]">{currentUser.role} · {currentUser.department}</p>
                <p className="text-[10px] text-[#5B6673] mt-0.5">{facilityName}</p>
              </div>

              <div className="py-1">
                <button
                  type="button"
                  onClick={() => {
                    setUserMenuOpen(false);
                    navigate('/app/settings');
                  }}
                  className="w-full px-3 py-1.5 text-left text-[#1B2430] hover:bg-[#F6F7F9] flex items-center gap-2 cursor-pointer"
                >
                  <User className="w-3.5 h-3.5 text-[#5B6673]" />
                  <span>Profile</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setUserMenuOpen(false);
                    navigate('/app/settings');
                  }}
                  className="w-full px-3 py-1.5 text-left text-[#1B2430] hover:bg-[#F6F7F9] flex items-center gap-2 cursor-pointer"
                >
                  <Lock className="w-3.5 h-3.5 text-[#5B6673]" />
                  <span>Lock screen</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setUserMenuOpen(false);
                    navigate('/app/settings');
                  }}
                  className="w-full px-3 py-1.5 text-left text-[#1B2430] hover:bg-[#F6F7F9] flex items-center gap-2 cursor-pointer"
                >
                  <Building className="w-3.5 h-3.5 text-[#5B6673]" />
                  <span>Switch facility</span>
                </button>
              </div>

              <div className="border-t border-[#E3E6EA] pt-1">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full px-3 py-1.5 text-left text-[#B42318] hover:bg-[#F6F7F9] flex items-center gap-2 cursor-pointer font-medium"
                >
                  <LogOut className="w-3.5 h-3.5 text-[#B42318]" />
                  <span>Sign out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
