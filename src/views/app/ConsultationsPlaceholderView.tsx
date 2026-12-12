import React, { useState } from 'react';
import { PageHeader } from '../../components/shell/PageHeader';
import { Search } from '../../components/ui/Search';
import { Tabs } from '../../components/ui/Tabs';
import { Button } from '../../components/ui/Button';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '../../components/ui/Table';
import { ConsultationStatus } from '../../components/clinical/ConsultationStatus';
import { useRouter } from '../../context/RouterContext';
import { useClinicalState } from '../../context/ClinicalStateContext';
import { Plus, Activity, FileText, ChevronRight } from 'lucide-react';
import { cn } from '../../utils/cn';

interface ConsultationListItem {
  id: string;
  patientName: string;
  mrn: string;
  specialty: string;
  type: string;
  duration: string;
  date: string;
  status: 'in_progress' | 'ready_for_review' | 'validated';
}

export const ConsultationsPlaceholderView: React.FC = () => {
  const { navigate } = useRouter();
  const { currentPatient, currentEncounter, setCurrentPatient } = useClinicalState();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'pending' | 'validated'>('all');

  const encountersList: ConsultationListItem[] = [
    {
      id: 'ENC-2026-00984',
      patientName: 'Rahul Sharma',
      mrn: 'MRN-20481',
      specialty: 'Neurology / Headache',
      type: 'Follow-up',
      duration: '04:32',
      date: '11 Sep 2026 10:30',
      status: 'in_progress',
    },
    {
      id: 'enc-2026-0925-01',
      patientName: 'Arthur J. Pendelton',
      mrn: 'MRN-7840192',
      specialty: 'Cardiopulmonary',
      type: 'Consultation',
      duration: '08:12',
      date: '25 Sep 2026 11:15',
      status: 'ready_for_review',
    },
    {
      id: 'enc-2026-0925-02',
      patientName: 'Margaret O\'Connor',
      mrn: 'MRN-9941024',
      specialty: 'Diagnostic Radiology',
      type: 'Follow-up',
      duration: '12:45',
      date: '25 Sep 2026 09:15',
      status: 'validated',
    },
    {
      id: 'enc-2026-0924-03',
      patientName: 'Sunita Patel',
      mrn: 'MRN-390124',
      specialty: 'Endocrinology',
      type: 'Consultation',
      duration: '06:40',
      date: '24 Sep 2026 15:20',
      status: 'validated',
    },
    {
      id: 'enc-2026-0924-02',
      patientName: 'David K. Miller',
      mrn: 'MRN-410892',
      specialty: 'Pulmonology',
      type: 'Follow-up',
      duration: '09:50',
      date: '24 Sep 2026 11:20',
      status: 'ready_for_review',
    },
    {
      id: 'enc-2026-0922-01',
      patientName: 'Meera Iyer',
      mrn: 'MRN-552019',
      specialty: 'Rheumatology',
      type: 'Annual Review',
      duration: '15:10',
      date: '22 Sep 2026 14:00',
      status: 'validated',
    },
  ];

  const filteredEncounters = encountersList.filter((item) => {
    // Tab filter
    if (activeTab === 'pending' && item.status !== 'ready_for_review') return false;
    if (activeTab === 'validated' && item.status !== 'validated') return false;

    // Search query filter
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      item.patientName.toLowerCase().includes(q) ||
      item.mrn.toLowerCase().includes(q) ||
      item.id.toLowerCase().includes(q) ||
      item.specialty.toLowerCase().includes(q)
    );
  });

  const pendingCount = encountersList.filter((e) => e.status === 'ready_for_review').length;
  const validatedCount = encountersList.filter((e) => e.status === 'validated').length;

  return (
    <div className="space-y-6 max-w-7xl mx-auto selection:bg-blue-100 selection:text-blue-900 pb-16 font-sans">
      <PageHeader
        title="Clinical Consultations"
        subtitle="Historical and in-progress patient encounter recordings"
        actions={
          <Button
            size="md"
            onClick={() => navigate('/app/consultations/new')}
            leftIcon={<Plus className="w-4 h-4" />}
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-sm shadow-blue-500/20"
          >
            Start New Consultation
          </Button>
        }
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <Tabs
          activeTab={activeTab}
          onChange={(tab) => setActiveTab(tab)}
          tabs={[
            { id: 'all', label: 'All Encounters', count: encountersList.length },
            { id: 'pending', label: 'Review Required', count: pendingCount },
            { id: 'validated', label: 'Validated & Signed', count: validatedCount },
          ]}
        />
        <Search
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Filter by patient name, MRN, or specialty..."
          className="max-w-xs"
        />
      </div>

      <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-2xs">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Encounter ID</TableHead>
              <TableHead>Patient</TableHead>
              <TableHead>Specialty</TableHead>
              <TableHead>Duration</TableHead>
              <TableHead>Date & Time</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredEncounters.length > 0 ? (
              filteredEncounters.map((item) => (
                <TableRow key={item.id} className="hover:bg-slate-50/70 transition-colors">
                  <TableCell className="font-mono text-slate-500 font-semibold text-xs">
                    {item.id}
                  </TableCell>
                  <TableCell>
                    <div className="font-bold text-slate-900 text-xs">{item.patientName}</div>
                    <span className="text-slate-400 font-mono text-[10px] block mt-0.5">
                      {item.mrn}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-100">
                      {item.specialty}
                    </span>
                  </TableCell>
                  <TableCell className="font-mono tabular-nums text-slate-600 text-xs">
                    {item.duration}
                  </TableCell>
                  <TableCell className="text-slate-500 text-xs">
                    {item.date}
                  </TableCell>
                  <TableCell>
                    <ConsultationStatus status={item.status} />
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => navigate(`/app/consultations/${item.id}/pipeline`)}
                        className="rounded-xl border-slate-200 text-slate-600 hover:text-blue-700 hover:bg-slate-50 text-xs font-semibold"
                        title="Inspect M1–M12 Pipeline"
                      >
                        <Activity className="w-3.5 h-3.5 text-blue-600" />
                        <span className="hidden md:inline">Pipeline</span>
                      </Button>

                      <Button
                        size="sm"
                        variant={item.status === 'in_progress' ? 'primary' : 'outline'}
                        onClick={() => navigate(`/app/consultations/${item.id}`)}
                        className={cn(
                          'rounded-xl text-xs font-bold',
                          item.status === 'in_progress'
                            ? 'bg-blue-600 hover:bg-blue-700 text-white'
                            : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                        )}
                      >
                        {item.status === 'in_progress' ? 'Live Session' : 'View Note'}
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-slate-400 italic text-xs">
                  No consultations matching "{searchQuery}".
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};
