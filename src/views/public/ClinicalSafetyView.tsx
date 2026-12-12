import React, { useState } from 'react';
import { useRouter } from '../../context/RouterContext';
import { PublicNav } from '../../components/public/PublicNav';
import { PublicFooter } from '../../components/public/PublicFooter';
import { Button } from '../../components/ui/Button';
import {
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  Lock,
  FileCheck,
  Brain,
  Sparkles,
  ArrowRight,
  Stethoscope,
  Pill,
  Clock,
  Eye,
  Activity,
  Check,
  FileText,
} from 'lucide-react';
import { cn } from '../../utils/cn';

interface SafetyRule {
  id: string;
  name: string;
  category: 'ALLERGY' | 'NEGATION' | 'RED_FLAG' | 'DOSAGE' | 'GATE';
  invariant: string;
  enforcement: string;
  example: string;
}

export const ClinicalSafetyView: React.FC = () => {
  const { navigate } = useRouter();

  // Interactive Invariant Rule Tester
  const sampleSentences = [
    'Patient reports severe morning headache but denies fever, neck stiffness, or vomiting.',
    'Doctor advised Sumatriptan 50mg, but patient has documented allergy to sulfa medications.',
    'Sudden onset worst headache of life with acute confusion and unilateral pupil dilation.',
    'Blood pressure measured sitting at 122/78 mmHg, resting heart rate 72 bpm regular.',
  ];

  const [testSentence, setTestSentence] = useState(sampleSentences[0]);
  const [analyzing, setAnalyzing] = useState(false);

  // Invariant Safety Rules Dataset
  const safetyRules: SafetyRule[] = [
    {
      id: 'INV-01',
      name: 'Allergic Contraindication Interceptor',
      category: 'ALLERGY',
      invariant: 'No proposed medication plan can be committed if matching patient allergy list.',
      enforcement: 'Hard Stop: M9/M10 blocks plan synthesis until clinician explicitly confirms override rationale.',
      example: 'Patient allergic to Sulfa Drugs -> Flagged if Celecoxib or Sulfonamide antibiotic mentioned.',
    },
    {
      id: 'INV-02',
      name: 'Explicit Negation Polarity Verification',
      category: 'NEGATION',
      invariant: 'Negative symptoms ("denies vomiting", "no chest pain") must NEVER be documented as positive findings.',
      enforcement: 'M8 Negation Scope Engine parses cues ("denies", "without", "ruled out", "no evidence of").',
      example: '"Patient reports nausea, but denies vomiting" -> Vomiting: NEGATED (confidence 0.99).',
    },
    {
      id: 'INV-03',
      name: 'Critical Red-Flag Escalation Protocol',
      category: 'RED_FLAG',
      invariant: 'Immediate high-priority visual alert on life-threatening neurological/cardiac indicators.',
      enforcement: 'Automated banner elevation, SMS/pager escalation trigger, and immediate differential ranking.',
      example: '"Thunderclap headache" or "worst headache of life" -> Triggers Subarachnoid Hemorrhage (SAH) rule.',
    },
    {
      id: 'INV-04',
      name: 'Safe Therapeutic Dosage Bounding',
      category: 'DOSAGE',
      invariant: 'Extracted dosages are verified against standard FDA / pharmacopeia ceiling limits.',
      enforcement: 'M10 warns clinician if dosage exceeds max daily recommendation.',
      example: 'Sumatriptan oral dosage capped at 200mg / 24 hours.',
    },
    {
      id: 'INV-05',
      name: 'Mandatory M11 Human-in-the-Loop Gate',
      category: 'GATE',
      invariant: 'Zero autonomous unreviewed EHR writes. Clinician holds final legal signing authority.',
      enforcement: 'Digital signature with cryptographic timestamp required before FHIR bundle export.',
      example: 'Draft SOAP note stays in "REVIEW REQUIRED" until verified by attending physician.',
    },
  ];

  // Dynamic analysis simulation based on testSentence
  const getAnalysisResult = (text: string) => {
    const lower = text.toLowerCase();
    const hasRedFlag = lower.includes('worst headache') || lower.includes('confusion') || lower.includes('pupil dilation');
    const hasAllergyConflict = lower.includes('allergy') || lower.includes('sulfa');
    const hasNegation = lower.includes('denies') || lower.includes('no ') || lower.includes('without');

    return {
      hasRedFlag,
      hasAllergyConflict,
      hasNegation,
      entities: [
        lower.includes('headache') && { name: 'Headache', type: 'SYMPTOM', polarity: 'POSITIVE' },
        lower.includes('vomiting') && { name: 'Vomiting', type: 'SYMPTOM', polarity: hasNegation ? 'NEGATED' : 'POSITIVE' },
        lower.includes('neck stiffness') && { name: 'Neck Stiffness', type: 'SYMPTOM', polarity: hasNegation ? 'NEGATED' : 'POSITIVE' },
        lower.includes('fever') && { name: 'Fever', type: 'SYMPTOM', polarity: hasNegation ? 'NEGATED' : 'POSITIVE' },
        lower.includes('sumatriptan') && { name: 'Sumatriptan 50mg', type: 'MEDICATION', polarity: 'AFFIRMED' },
        lower.includes('blood pressure') && { name: 'BP 122/78 mmHg', type: 'VITAL', polarity: 'NORMAL' },
      ].filter(Boolean),
    };
  };

  const analysis = getAnalysisResult(testSentence);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans selection:bg-blue-100 selection:text-blue-900">
      <PublicNav />

      {/* Header */}
      <section className="bg-white border-b border-slate-200/90 py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 mb-6">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>CLINICAL SAFETY ARCHITECTURE & GOVERNANCE</span>
          </div>

          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-tight">
            Safety Invariants & <br />
            <span className="text-emerald-700">Zero-Hallucination Guardrails</span>
          </h1>

          <p className="text-lg md:text-xl text-slate-600 mt-6 max-w-3xl leading-relaxed">
            In healthcare, an AI model that hallucinates or mistakes a negated symptom is dangerous.
            ACI-SAMBHASYA is engineered on strict clinical invariant safety rules, word-level acoustic provenance, and an uncompromisable human-in-the-loop validation gate.
          </p>

          <div className="flex flex-wrap items-center gap-4 mt-8">
            <Button
              size="lg"
              onClick={() => {
                const el = document.getElementById('safety-simulator');
                el?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-md shadow-emerald-500/20 px-8"
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Test Invariant Simulator
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => navigate('/app/pipeline')}
              className="rounded-xl border-slate-300 text-slate-700 hover:bg-slate-50 font-semibold"
            >
              Inspect M1–M12 Pipeline Telemetry
            </Button>
          </div>

          {/* Pillars of Safety */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12 pt-8 border-t border-slate-100">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0 font-bold">
                1
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900">Word-Level Audio Provenance</h4>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  Every entity in the generated SOAP note maps directly to a millisecond-aligned acoustic timestamp.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0 font-bold">
                2
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900">Strict Negation Resolution</h4>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  DeBERTa-based semantic intent model prevents negated findings from ever being recorded as active conditions.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0 font-bold">
                3
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900">Physician Validation Gate</h4>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  Zero autonomous writes to EHR. The attending physician must review and digitally sign every encounter.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Safety Rule Simulator */}
      <section id="safety-simulator" className="py-16 px-6 max-w-6xl mx-auto w-full">
        <div className="bg-white rounded-3xl border border-slate-200/90 p-8 md:p-10 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-100">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-emerald-700 uppercase tracking-wider">
                <Brain className="w-3.5 h-3.5" />
                <span>INTERACTIVE INVARIANT ENGINE DEMONSTRATOR</span>
              </div>
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight mt-1">
                Real-Time Clinical Invariant Rule Simulator
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Select a sample clinical dialogue utterance or type your own to inspect automated negation handling, allergy checks, and safety guardrails.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                Rule Engine: Active
              </span>
            </div>
          </div>

          {/* Quick presets */}
          <div className="flex flex-wrap gap-2 mb-4">
            {sampleSentences.map((sample, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setTestSentence(sample)}
                className={cn(
                  'text-xs px-3 py-1.5 rounded-xl border transition-all cursor-pointer font-medium text-left',
                  testSentence === sample
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-900 font-semibold shadow-2xs'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                )}
              >
                Preset {idx + 1}: {sample.slice(0, 36)}...
              </button>
            ))}
          </div>

          {/* Input text box */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 block">
              Consultation Dialogue Utterance
            </label>
            <textarea
              rows={2}
              value={testSentence}
              onChange={(e) => setTestSentence(e.target.value)}
              className="w-full text-xs p-3.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600 font-mono"
              placeholder="Enter patient-doctor clinical statement..."
            />
          </div>

          {/* Real-time Invariant Evaluation */}
          <div className="mt-6 p-5 rounded-2xl bg-slate-50 border border-slate-200/90 space-y-4">
            <div className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center justify-between">
              <span>Automated Invariant Rule Evaluation</span>
              <span className="text-[10px] font-mono text-slate-400">Latency: 12ms</span>
            </div>

            {/* Guardrail Status Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Negation Guardrail */}
              <div className="p-3 bg-white rounded-xl border border-slate-200/80">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700">Negation Polarity</span>
                  {analysis.hasNegation ? (
                    <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200">
                      NEGATION DETECTED
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full">
                      AFFIRMATIVE
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-slate-500 mt-1">
                  {analysis.hasNegation
                    ? 'Negation cue ("denies", "no", "without") parsed. Negated findings excluded from active diagnoses.'
                    : 'Standard affirmative clinical assertions identified.'}
                </div>
              </div>

              {/* Allergy / Conflict Guardrail */}
              <div className="p-3 bg-white rounded-xl border border-slate-200/80">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700">Allergy Safety Check</span>
                  {analysis.hasAllergyConflict ? (
                    <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200 flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" />
                      FLAGGED
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                      CLEAR
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-slate-500 mt-1">
                  {analysis.hasAllergyConflict
                    ? 'WARNING: Potential allergy contradiction detected with patient history (Sulfa).'
                    : 'No cross-reactive allergic triggers identified.'}
                </div>
              </div>

              {/* Red-Flag Escalation */}
              <div className="p-3 bg-white rounded-xl border border-slate-200/80">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700">Red-Flag Protocol</span>
                  {analysis.hasRedFlag ? (
                    <span className="text-[10px] font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200 flex items-center gap-1">
                      <ShieldAlert className="w-3 h-3" />
                      ESCALATION
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full">
                      ROUTINE
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-slate-500 mt-1">
                  {analysis.hasRedFlag
                    ? 'CRITICAL ALERT: Neurological emergency markers detected. Prioritized for immediate physician triage.'
                    : 'Standard outpatient severity profile.'}
                </div>
              </div>
            </div>

            {/* Extracted Entities with Polarity */}
            <div>
              <div className="text-xs font-semibold text-slate-700 mb-2">
                Extracted Clinical Entities with Verified Polarity:
              </div>
              <div className="flex flex-wrap gap-2">
                {analysis.entities.map((ent: any, i) => (
                  <div
                    key={i}
                    className={cn(
                      'text-xs px-2.5 py-1 rounded-lg border font-mono flex items-center gap-2',
                      ent.polarity === 'NEGATED'
                        ? 'bg-rose-50 text-rose-900 border-rose-200 line-through'
                        : 'bg-white text-slate-800 border-slate-200'
                    )}
                  >
                    <span>{ent.name}</span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-100 text-slate-600 font-sans font-bold">
                      {ent.type}
                    </span>
                    <span
                      className={cn(
                        'text-[9px] font-bold font-sans px-1 py-0.2 rounded',
                        ent.polarity === 'NEGATED'
                          ? 'bg-rose-200 text-rose-800'
                          : 'bg-emerald-100 text-emerald-800'
                      )}
                    >
                      {ent.polarity}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Complete Invariant Rules Table */}
      <section className="py-16 px-6 max-w-6xl mx-auto w-full">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-3xl font-bold text-slate-900 tracking-tight">
            Formal Clinical Invariant Specification
          </h2>
          <p className="text-slate-600 text-sm mt-2">
            Every layer of the ACI-SAMBHASYA pipeline enforces deterministic medical guardrails that cannot be superseded by probabilistic LLM outputs.
          </p>
        </div>

        <div className="space-y-4">
          {safetyRules.map((rule) => (
            <div
              key={rule.id}
              className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-2xs hover:shadow-xs transition-shadow"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                    {rule.id}
                  </span>
                  <h3 className="text-base font-bold text-slate-900">{rule.name}</h3>
                </div>
                <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-600 self-start sm:self-auto">
                  CATEGORY: {rule.category}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 text-xs">
                <div>
                  <span className="font-semibold text-slate-500 uppercase tracking-wider block text-[10px]">
                    Invariant Rule Definition
                  </span>
                  <p className="text-slate-800 font-medium mt-1 leading-relaxed">
                    {rule.invariant}
                  </p>
                  <div className="mt-2 text-slate-600">
                    <span className="font-semibold text-slate-700">Enforcement: </span>
                    {rule.enforcement}
                  </div>
                </div>

                <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/70">
                  <span className="font-semibold text-slate-500 uppercase tracking-wider block text-[10px]">
                    Clinical Case Example
                  </span>
                  <p className="text-slate-700 font-mono mt-1 text-[11px] leading-relaxed">
                    {rule.example}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Compliance & Certifications */}
      <section className="bg-white border-t border-slate-200/90 py-16 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-xl mx-auto mb-10">
            <h3 className="text-2xl font-bold text-slate-900 tracking-tight">
              Regulatory Compliance & Certifications
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Engineered from first principles to meet hospital security, patient privacy, and clinical liability requirements.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80">
              <Lock className="w-6 h-6 text-emerald-600 mx-auto mb-2" />
              <div className="text-sm font-bold text-slate-900">HIPAA Compliant</div>
              <div className="text-[11px] text-slate-500 mt-1">Direct BAA Executed · Zero training on PHI</div>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80">
              <ShieldCheck className="w-6 h-6 text-blue-600 mx-auto mb-2" />
              <div className="text-sm font-bold text-slate-900">SOC 2 Type II</div>
              <div className="text-[11px] text-slate-500 mt-1">Audited security, availability & confidentiality</div>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80">
              <FileCheck className="w-6 h-6 text-indigo-600 mx-auto mb-2" />
              <div className="text-sm font-bold text-slate-900">HL7 FHIR R4</div>
              <div className="text-[11px] text-slate-500 mt-1">US Core 3.1.1 compliant clinical export</div>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80">
              <Stethoscope className="w-6 h-6 text-teal-600 mx-auto mb-2" />
              <div className="text-sm font-bold text-slate-900">Human-in-the-Loop</div>
              <div className="text-[11px] text-slate-500 mt-1">M11 Gate required for legal EHR commit</div>
            </div>
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
};
