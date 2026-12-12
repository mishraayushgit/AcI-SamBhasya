import React, { useMemo } from 'react';
import {
  Plus,
  AlertTriangle,
  ArrowRight,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import { useRouter } from '../../context/RouterContext';
import { useAuth } from '../../context/AuthContext';
import { useClinicalState } from '../../context/ClinicalStateContext';
import { INITIAL_PATIENTS } from '../../data/clinicalPatientStore';
import { cn } from '../../utils/cn';

export interface PendingSignOffItem {
  id: string;
  encounterId: string;
  patientId: string;
  patientName: string;
  mrn: string;
  age: number;
  gender: 'M' | 'F' | 'Other';
  specialty: string;
  encounterTime: string;
  elapsedHours: number;
  status: 'AI draft' | 'Needs review';
  chiefComplaint: string;
}

export interface TodayAppointmentItem {
  id: string;
  patientId: string;
  patientName: string;
  mrn: string;
  age: number;
  gender: 'M' | 'F';
  timeSlot: string;
  visitType: string;
  status: 'Upcoming' | 'In progress' | 'Note ready';
  chiefComplaint: string;
}

export interface ClinicalAlert {
  id: string;
  severity: 'critical' | 'warning';
  title: string;
  description: string;
  actionLabel?: string;
  actionRoute?: string;
}

export const DashboardPlaceholderView: React.FC = () => {
  const { navigate } = useRouter();
  const { session } = useAuth();
  const { setCurrentPatient, setCurrentEncounter } = useClinicalState();

  const doctorName = session.user?.name || 'Attending Clinician';
  const department = session.user?.department || 'Internal Medicine';
  const facility = 'Metropolitan Academic Health System';

  // Greeting by hour of day
  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  }, []);

  // 1. Pending sign-off list (Oldest first)
  const pendingNotes: PendingSignOffItem[] = [
    {
      id: 'p-1',
      encounterId: 'ENC-2026-00984',
      patientId: 'pt-20481',
      patientName: 'Rahul Sharma',
      mrn: 'MRN-20481',
      age: 34,
      gender: 'M',
      specialty: 'Internal Medicine',
      encounterTime: '10:30 AM',
      elapsedHours: 26,
      status: 'AI draft',
      chiefComplaint: 'Throbbing bilateral headache with photophobia',
    },
    {
      id: 'p-2',
      encounterId: 'enc-2026-0925-01',
      patientId: 'pt-89241',
      patientName: 'Arthur J. Pendelton',
      mrn: 'MRN-7840192',
      age: 64,
      gender: 'M',
      specialty: 'Internal Medicine',
      encounterTime: '11:15 AM',
      elapsedHours: 5,
      status: 'AI draft',
      chiefComplaint: 'Exertional dyspnea and bilateral ankle swelling',
    },
    {
      id: 'p-3',
      encounterId: 'enc-2026-0924-02',
      patientId: 'pt-30912',
      patientName: 'David K. Miller',
      mrn: 'MRN-410892',
      age: 58,
      gender: 'M',
      specialty: 'Internal Medicine',
      encounterTime: '02:45 PM',
      elapsedHours: 2,
      status: 'Needs review',
      chiefComplaint: 'Persistent dry cough and nocturnal wheezing',
    },
  ];

  // 2. Today's Appointments
  const todayAppointments: TodayAppointmentItem[] = [
    {
      id: 'sch-1',
      patientId: 'pt-55201',
      patientName: 'Meera Iyer',
      mrn: 'MRN-552019',
      age: 42,
      gender: 'F',
      timeSlot: '09:00 AM',
      visitType: 'Follow-up',
      status: 'In progress',
      chiefComplaint: 'Rheumatoid arthritis joint pain assessment',
    },
    {
      id: 'sch-2',
      patientId: 'pt-99410',
      patientName: "Margaret O'Connor",
      mrn: 'MRN-9941024',
      age: 71,
      gender: 'F',
      timeSlot: '11:30 AM',
      visitType: 'Review',
      status: 'Note ready',
      chiefComplaint: 'Brain MRI imaging protocol review',
    },
    {
      id: 'sch-3',
      patientId: 'pt-39012',
      patientName: 'Sunita Patel',
      mrn: 'MRN-390124',
      age: 49,
      gender: 'F',
      timeSlot: '02:15 PM',
      visitType: 'Consultation',
      status: 'Upcoming',
      chiefComplaint: 'Type 2 diabetes glycemic review',
    },
    {
      id: 'sch-4',
      patientId: 'pt-66120',
      patientName: 'Vikramaditya Sengupta',
      mrn: 'MRN-661209',
      age: 53,
      gender: 'M',
      timeSlot: '04:00 PM',
      visitType: 'Checkup',
      status: 'Upcoming',
      chiefComplaint: 'Essential hypertension routine review',
    },
  ];

  // 3. Alerts (ONLY rendered when non-empty)
  const activeAlerts: ClinicalAlert[] = [
    {
      id: 'alt-1',
      severity: 'warning',
      title: 'Delayed Sign-Off Alert',
      description: '1 encounter for Rahul Sharma (MRN-20481) has been pending signature for >24 hours.',
      actionLabel: 'Review Note',
      actionRoute: '/app/notes',
    },
  ];

  // Counts for the 3 summary metrics
  const pendingCount = pendingNotes.length;
  const draftsCount = 2;
  const todayCount = todayAppointments.length;

  const handleStartConsultation = (appointment?: TodayAppointmentItem) => {
    if (appointment) {
      const matched = INITIAL_PATIENTS.find((p) => p.id === appointment.patientId);
      if (matched) {
        setCurrentPatient(matched);
      }
    }
    navigate('/app/consultations/new');
  };

  const handleReviewNote = (note: PendingSignOffItem) => {
    const matched = INITIAL_PATIENTS.find((p) => p.id === note.patientId);
    if (matched) {
      setCurrentPatient(matched);
    }
    const pat = matched || {
      id: note.patientId,
      mrn: note.mrn,
      fullName: note.patientName,
      gender: note.gender === 'M' ? 'male' : 'female',
      dateOfBirth: '1990-01-01',
      age: note.age,
      primaryLanguage: 'English',
      knownAllergies: [],
      chronicConditions: [],
    };
    setCurrentEncounter({
      id: note.encounterId,
      patientId: note.patientId,
      patient: pat as any,
      clinicianId: 'doc-1',
      clinicianName: doctorName,
      date: new Date().toISOString(),
      type: 'follow_up',
      status: 'ready_for_review',
      summary: note.chiefComplaint,
    });
    navigate('/app/notes');
  };

  return (
    <div className="min-h-full bg-white text-[#1B2430] p-6 font-sans">
      <div className="max-w-[1200px] mx-auto space-y-6">
        {/* 1. HEADER WITH GREETING & PRIMARY START BUTTON */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E3E6EA]">
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-[#1B2430]">
              {greeting}, {doctorName}
            </h1>
            <p className="text-xs text-[#5B6673] mt-1">
              {department} · {facility}
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleStartConsultation()}
            className="px-4 py-2 bg-[#0B5E6B] hover:bg-[#084953] text-white text-xs font-semibold rounded-[4px] transition-colors cursor-pointer inline-flex items-center gap-1.5 self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            Start consultation
          </button>
        </div>

        {/* 2. SLIM SUMMARY ROW (3 NUMBERS: PENDING SIGN-OFF, DRAFTS, TODAY) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 bg-white border border-[#E3E6EA] rounded-[6px] divide-y sm:divide-y-0 sm:divide-x divide-[#E3E6EA]">
          <div className="p-4 flex items-center justify-between">
            <div>
              <div className="text-[11px] font-medium text-[#5B6673] uppercase tracking-wider">
                Pending sign-off
              </div>
              <div className="text-2xl font-bold tracking-tight text-[#1B2430] tabular-nums font-mono mt-0.5">
                {pendingCount}
              </div>
            </div>
            <span className="text-xs text-[#B54708] font-medium">Requires signature</span>
          </div>

          <div className="p-4 flex items-center justify-between">
            <div>
              <div className="text-[11px] font-medium text-[#5B6673] uppercase tracking-wider">
                Drafts
              </div>
              <div className="text-2xl font-bold tracking-tight text-[#1B2430] tabular-nums font-mono mt-0.5">
                {draftsCount}
              </div>
            </div>
            <span className="text-xs text-[#5B6673]">Auto-saved</span>
          </div>

          <div className="p-4 flex items-center justify-between">
            <div>
              <div className="text-[11px] font-medium text-[#5B6673] uppercase tracking-wider">
                Today
              </div>
              <div className="text-2xl font-bold tracking-tight text-[#1B2430] tabular-nums font-mono mt-0.5">
                {todayCount}
              </div>
            </div>
            <span className="text-xs text-[#0B5E6B] font-medium">Scheduled patients</span>
          </div>
        </div>

        {/* 3. ALERTS (ONLY WHEN PRESENT) */}
        {activeAlerts.length > 0 && (
          <div className="space-y-2">
            {activeAlerts.map((alert) => (
              <div
                key={alert.id}
                className="p-3 bg-white border border-[#FDB022] rounded-[4px] flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <AlertTriangle className="w-4 h-4 text-[#B54708] shrink-0" />
                  <div className="min-w-0 text-xs">
                    <span className="font-semibold text-[#1B2430] mr-2">
                      {alert.title}:
                    </span>
                    <span className="text-[#5B6673] truncate">
                      {alert.description}
                    </span>
                  </div>
                </div>
                {alert.actionLabel && alert.actionRoute && (
                  <button
                    type="button"
                    onClick={() => navigate(alert.actionRoute as any)}
                    className="px-2.5 py-1 text-xs text-[#0B5E6B] hover:text-[#084953] font-medium shrink-0 cursor-pointer inline-flex items-center gap-1"
                  >
                    <span>{alert.actionLabel}</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        {/* 4. PENDING SIGN-OFF TABLE */}
        <div className="bg-white border border-[#E3E6EA] rounded-[6px] overflow-hidden">
          <div className="px-4 py-3 border-b border-[#E3E6EA] flex items-center justify-between">
            <div>
              <h2 className="text-xs font-semibold text-[#1B2430]">
                Pending Sign-Off ({pendingNotes.length})
              </h2>
              <p className="text-[11px] text-[#5B6673]">
                Encounters transcribed and formatted by AI, awaiting clinical validation.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/app/notes')}
              className="text-xs text-[#0B5E6B] hover:underline cursor-pointer font-medium"
            >
              Open all notes
            </button>
          </div>

          {pendingNotes.length === 0 ? (
            <div className="py-8 text-center text-xs text-[#5B6673]">
              All encounter notes have been signed and delivered to EHR.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-[#E3E6EA] text-[11px] text-[#5B6673] bg-[#FAFAFA]">
                    <th className="py-2.5 px-4 font-medium">Patient</th>
                    <th className="py-2.5 px-4 font-medium">Specialty</th>
                    <th className="py-2.5 px-4 font-medium">Encounter Time</th>
                    <th className="py-2.5 px-4 font-medium">Elapsed</th>
                    <th className="py-2.5 px-4 font-medium">Status</th>
                    <th className="py-2.5 px-4 font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E3E6EA]">
                  {pendingNotes.map((note) => {
                    const isOverdue = note.elapsedHours >= 24;
                    return (
                      <tr
                        key={note.id}
                        className="hover:bg-[#F6F7F9] transition-colors"
                      >
                        <td className="py-3 px-4 font-medium text-[#1B2430]">
                          <div>{note.patientName}</div>
                          <div className="text-[11px] font-mono text-[#5B6673]">
                            {note.mrn} · {note.age}
                            {note.gender}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-[#5B6673]">
                          {note.specialty}
                        </td>
                        <td className="py-3 px-4 tabular-nums text-[#5B6673]">
                          {note.encounterTime}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={cn(
                              'tabular-nums font-mono',
                              isOverdue
                                ? 'text-[#B42318] font-semibold'
                                : 'text-[#5B6673]'
                            )}
                          >
                            {note.elapsedHours}h ago
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <span className="inline-flex items-center gap-1.5 font-medium text-[#1B2430]">
                            <span
                              className={cn(
                                'w-2 h-2 rounded-full',
                                note.status === 'Needs review' ? 'bg-[#B54708]' : 'bg-[#0B5E6B]'
                              )}
                            />
                            {note.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => handleReviewNote(note)}
                            className="px-3 py-1.5 bg-[#0B5E6B] hover:bg-[#084953] text-white text-xs font-semibold rounded-[4px] transition-colors cursor-pointer"
                          >
                            Review & sign
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* 5. TODAY'S APPOINTMENTS */}
        <div className="bg-white border border-[#E3E6EA] rounded-[6px] overflow-hidden">
          <div className="px-4 py-3 border-b border-[#E3E6EA] flex items-center justify-between">
            <div>
              <h2 className="text-xs font-semibold text-[#1B2430]">
                Today's Appointments ({todayAppointments.length})
              </h2>
              <p className="text-[11px] text-[#5B6673]">
                Outpatient clinic schedule for current shift.
              </p>
            </div>
            <span className="text-[11px] text-[#5B6673] font-mono">
              Clinic A · Room 4
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-[#E3E6EA] text-[11px] text-[#5B6673] bg-[#FAFAFA]">
                  <th className="py-2.5 px-4 font-medium">Time</th>
                  <th className="py-2.5 px-4 font-medium">Patient</th>
                  <th className="py-2.5 px-4 font-medium">Visit Type</th>
                  <th className="py-2.5 px-4 font-medium">Chief Complaint</th>
                  <th className="py-2.5 px-4 font-medium">Status</th>
                  <th className="py-2.5 px-4 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E3E6EA]">
                {todayAppointments.map((appt) => (
                  <tr
                    key={appt.id}
                    className="hover:bg-[#F6F7F9] transition-colors"
                  >
                    <td className="py-3 px-4 tabular-nums font-mono text-[#5B6673]">
                      {appt.timeSlot}
                    </td>
                    <td className="py-3 px-4 font-medium text-[#1B2430]">
                      <div>{appt.patientName}</div>
                      <div className="text-[11px] font-mono text-[#5B6673]">
                        {appt.mrn} · {appt.age}
                        {appt.gender}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-[#5B6673]">
                      {appt.visitType}
                    </td>
                    <td className="py-3 px-4 text-[#5B6673] max-w-[280px] truncate">
                      {appt.chiefComplaint}
                    </td>
                    <td className="py-3 px-4">
                      {appt.status === 'In progress' && (
                        <span className="inline-flex items-center gap-1.5 text-[#0B5E6B] font-medium">
                          <span className="w-2 h-2 rounded-full bg-[#0B5E6B] animate-pulse" />
                          In progress
                        </span>
                      )}
                      {appt.status === 'Note ready' && (
                        <span className="inline-flex items-center gap-1.5 text-[#027A48] font-medium">
                          <span className="w-2 h-2 rounded-full bg-[#027A48]" />
                          Note ready
                        </span>
                      )}
                      {appt.status === 'Upcoming' && (
                        <span className="inline-flex items-center gap-1.5 text-[#5B6673] font-medium">
                          <span className="w-2 h-2 rounded-full bg-[#A4ACB9]" />
                          Upcoming
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      {appt.status === 'Note ready' ? (
                        <button
                          type="button"
                          onClick={() => navigate('/app/notes')}
                          className="px-2.5 py-1 text-xs border border-[#E3E6EA] hover:bg-[#F6F7F9] text-[#0B5E6B] font-medium rounded-[4px] cursor-pointer"
                        >
                          Review Note
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleStartConsultation(appt)}
                          className="px-2.5 py-1 text-xs bg-[#0B5E6B] hover:bg-[#084953] text-white font-medium rounded-[4px] cursor-pointer"
                        >
                          Start
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
