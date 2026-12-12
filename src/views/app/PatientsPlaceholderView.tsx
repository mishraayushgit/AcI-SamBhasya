import React, { useState, useEffect, useMemo } from 'react';
import {
  Users,
  UserPlus,
  Search,
  Filter,
  ArrowRight,
  CheckCircle2,
  Clock,
  ChevronRight,
  Calendar,
  AlertCircle,
  FileText,
  Activity,
  Database,
} from 'lucide-react';
import { PageHeader } from '../../components/shell/PageHeader';
import { Button } from '../../components/ui/Button';
import { useRouter } from '../../context/RouterContext';
import { useClinicalState } from '../../context/ClinicalStateContext';
import { AddPatientModal } from '../../components/clinical/AddPatientModal';
import {
  INITIAL_PATIENTS,
  PatientRecord,
} from '../../data/clinicalPatientStore';
import { fetchPatientsFromFirestore } from '../../services/clinicalFirestoreService';
import { cn } from '../../utils/cn';

export const PatientsPlaceholderView: React.FC = () => {
  const { navigate } = useRouter();
  const { setCurrentPatient } = useClinicalState();

  const [patients, setPatients] = useState<PatientRecord[]>(INITIAL_PATIENTS);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'All' | 'Recent' | 'Active'>('All');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isSyncing, setIsSyncing] = useState(true);

  // Sync from Firestore on mount
  useEffect(() => {
    let isMounted = true;
    fetchPatientsFromFirestore()
      .then((records) => {
        if (isMounted && records && records.length > 0) {
          setPatients(records);
        }
      })
      .catch((e) => console.warn('Patients fetch error:', e))
      .finally(() => {
        if (isMounted) setIsSyncing(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const handlePatientCreated = (newPatient: PatientRecord) => {
    const updated = [newPatient, ...patients];
    setPatients(updated);
  };

  const filteredPatients = useMemo(() => {
    return patients.filter((pt) => {
      // Filter status
      if (activeFilter === 'Active' && pt.status !== 'Active') return false;
      if (activeFilter === 'Recent' && pt.status !== 'Recent') return false;

      // Search query (by Name or MRN)
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesName = pt.fullName.toLowerCase().includes(query);
        const matchesMrn = pt.mrn.toLowerCase().includes(query);
        return matchesName || matchesMrn;
      }
      return true;
    });
  }, [patients, searchQuery, activeFilter]);

  const handleViewPatient = (patient: PatientRecord) => {
    setCurrentPatient(patient);
    navigate(`/app/patients/${patient.id}`);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto selection:bg-teal-100 selection:text-teal-900 pb-16">
      {/* ─────────────────────────────────────────────────────────────
          1. TOP SECTION
          Patients
          "Manage patient profiles and clinical encounter history."
          Primary Action: + Add Patient
         ───────────────────────────────────────────────────────────── */}
      <PageHeader
        title="Patients"
        subtitle="Manage patient profiles and clinical encounter history with persistent Firestore synchronization."
        actions={
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
              <Database className="w-3.5 h-3.5 text-teal-600" />
              <span>{isSyncing ? 'Syncing...' : 'Firestore Linked'}</span>
            </span>
            <Button
              variant="clinical-teal"
              size="md"
              onClick={() => setIsAddModalOpen(true)}
              leftIcon={<UserPlus className="w-4 h-4" />}
              className="rounded-xl font-bold shadow-2xs cursor-pointer"
            >
              + Add Patient
            </Button>
          </div>
        }
      />

      {/* ─────────────────────────────────────────────────────────────
          SEARCH & FILTER TOOLBAR
          Search by Name / MRN
          Filters: Recent · Active · All
         ───────────────────────────────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by Name / MRN..."
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-teal-600 placeholder:text-slate-400 font-medium"
          />
        </div>

        {/* Filter Pills: All · Recent · Active */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-50 rounded-xl border border-slate-200/80">
          {(['All', 'Recent', 'Active'] as const).map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={() => setActiveFilter(filter)}
              className={cn(
                'px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer',
                activeFilter === filter
                  ? 'bg-white text-teal-900 shadow-2xs font-bold border border-slate-200/60'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/60'
              )}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          MAIN CONTENT: CLEAN STRUCTURED TABLE
          Columns: Patient · MRN · Age · Last Encounter · Encounters · Status · Action
         ───────────────────────────────────────────────────────────── */}
      {filteredPatients.length === 0 ? (
        /* Empty State */
        <div className="bg-white rounded-2xl border border-slate-100 p-12 text-center shadow-2xs space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-800">No patient profiles yet.</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              {searchQuery
                ? 'No registered patients match your search criteria. Try another name or MRN.'
                : 'Create your first clinical patient record to begin documenting ambient consultations.'}
            </p>
          </div>
          <Button
            variant="clinical-teal"
            size="sm"
            onClick={() => setIsAddModalOpen(true)}
            leftIcon={<UserPlus className="w-3.5 h-3.5" />}
            className="rounded-xl font-semibold"
          >
            Add Patient
          </Button>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 border-b border-slate-200 font-bold uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="py-3 px-5">Patient</th>
                  <th className="py-3 px-4">MRN</th>
                  <th className="py-3 px-4">Age</th>
                  <th className="py-3 px-4">Last Encounter</th>
                  <th className="py-3 px-4 text-center">Encounters</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredPatients.map((patient) => (
                  <tr
                    key={patient.id}
                    className="hover:bg-slate-50/70 transition-colors group cursor-pointer"
                    onClick={() => handleViewPatient(patient)}
                  >
                    {/* Patient Name */}
                    <td className="py-4 px-5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl bg-teal-50 text-teal-800 font-bold text-xs flex items-center justify-center border border-teal-100 shrink-0">
                          {patient.fullName
                            .split(' ')
                            .map((n) => n[0])
                            .join('')
                            .slice(0, 2)
                            .toUpperCase()}
                        </div>
                        <div>
                          <span className="font-bold text-slate-900 group-hover:text-teal-700 transition-colors block text-sm">
                            {patient.fullName}
                          </span>
                          <span className="text-[11px] text-slate-400 capitalize">
                            {patient.gender} · {patient.primaryLanguage}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* MRN */}
                    <td className="py-4 px-4 font-mono font-bold text-slate-700">
                      {patient.mrn}
                    </td>

                    {/* Age */}
                    <td className="py-4 px-4 text-slate-700 font-medium">
                      {patient.age}
                    </td>

                    {/* Last Encounter */}
                    <td className="py-4 px-4 text-slate-600">
                      {patient.lastEncounterDate !== 'None' ? (
                        <span className="font-medium text-slate-800">
                          {patient.lastEncounterDate}
                        </span>
                      ) : (
                        <span className="text-slate-400 italic">No prior visits</span>
                      )}
                    </td>

                    {/* Encounters Count */}
                    <td className="py-4 px-4 text-center">
                      <span className="inline-block px-2.5 py-0.5 rounded-full font-mono text-[11px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                        {patient.encounterCount}
                      </span>
                    </td>

                    {/* Status */}
                    <td className="py-4 px-4">
                      {patient.status === 'Active' ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-[11px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-semibold text-[11px] px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                          <Clock className="w-3 h-3 text-blue-600" />
                          Recent
                        </span>
                      )}
                    </td>

                    {/* Action */}
                    <td className="py-4 px-5 text-right" onClick={(e) => e.stopPropagation()}>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleViewPatient(patient)}
                        className="rounded-xl border-slate-200 text-slate-700 hover:text-teal-700 hover:border-teal-300 font-semibold text-xs px-3 py-1.5"
                      >
                        View
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Patient Modal */}
      <AddPatientModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onPatientCreated={handlePatientCreated}
      />
    </div>
  );
};
