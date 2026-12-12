import React, { useState } from 'react';
import {
  RotateCcw,
  Check,
  AlertTriangle,
  Play,
  ArrowRight,
  ExternalLink,
  ShieldAlert,
  Clock,
  Layers,
  FileCheck,
  CheckCircle2,
} from 'lucide-react';
import { useRouter } from '../../context/RouterContext';
import { useClinicalState } from '../../context/ClinicalStateContext';
import { cn } from '../../utils/cn';

export interface ReturnedCorrectionItem {
  id: string;
  encounterId: string;
  patientName: string;
  mrn: string;
  reviewer: string;
  comment: string;
  returnedAt: string;
}

export interface IncompleteRecordingItem {
  id: string;
  encounterId: string;
  patientName: string;
  startedAt: string;
  duration: string;
  status: 'Interrupted' | 'Upload failed';
}

export interface ProcessingQueueItem {
  id: string;
  encounterId: string;
  patientName: string;
  step: 'Transcribing' | 'Generating note' | 'Failed';
  progressPercent: number;
}

export interface CodingReviewItem {
  id: string;
  encounterId: string;
  patientName: string;
  code: string;
  system: 'ICD-10' | 'CPT';
  description: string;
}

export interface EhrDeliveryItem {
  id: string;
  encounterId: string;
  patientName: string;
  ehrSystem: string;
  status: 'Sent' | 'Pending' | 'Failed';
  timestamp: string;
}

export interface MissingConsentItem {
  id: string;
  patientId: string;
  patientName: string;
  mrn: string;
  appointmentTime: string;
}

export interface RecentlySignedItem {
  id: string;
  encounterId: string;
  patientName: string;
  mrn: string;
  specialty: string;
  signedAt: string;
  ehrStatus: 'Sent' | 'Pending' | 'Failed';
}

type QueueTab =
  | 'processing'
  | 'incomplete'
  | 'returned'
  | 'ehr'
  | 'coding'
  | 'consent'
  | 'signed';

export const QueuesPlaceholderView: React.FC = () => {
  const { navigate } = useRouter();
  const { setCurrentEncounter } = useClinicalState();

  const [activeTab, setActiveTab] = useState<QueueTab>('processing');

  // Queues Data
  const [processingQueue, setProcessingQueue] = useState<ProcessingQueueItem[]>([
    {
      id: 'prc-1',
      encounterId: 'ENC-2026-01002',
      patientName: 'Kavita Sundaram',
      step: 'Transcribing',
      progressPercent: 65,
    },
    {
      id: 'prc-2',
      encounterId: 'ENC-2026-01003',
      patientName: 'Farhan Zaidi',
      step: 'Generating note',
      progressPercent: 90,
    },
    {
      id: 'prc-3',
      encounterId: 'ENC-2026-00989',
      patientName: 'Vikram Joshi',
      step: 'Failed',
      progressPercent: 30,
    },
  ]);

  const [incompleteRecordings, setIncompleteRecordings] = useState<IncompleteRecordingItem[]>([
    {
      id: 'inc-1',
      encounterId: 'ENC-2026-00991',
      patientName: 'Rajesh K. Verma',
      startedAt: '12:10 PM',
      duration: '06:14',
      status: 'Interrupted',
    },
    {
      id: 'inc-2',
      encounterId: 'ENC-2026-00995',
      patientName: 'Ananya Gupta',
      startedAt: '01:40 PM',
      duration: '03:45',
      status: 'Upload failed',
    },
  ]);

  const [returnedNotes, setReturnedNotes] = useState<ReturnedCorrectionItem[]>([
    {
      id: 'ret-1',
      encounterId: 'ENC-2026-00812',
      patientName: 'Sunita Patel',
      mrn: 'MRN-390124',
      reviewer: 'Dr. A. Sen',
      comment: 'Please clarify differential diagnosis and confirm whether HbA1c repeat was ordered.',
      returnedAt: '45m ago',
    },
  ]);

  const [ehrDeliveries, setEhrDeliveries] = useState<EhrDeliveryItem[]>([
    {
      id: 'ehr-1',
      encounterId: 'ENC-2026-00950',
      patientName: 'Pooja Nair',
      ehrSystem: 'Epic Systems FHIR R4',
      status: 'Sent',
      timestamp: 'Today 11:42 AM',
    },
    {
      id: 'ehr-2',
      encounterId: 'ENC-2026-00951',
      patientName: 'Amitabh Sen',
      ehrSystem: 'Metropolitan HIS',
      status: 'Pending',
      timestamp: 'Today 12:05 PM',
    },
    {
      id: 'ehr-3',
      encounterId: 'ENC-2026-00948',
      patientName: 'Hema Malini Rao',
      ehrSystem: 'Cerner Millennium',
      status: 'Failed',
      timestamp: 'Today 10:18 AM',
    },
  ]);

  const [codingReviews, setCodingReviews] = useState<CodingReviewItem[]>([
    {
      id: 'code-1',
      encounterId: 'ENC-2026-00984',
      patientName: 'Rahul Sharma',
      code: 'G43.909',
      system: 'ICD-10',
      description: 'Migraine, unspecified, not intractable, without status migrainosus',
    },
    {
      id: 'code-2',
      encounterId: 'ENC-2026-00984',
      patientName: 'Rahul Sharma',
      code: '99214',
      system: 'CPT',
      description: 'Office or other outpatient visit, moderate medical decision making',
    },
    {
      id: 'code-3',
      encounterId: 'enc-2026-0925-01',
      patientName: 'Arthur J. Pendelton',
      code: 'I50.9',
      system: 'ICD-10',
      description: 'Heart failure, unspecified',
    },
  ]);

  const [missingConsents, setMissingConsents] = useState<MissingConsentItem[]>([
    {
      id: 'cst-1',
      patientId: 'pt-66120',
      patientName: 'Vikramaditya Sengupta',
      mrn: 'MRN-661209',
      appointmentTime: '04:00 PM',
    },
  ]);

  const [recentlySigned] = useState<RecentlySignedItem[]>([
    {
      id: 'sgn-1',
      encounterId: 'ENC-2026-00950',
      patientName: 'Pooja Nair',
      mrn: 'MRN-840192',
      specialty: 'Internal medicine',
      signedAt: '11:45 AM',
      ehrStatus: 'Sent',
    },
    {
      id: 'sgn-2',
      encounterId: 'ENC-2026-00947',
      patientName: 'Kunal Deshmukh',
      mrn: 'MRN-773912',
      specialty: 'Internal medicine',
      signedAt: '10:15 AM',
      ehrStatus: 'Sent',
    },
    {
      id: 'sgn-3',
      encounterId: 'ENC-2026-00942',
      patientName: 'Fatima Begum',
      mrn: 'MRN-489012',
      specialty: 'Pulmonology',
      signedAt: '09:20 AM',
      ehrStatus: 'Sent',
    },
  ]);

  // Queue tab counts
  const queueTabs = [
    { id: 'processing' as QueueTab, label: 'Processing', count: processingQueue.length },
    { id: 'incomplete' as QueueTab, label: 'Incomplete recordings', count: incompleteRecordings.length },
    { id: 'returned' as QueueTab, label: 'Returned for correction', count: returnedNotes.length },
    { id: 'ehr' as QueueTab, label: 'EHR delivery', count: ehrDeliveries.length },
    { id: 'coding' as QueueTab, label: 'Coding review', count: codingReviews.length },
    { id: 'consent' as QueueTab, label: 'Consent missing', count: missingConsents.length },
    { id: 'signed' as QueueTab, label: 'Recently signed', count: recentlySigned.length },
  ];

  return (
    <div className="min-h-full bg-white text-[#1B2430] p-6 font-sans">
      <div className="max-w-[1200px] mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E3E6EA]">
          <div>
            <div className="flex items-center gap-2">
              <Layers className="w-5 h-5 text-[#0B5E6B]" />
              <h1 className="text-xl font-semibold tracking-tight text-[#1B2430]">
                Clinical Queues
              </h1>
            </div>
            <p className="text-xs text-[#5B6673] mt-1">
              Background pipeline, transcription jobs, compliance checks, and external system deliveries.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/app/consultations/new')}
            className="px-3.5 py-2 bg-[#0B5E6B] hover:bg-[#084953] text-white text-xs font-semibold rounded-[4px] transition-colors cursor-pointer self-start sm:self-auto"
          >
            Start consultation
          </button>
        </div>

        {/* Tab Bar */}
        <div className="flex items-center gap-1 border-b border-[#E3E6EA] overflow-x-auto pb-px">
          {queueTabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'px-3 py-2 text-xs font-medium border-b-2 transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1.5',
                  isActive
                    ? 'border-[#0B5E6B] text-[#0B5E6B] font-semibold'
                    : 'border-transparent text-[#5B6673] hover:text-[#1B2430]'
                )}
              >
                <span>{tab.label}</span>
                <span
                  className={cn(
                    'text-[11px] tabular-nums font-mono',
                    isActive ? 'text-[#0B5E6B] font-semibold' : 'text-[#5B6673]'
                  )}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Queue Content Panel */}
        <div className="bg-white border border-[#E3E6EA] rounded-[6px] overflow-hidden">
          {/* 1. PROCESSING QUEUE */}
          {activeTab === 'processing' && (
            <div className="p-4 space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-[#E3E6EA]">
                <div className="text-xs font-semibold text-[#1B2430]">
                  Active Background Jobs ({processingQueue.length})
                </div>
                <span className="text-[11px] text-[#5B6673]">
                  Auto-updates via WebSocket
                </span>
              </div>
              {processingQueue.length === 0 ? (
                <div className="py-8 text-center text-xs text-[#5B6673]">
                  No active processing jobs. All audio and notes processed.
                </div>
              ) : (
                <div className="divide-y divide-[#E3E6EA]">
                  {processingQueue.map((item) => (
                    <div key={item.id} className="py-3 flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[#1B2430]">
                          {item.patientName}
                        </div>
                        <div className="text-[11px] text-[#5B6673]">
                          Encounter {item.encounterId}
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-36 text-right">
                          <div className="flex items-center justify-end gap-1.5 text-[11px] font-medium text-[#1B2430]">
                            {item.step === 'Failed' ? (
                              <span className="text-[#B42318] flex items-center gap-1">
                                <span className="w-2 h-2 rounded-full bg-[#B42318]" />
                                Failed
                              </span>
                            ) : (
                              <span className="text-[#0B5E6B] flex items-center gap-1">
                                <span className="w-2 h-2 rounded-full bg-[#0B5E6B] animate-pulse" />
                                {item.step}
                              </span>
                            )}
                            <span className="text-[#5B6673] tabular-nums font-mono">
                              {item.progressPercent}%
                            </span>
                          </div>
                          <div className="w-full bg-[#E3E6EA] h-1.5 rounded-[2px] overflow-hidden mt-1">
                            <div
                              className={cn(
                                'h-full transition-all duration-300',
                                item.step === 'Failed' ? 'bg-[#B42318]' : 'bg-[#0B5E6B]'
                              )}
                              style={{ width: `${item.progressPercent}%` }}
                            />
                          </div>
                        </div>
                        {item.step === 'Failed' && (
                          <button
                            type="button"
                            onClick={() => {
                              setProcessingQueue((prev) =>
                                prev.map((q) =>
                                  q.id === item.id
                                    ? { ...q, step: 'Transcribing', progressPercent: 50 }
                                    : q
                                )
                              );
                            }}
                            className="px-2.5 py-1 text-xs border border-[#E3E6EA] hover:bg-[#F6F7F9] text-[#1B2430] rounded-[4px] cursor-pointer flex items-center gap-1"
                          >
                            <RotateCcw className="w-3 h-3" />
                            Retry
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 2. INCOMPLETE RECORDINGS */}
          {activeTab === 'incomplete' && (
            <div className="p-4 space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-[#E3E6EA]">
                <div className="text-xs font-semibold text-[#1B2430]">
                  Unfinished & Offline Sessions ({incompleteRecordings.length})
                </div>
                <span className="text-[11px] text-[#5B6673]">
                  Stored locally in IndexedDB
                </span>
              </div>
              {incompleteRecordings.length === 0 ? (
                <div className="py-8 text-center text-xs text-[#5B6673]">
                  No incomplete sessions.
                </div>
              ) : (
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-[#E3E6EA] text-[11px] text-[#5B6673] text-left">
                      <th className="pb-2 font-medium">Patient</th>
                      <th className="pb-2 font-medium">Started</th>
                      <th className="pb-2 font-medium">Duration</th>
                      <th className="pb-2 font-medium">Status</th>
                      <th className="pb-2 font-medium text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E3E6EA]">
                    {incompleteRecordings.map((rec) => (
                      <tr key={rec.id} className="hover:bg-[#F6F7F9]">
                        <td className="py-2.5 font-semibold text-[#1B2430]">
                          {rec.patientName}
                          <div className="text-[11px] font-normal text-[#5B6673]">
                            {rec.encounterId}
                          </div>
                        </td>
                        <td className="py-2.5 text-[#5B6673] tabular-nums">
                          {rec.startedAt}
                        </td>
                        <td className="py-2.5 tabular-nums font-mono">{rec.duration}</td>
                        <td className="py-2.5">
                          <span className="inline-flex items-center gap-1.5 text-[#B54708] font-medium">
                            <span className="w-2 h-2 rounded-full bg-[#B54708]" />
                            {rec.status}
                          </span>
                        </td>
                        <td className="py-2.5 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              navigate('/app/consultations/new');
                            }}
                            className="px-2.5 py-1 bg-[#0B5E6B] text-white hover:bg-[#084953] rounded-[4px] cursor-pointer inline-flex items-center gap-1"
                          >
                            <Play className="w-3 h-3" />
                            Resume
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {/* 3. RETURNED FOR CORRECTION */}
          {activeTab === 'returned' && (
            <div className="p-4 space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-[#E3E6EA]">
                <div className="text-xs font-semibold text-[#1B2430]">
                  Returned Notes Requiring Physician Revision ({returnedNotes.length})
                </div>
              </div>
              {returnedNotes.length === 0 ? (
                <div className="py-8 text-center text-xs text-[#5B6673]">
                  No returned notes. All reviewed documents approved.
                </div>
              ) : (
                <div className="space-y-3">
                  {returnedNotes.map((note) => (
                    <div
                      key={note.id}
                      className="p-3 border border-[#E3E6EA] rounded-[4px] space-y-2 bg-[#FAFAFA]"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-[#1B2430]">
                            {note.patientName} ({note.mrn})
                          </span>
                          <span className="text-[11px] text-[#5B6673]">
                            · {note.returnedAt} by {note.reviewer}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => navigate('/app/notes')}
                          className="px-2.5 py-1 bg-[#0B5E6B] text-white hover:bg-[#084953] text-xs rounded-[4px] cursor-pointer"
                        >
                          Revise Note
                        </button>
                      </div>
                      <p className="text-xs text-[#B42318] bg-white p-2 rounded-[4px] border border-[#E3E6EA]">
                        {note.comment}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 4. EHR DELIVERY */}
          {activeTab === 'ehr' && (
            <div className="p-4 space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-[#E3E6EA]">
                <div className="text-xs font-semibold text-[#1B2430]">
                  HL7 FHIR / Integration Outbox ({ehrDeliveries.length})
                </div>
              </div>
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-[#E3E6EA] text-[11px] text-[#5B6673] text-left">
                    <th className="pb-2 font-medium">Patient</th>
                    <th className="pb-2 font-medium">EHR Endpoint</th>
                    <th className="pb-2 font-medium">Timestamp</th>
                    <th className="pb-2 font-medium">Status</th>
                    <th className="pb-2 font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E3E6EA]">
                  {ehrDeliveries.map((item) => (
                    <tr key={item.id} className="hover:bg-[#F6F7F9]">
                      <td className="py-2.5 font-semibold text-[#1B2430]">
                        {item.patientName}
                        <div className="text-[11px] font-normal text-[#5B6673]">
                          {item.encounterId}
                        </div>
                      </td>
                      <td className="py-2.5 text-[#5B6673]">{item.ehrSystem}</td>
                      <td className="py-2.5 text-[#5B6673] tabular-nums">
                        {item.timestamp}
                      </td>
                      <td className="py-2.5">
                        {item.status === 'Sent' && (
                          <span className="inline-flex items-center gap-1.5 text-[#027A48] font-medium">
                            <span className="w-2 h-2 rounded-full bg-[#027A48]" />
                            Sent
                          </span>
                        )}
                        {item.status === 'Pending' && (
                          <span className="inline-flex items-center gap-1.5 text-[#B54708] font-medium">
                            <span className="w-2 h-2 rounded-full bg-[#B54708]" />
                            Pending
                          </span>
                        )}
                        {item.status === 'Failed' && (
                          <span className="inline-flex items-center gap-1.5 text-[#B42318] font-medium">
                            <span className="w-2 h-2 rounded-full bg-[#B42318]" />
                            Failed
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 text-right">
                        {item.status === 'Failed' ? (
                          <button
                            type="button"
                            onClick={() => {
                              setEhrDeliveries((prev) =>
                                prev.map((d) =>
                                  d.id === item.id ? { ...d, status: 'Sent' } : d
                                )
                              );
                            }}
                            className="px-2.5 py-1 text-xs border border-[#E3E6EA] hover:bg-[#F6F7F9] text-[#1B2430] rounded-[4px] cursor-pointer inline-flex items-center gap-1"
                          >
                            <RotateCcw className="w-3 h-3" />
                            Resend
                          </button>
                        ) : (
                          <span className="text-[11px] text-[#5B6673]">
                            Ack 200 OK
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* 5. CODING REVIEW */}
          {activeTab === 'coding' && (
            <div className="p-4 space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-[#E3E6EA]">
                <div className="text-xs font-semibold text-[#1B2430]">
                  Extracted Medical Codes Awaiting Verification ({codingReviews.length})
                </div>
              </div>
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-[#E3E6EA] text-[11px] text-[#5B6673] text-left">
                    <th className="pb-2 font-medium">Patient</th>
                    <th className="pb-2 font-medium">Code</th>
                    <th className="pb-2 font-medium">System</th>
                    <th className="pb-2 font-medium">Description</th>
                    <th className="pb-2 font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E3E6EA]">
                  {codingReviews.map((item) => (
                    <tr key={item.id} className="hover:bg-[#F6F7F9]">
                      <td className="py-2.5 font-semibold text-[#1B2430]">
                        {item.patientName}
                      </td>
                      <td className="py-2.5 font-mono font-medium text-[#0B5E6B]">{item.code}</td>
                      <td className="py-2.5 text-[#5B6673]">{item.system}</td>
                      <td className="py-2.5 text-[#1B2430]">{item.description}</td>
                      <td className="py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setCodingReviews((prev) => prev.filter((c) => c.id !== item.id));
                          }}
                          className="px-2.5 py-1 text-xs bg-[#0B5E6B] text-white rounded-[4px] cursor-pointer"
                        >
                          Approve
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* 6. CONSENT MISSING */}
          {activeTab === 'consent' && (
            <div className="p-4 space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-[#E3E6EA]">
                <div className="text-xs font-semibold text-[#1B2430]">
                  Appointments Missing Consent ({missingConsents.length})
                </div>
              </div>
              {missingConsents.length === 0 ? (
                <div className="py-8 text-center text-xs text-[#5B6673]">
                  All scheduled patients have documented verbal or written consent.
                </div>
              ) : (
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-[#E3E6EA] text-[11px] text-[#5B6673] text-left">
                      <th className="pb-2 font-medium">Patient</th>
                      <th className="pb-2 font-medium">MRN</th>
                      <th className="pb-2 font-medium">Appointment</th>
                      <th className="pb-2 font-medium">Compliance</th>
                      <th className="pb-2 font-medium text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E3E6EA]">
                    {missingConsents.map((item) => (
                      <tr key={item.id} className="hover:bg-[#F6F7F9]">
                        <td className="py-2.5 font-semibold text-[#1B2430]">
                          {item.patientName}
                        </td>
                        <td className="py-2.5 font-mono text-[#5B6673]">{item.mrn}</td>
                        <td className="py-2.5 tabular-nums text-[#5B6673]">
                          {item.appointmentTime}
                        </td>
                        <td className="py-2.5">
                          <span className="inline-flex items-center gap-1.5 text-[#B42318] font-medium">
                            <span className="w-2 h-2 rounded-full bg-[#B42318]" />
                            Consent Required
                          </span>
                        </td>
                        <td className="py-2.5 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              navigate('/app/consultations/new');
                            }}
                            className="px-2.5 py-1 text-xs border border-[#E3E6EA] hover:bg-[#F6F7F9] text-[#0B5E6B] rounded-[4px] cursor-pointer"
                          >
                            Collect Consent
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {/* 7. RECENTLY SIGNED */}
          {activeTab === 'signed' && (
            <div className="p-4 space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-[#E3E6EA]">
                <div className="text-xs font-semibold text-[#1B2430]">
                  Recently Signed Notes ({recentlySigned.length})
                </div>
              </div>
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-[#E3E6EA] text-[11px] text-[#5B6673] text-left">
                    <th className="pb-2 font-medium">Patient</th>
                    <th className="pb-2 font-medium">Specialty</th>
                    <th className="pb-2 font-medium">Signed At</th>
                    <th className="pb-2 font-medium">EHR Status</th>
                    <th className="pb-2 font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E3E6EA]">
                  {recentlySigned.map((item) => (
                    <tr key={item.id} className="hover:bg-[#F6F7F9]">
                      <td className="py-2.5 font-semibold text-[#1B2430]">
                        {item.patientName}
                        <div className="text-[11px] font-normal text-[#5B6673]">
                          {item.mrn} · {item.encounterId}
                        </div>
                      </td>
                      <td className="py-2.5 text-[#5B6673]">{item.specialty}</td>
                      <td className="py-2.5 text-[#5B6673] tabular-nums">
                        {item.signedAt}
                      </td>
                      <td className="py-2.5">
                        <span className="inline-flex items-center gap-1.5 text-[#027A48] font-medium">
                          <span className="w-2 h-2 rounded-full bg-[#027A48]" />
                          {item.ehrStatus}
                        </span>
                      </td>
                      <td className="py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => navigate('/app/notes')}
                          className="px-2.5 py-1 text-xs border border-[#E3E6EA] hover:bg-[#F6F7F9] text-[#1B2430] rounded-[4px] cursor-pointer"
                        >
                          View Note
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
