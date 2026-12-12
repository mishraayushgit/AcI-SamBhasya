import React from 'react';
import { useRouter } from '../../context/RouterContext';
import { useAuth } from '../../context/AuthContext';
import { PublicNav } from '../../components/public/PublicNav';
import { PublicFooter } from '../../components/public/PublicFooter';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import {
  Mic,
  Activity,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  FileText,
  Clock,
  Sparkles,
  Lock,
} from 'lucide-react';

export const AciSambhasyaOverviewView: React.FC = () => {
  const { navigate } = useRouter();
  const { session } = useAuth();

  const handleExperienceClick = () => {
    navigate('/login');
  };


  const pipelineModules = [
    { id: 'M1', name: 'Audio Ingestion & Normalization', desc: 'Real-time WebSocket streaming with Deepgram Nova-3 Medical ASR engine' },
    { id: 'M2', name: 'Speaker Diarization & Role Attribution', desc: 'Clinician / Patient / Caregiver conversational role separation' },
    { id: 'M3', name: 'Clinical Entity Extraction (NER)', desc: 'Identification of symptoms, medications, anatomical sites, and conditions' },
    { id: 'M4', name: 'Temporal Timeline Reconstruction', desc: 'Clinical chronologies, symptom duration, and progression sequencing' },
    { id: 'M5', name: 'Subjective Extraction', desc: 'Automated synthesis of Chief Complaint, HPI, and Review of Systems' },
    { id: 'M6', name: 'Objective Extraction', desc: 'Vitals extraction, physical examination observations, and diagnostic labs' },
    { id: 'M7', name: 'Assessment & Differential Reasoning', desc: 'Clinical problem formulation, acuity ranking, and diagnostic reasoning' },
    { id: 'M8', name: 'Therapeutic Plan Formulation', desc: 'Prescription orders, lab requisitions, imaging referrals, and follow-up' },
    { id: 'M9', name: 'Autonomous Clinical Coding', desc: 'Cross-referencing ICD-10-CM, CPT, and SNOMED codes with justification' },
    { id: 'M10', name: 'Clinical Safety & Drug Invariants', desc: 'Contraindications, interaction warnings, and dosage safety checking' },
    { id: 'M11', name: 'Clinician Validation Gate', desc: 'Strict human-in-the-loop sign-off: AI Assists → Clinician Validates' },
    { id: 'M12', name: 'Multi-Format EHR & FHIR Generator', desc: 'Exportable FHIR R4 Bundle, CDA XML, Clinical PDF, and DOCX records' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <PublicNav />

      {/* Hero Header */}
      <section className="py-20 px-6 bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-teal-800 bg-teal-50 px-3 py-1 rounded mb-4 border border-teal-200/60">
            ACI-SAMBHASYA Ambient Intelligence
          </div>

          <h1 className="text-3xl md:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
            ACI-SAMBHASYA
          </h1>

          <p className="text-lg md:text-xl font-medium text-slate-700 mt-2">
            Ambient Clinical Intelligence & Automated SOAP Generation System
          </p>

          <p className="text-sm md:text-base text-slate-500 max-w-2xl mx-auto mt-4 leading-relaxed">
            Zero-burden clinical documentation designed for outpatient clinics, emergency departments, and hospitalist teams. High-fidelity acoustic transcription powered by Deepgram Nova-3 Medical combined with ACI-SAMBHASYA's deterministic 12-stage clinical reasoning pipeline.
          </p>

          {/* Primary Call to Action */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Button
              variant="clinical-teal"
              size="lg"
              onClick={handleExperienceClick}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Experience ACI-SAMBHASYA
            </Button>
            <Button
              variant="outline"
              size="lg"
              onClick={() => navigate('/login')}
            >
              Clinician Login
            </Button>
          </div>

          <div className="mt-8 inline-flex items-center gap-2 text-xs text-slate-500 bg-slate-50 px-3.5 py-1.5 rounded border border-slate-200">
            <Lock className="w-3.5 h-3.5 text-teal-700" />
            <span>Workspace requires verified physician or clinical investigator credentials.</span>
          </div>
        </div>
      </section>

      {/* Governance & Architectural Tenet */}
      <section className="py-12 px-6 max-w-5xl mx-auto w-full">
        <div className="bg-white border border-teal-200/80 rounded-lg p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xs">
          <div>
            <div className="text-xs font-semibold text-teal-800 uppercase tracking-wider">
              Core Clinical Governance Principle
            </div>
            <div className="text-lg font-bold text-slate-900 mt-1">
              AI ASSISTS → CLINICIAN REVIEWS → CLINICIAN VALIDATES
            </div>
            <p className="text-xs text-slate-600 mt-2 max-w-xl leading-relaxed">
              ACI-SAMBHASYA never treats AI generations as autonomous medical orders. Every subjective finding, objective observation, diagnostic formulation, and billable code remains provisional until explicitly validated by a licensed practitioner at the M11 Verification Gate.
            </p>
          </div>

          <div className="shrink-0 flex items-center justify-center p-4 bg-teal-50/60 rounded-full border border-teal-200/50 text-teal-700">
            <ShieldCheck className="w-10 h-10" />
          </div>
        </div>
      </section>

      {/* M1-M12 Pipeline Architecture */}
      <section className="py-12 px-6 max-w-6xl mx-auto w-full">
        <div className="mb-8">
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            M1–M12 Systematic Processing Pipeline
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Deterministic modular pipeline executing between acoustic capture and EHR document export.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {pipelineModules.map((mod) => (
            <Card key={mod.id} className="p-4 hover:border-slate-300 transition-colors">
              <div className="flex items-center gap-2.5 mb-2">
                <span className="w-6 h-6 rounded bg-slate-900 text-white font-mono font-bold text-xs flex items-center justify-center shrink-0">
                  {mod.id}
                </span>
                <h3 className="text-xs font-bold text-slate-900 tracking-tight truncate">
                  {mod.name}
                </h3>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">{mod.desc}</p>
            </Card>
          ))}
        </div>

        <div className="mt-12 text-center">
          <Button
            variant="clinical-teal"
            size="md"
            onClick={handleExperienceClick}
            rightIcon={<ArrowRight className="w-4 h-4" />}
          >
            Launch Clinical Workspace Experience
          </Button>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
};
