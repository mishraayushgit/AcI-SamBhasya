import React from 'react';
import { useRouter } from '../../context/RouterContext';
import { PublicNav } from '../../components/public/PublicNav';
import { PublicFooter } from '../../components/public/PublicFooter';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Activity, ShieldCheck, Stethoscope, ArrowRight, Zap, FileSpreadsheet } from 'lucide-react';

export const HomeLandingView: React.FC = () => {
  const { navigate } = useRouter();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <PublicNav />

      {/* Hero Section */}
      <section className="py-20 md:py-28 px-6 border-b border-slate-200 bg-white">
        <div className="max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-teal-700 bg-teal-50 px-3 py-1 rounded mb-6 border border-teal-200/60">
            Next-Generation Healthcare AI
          </div>

          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-tight max-w-4xl mx-auto text-balance">
            Autonomous Ambient Clinical Intelligence for High-Velocity Healthcare
          </h1>

          <p className="text-base md:text-lg text-slate-600 max-w-2xl mx-auto mt-6 leading-relaxed">
            ACI-SAMBHASYA empowers health systems with ambient listening, real-time medical transcription, and multi-stage clinical SOAP synthesis that returns hours back to physician care.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Button
              variant="clinical-teal"
              size="lg"
              onClick={() => navigate('/aci-sambhasya')}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Explore ACI-SAMBHASYA
            </Button>
            <Button
              variant="outline"
              size="lg"
              onClick={() => navigate('/login')}
            >
              Clinician Sign In
            </Button>
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-center gap-8 text-xs text-slate-500">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>HIPAA Aligned Architecture</span>
            </div>
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-teal-600" />
              <span>Deepgram Nova-3 Medical ASR</span>
            </div>
            <div className="flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4 text-blue-600" />
              <span>EHR & FHIR R4 Bundle Export</span>
            </div>
          </div>
        </div>
      </section>

      {/* Core Offerings */}
      <section className="py-16 px-6 max-w-6xl mx-auto w-full">
        <div className="mb-10 text-center">
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">ACI-SAMBHASYA Clinical Modules</h2>
          <p className="text-sm text-slate-500 mt-1">Foundational technologies designed alongside board-certified practitioners.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <Card className="hover:border-slate-300 transition-all p-6">
            <div className="w-10 h-10 rounded bg-teal-50 border border-teal-200/60 flex items-center justify-center text-teal-700 mb-4">
              <Activity className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">ACI-SAMBHASYA</h3>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              Ambient Clinical Intelligence & Automated SOAP Generation System. Ingests patient-clinician conversations via Deepgram Nova-3 Medical and executes the 12-stage clinical reasoning pipeline.
            </p>
            <div className="mt-6 pt-4 border-t border-slate-100">
              <button
                onClick={() => navigate('/aci-sambhasya')}
                className="text-xs font-semibold text-teal-800 hover:text-teal-900 flex items-center gap-1.5 cursor-pointer"
              >
                <span>Read System Architecture</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </Card>

          <Card className="hover:border-slate-300 transition-all p-6">
            <div className="w-10 h-10 rounded bg-blue-50 border border-blue-200/60 flex items-center justify-center text-blue-700 mb-4">
              <Stethoscope className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Clinical Invariant Gate</h3>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              Real-time cross-referencing against RxNorm, SNOMED, and ICD-10 ontologies with automated drug-drug interaction contraindication checks before note validation.
            </p>
            <div className="mt-6 pt-4 border-t border-slate-100 text-xs text-slate-400">
              Integrated in M10 & M11 Modules
            </div>
          </Card>

          <Card className="hover:border-slate-300 transition-all p-6">
            <div className="w-10 h-10 rounded bg-emerald-50 border border-emerald-200/60 flex items-center justify-center text-emerald-700 mb-4">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">FHIR R4 Connector</h3>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              Automated document generation conforming to HL7 FHIR US Core Implementation Guidelines, CDA format, and standard clinical PDF/DOCX summaries.
            </p>
            <div className="mt-6 pt-4 border-t border-slate-100 text-xs text-slate-400">
              Integrated in M12 Module
            </div>
          </Card>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
};
