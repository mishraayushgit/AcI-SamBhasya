import React, { useState } from 'react';
import { useRouter } from '../../context/RouterContext';
import { PublicNav } from '../../components/public/PublicNav';
import { PublicFooter } from '../../components/public/PublicFooter';
import { Button } from '../../components/ui/Button';
import {
  Building2,
  ShieldCheck,
  Cpu,
  Layers,
  Database,
  CheckCircle2,
  ArrowRight,
  Clock,
  Sparkles,
  Lock,
  Server,
  FileText,
  Activity,
  ChevronRight,
  Send,
  Zap,
} from 'lucide-react';

export const EnterpriseSolutionsView: React.FC = () => {
  const { navigate } = useRouter();

  // Interactive ROI Calculator State
  const [cliniciansCount, setCliniciansCount] = useState<number>(25);
  const [encountersPerDay, setEncountersPerDay] = useState<number>(18);
  const [hourlyRate, setHourlyRate] = useState<number>(150);

  // Calculations
  // Average ambient scribe saves ~2.4 hours per clinician per day on documentation
  const hoursSavedPerDay = cliniciansCount * 2.4;
  const hoursSavedPerYear = hoursSavedPerDay * 220; // 220 working days
  const estimatedAnnualSavings = hoursSavedPerYear * hourlyRate;

  // Contact / Pilot Request Form State
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    workEmail: '',
    organization: '',
    role: 'Chief Medical Officer / VP Medical Affairs',
    ehrSystem: 'Epic Systems',
    physicianCount: '20-50',
    notes: '',
  });

  const handleSubmitPilot = (e: React.FormEvent) => {
    e.preventDefault();
    setFormSubmitted(true);
  };

  const ehrIntegrations = [
    {
      name: 'Epic Systems',
      protocol: 'SMART on FHIR & Epic App Orchard',
      tier: 'Native Bi-directional Integration',
      status: 'FHIR R4 US Core Certified',
      description:
        'Direct chart injection into InBasket, clinical encounter notes, and problem lists with zero clinician copy-pasting.',
    },
    {
      name: 'Oracle Cerner / Health',
      protocol: 'Cerner Millennium & Ignite APIs',
      tier: 'Enterprise EHR Bridge',
      status: 'Direct Integration Active',
      description:
        'Automated SOAP delivery to Dynamic Documentation (DynDoc) and PowerChart with standardized SNOMED CT and ICD-10 codes.',
    },
    {
      name: 'MEDITECH Expanse',
      protocol: 'RESTful FHIR & HL7 v2.x',
      tier: 'Hospital Information System',
      status: 'HL7 v2.5.1 / FHIR Ready',
      description:
        'Streamlined ingestion for inpatient and acute ambulatory encounters with multi-specialty template alignment.',
    },
    {
      name: 'Athenahealth & NextGen',
      protocol: 'AthenaOne MDP APIs',
      tier: 'Ambulatory Care Networks',
      status: 'REST Webhook Certified',
      description:
        'Automated encounter wrap-up, billing code pre-validation (CPT 99213-99215), and patient instruction sync.',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans selection:bg-blue-100 selection:text-blue-900">
      <PublicNav />

      {/* Hero Section */}
      <section className="bg-white border-b border-slate-200/90 py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200/80 mb-6">
            <Building2 className="w-3.5 h-3.5" />
            <span>ENTERPRISE HEALTH SYSTEMS & HOSPITAL NETWORKS</span>
          </div>

          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-tight">
            Ambient Clinical Intelligence for <br />
            <span className="text-blue-600">Enterprise Health Systems</span>
          </h1>

          <p className="text-lg md:text-xl text-slate-600 mt-6 max-w-3xl leading-relaxed">
            Deploy ACI-SAMBHASYA across hospitals, multi-specialty ambulatory clinics, and regional health systems.
            Zero-hallucination acoustic AI that saves 2.4+ hours daily per physician while guaranteeing strict FHIR R4 compliance and human-in-the-loop validation.
          </p>

          <div className="flex flex-wrap items-center gap-4 mt-8">
            <Button
              size="lg"
              onClick={() => {
                const el = document.getElementById('enterprise-request');
                el?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-md shadow-blue-500/20 px-8"
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Request Enterprise Pilot
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => navigate('/clinical-safety')}
              className="rounded-xl border-slate-300 text-slate-700 hover:bg-slate-50 font-semibold"
            >
              View Clinical Safety Invariants
            </Button>
          </div>

          {/* Key Enterprise Badges */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-12 pt-8 border-t border-slate-100">
            <div>
              <div className="text-2xl font-bold text-slate-900 tracking-tight">99.99%</div>
              <div className="text-xs text-slate-500 mt-0.5">High-Availability SLA</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-blue-600 tracking-tight">&lt; 350 ms</div>
              <div className="text-xs text-slate-500 mt-0.5">Acoustic Stream Latency</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-900 tracking-tight">HIPAA & SOC 2</div>
              <div className="text-xs text-slate-500 mt-0.5">Enterprise BAA Executed</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-emerald-600 tracking-tight">Zero-Lockin</div>
              <div className="text-xs text-slate-500 mt-0.5">SMART on FHIR Standard</div>
            </div>
          </div>
        </div>
      </section>

      {/* Deployment Topologies */}
      <section className="py-16 px-6 max-w-6xl mx-auto w-full">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl font-bold text-slate-900 tracking-tight">
            Flexible Enterprise Deployment Topologies
          </h2>
          <p className="text-slate-600 text-sm mt-2">
            Engineered to adhere to rigorous hospital network security controls, isolated tenant VPCs, and on-premises sovereign requirements.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-2xs hover:border-blue-300 transition-all flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold mb-4">
                <Server className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Dedicated Health VPC</h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                Single-tenant dedicated VPC deployed within Google Cloud, AWS, or Azure with customer-managed encryption keys (CMEK) and direct site-to-site VPN peering.
              </p>
              <ul className="mt-4 space-y-2 text-xs text-slate-600">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Isolated database & encryption keys</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Private direct link to hospital LAN</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Custom data retention policies</span>
                </li>
              </ul>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-100 text-[11px] font-mono text-slate-400">
              Topology: Single-Tenant Cloud VPC
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-blue-500/30 ring-1 ring-blue-500/20 p-6 shadow-xs flex flex-col justify-between relative overflow-hidden">
            <div className="absolute top-3 right-3 bg-blue-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
              Most Popular
            </div>
            <div>
              <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold mb-4">
                <Cpu className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Hybrid Edge + Cloud ASR</h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                Lightweight edge audio agents capture ambient acoustic streams on clinical workstations, stream directly to Deepgram Nova-3 Medical & Gemini M10, and inject into EHR.
              </p>
              <ul className="mt-4 space-y-2 text-xs text-slate-600">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Zero local server hardware needed</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Sub-350ms streaming transcription</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>One-click deploy across 5,000+ endpoints</span>
                </li>
              </ul>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-100 text-[11px] font-mono text-blue-600 font-semibold">
              Topology: Hybrid Micro-Agent Architecture
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-2xs hover:border-blue-300 transition-all flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center font-bold mb-4">
                <Lock className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">On-Premises Air-Gapped</h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                Complete on-premise installation designed for defense, sovereign government hospitals, and air-gapped clinical institutions with no public internet ingress.
              </p>
              <ul className="mt-4 space-y-2 text-xs text-slate-600">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>100% data residency inside hospital</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Containerized Kubernetes deployment</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Custom offline ASR model weights</span>
                </li>
              </ul>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-100 text-[11px] font-mono text-slate-400">
              Topology: Sovereign Local Kubernetes
            </div>
          </div>
        </div>
      </section>

      {/* EHR Integration Grid */}
      <section className="bg-white border-y border-slate-200/90 py-16 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <div className="text-xs font-mono font-bold text-blue-600 uppercase tracking-wider">
                EHR INTEROPERABILITY
              </div>
              <h2 className="text-3xl font-bold text-slate-900 tracking-tight mt-1">
                Seamless Integration with Every Leading EHR
              </h2>
              <p className="text-slate-600 text-sm mt-1 max-w-xl">
                Certified HL7 FHIR R4 US Core and SMART on FHIR pipelines ensure that ambient consultation notes flow directly into the physician's existing charting flow.
              </p>
            </div>
            <div className="text-xs font-mono text-slate-500 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200">
              Standards: HL7 FHIR R4 · US Core 3.1.1 · C-CDA
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {ehrIntegrations.map((ehr) => (
              <div
                key={ehr.name}
                className="p-6 rounded-2xl bg-slate-50 border border-slate-200/80 hover:bg-slate-50/80 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-slate-900">{ehr.name}</h3>
                  <span className="text-[11px] font-semibold text-emerald-800 bg-emerald-100/70 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                    {ehr.status}
                  </span>
                </div>
                <div className="text-xs font-mono text-blue-600 font-semibold mt-1">
                  {ehr.protocol}
                </div>
                <p className="text-xs text-slate-600 mt-3 leading-relaxed">
                  {ehr.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive ROI Calculator */}
      <section className="py-16 px-6 max-w-6xl mx-auto w-full">
        <div className="bg-slate-900 text-white rounded-3xl p-8 md:p-12 shadow-xl relative overflow-hidden">
          <div className="max-w-2xl">
            <span className="text-xs font-mono text-blue-400 font-semibold uppercase tracking-wider">
              INTERACTIVE HEALTH SYSTEM MODEL
            </span>
            <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight mt-2 text-white">
              Calculate Your Health System's Annual Clinical ROI
            </h2>
            <p className="text-slate-300 text-sm mt-2 leading-relaxed">
              Estimate documentation hours returned to patient care, physician burnout mitigation, and financial value created through automated ambient documentation.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-10 items-center">
            {/* Sliders (7 Cols) */}
            <div className="lg:col-span-7 space-y-6">
              <div>
                <div className="flex justify-between text-xs font-semibold mb-2">
                  <span className="text-slate-300">Number of Physicians / Providers</span>
                  <span className="font-mono text-blue-400 text-sm font-bold">{cliniciansCount} Providers</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="500"
                  step="5"
                  value={cliniciansCount}
                  onChange={(e) => setCliniciansCount(Number(e.target.value))}
                  className="w-full accent-blue-500 cursor-pointer h-2 bg-slate-800 rounded-lg"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-2">
                  <span className="text-slate-300">Daily Encounters per Physician</span>
                  <span className="font-mono text-blue-400 text-sm font-bold">{encountersPerDay} Encounters</span>
                </div>
                <input
                  type="range"
                  min="8"
                  max="35"
                  step="1"
                  value={encountersPerDay}
                  onChange={(e) => setEncountersPerDay(Number(e.target.value))}
                  className="w-full accent-blue-500 cursor-pointer h-2 bg-slate-800 rounded-lg"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-2">
                  <span className="text-slate-300">Average Physician Hourly Cost / Value</span>
                  <span className="font-mono text-blue-400 text-sm font-bold">${hourlyRate} / hour</span>
                </div>
                <input
                  type="range"
                  min="80"
                  max="300"
                  step="10"
                  value={hourlyRate}
                  onChange={(e) => setHourlyRate(Number(e.target.value))}
                  className="w-full accent-blue-500 cursor-pointer h-2 bg-slate-800 rounded-lg"
                />
              </div>
            </div>

            {/* Calculated Results (5 Cols) */}
            <div className="lg:col-span-5 bg-slate-800/90 border border-slate-700 rounded-2xl p-6 text-center">
              <div className="text-xs uppercase tracking-wider font-semibold text-slate-400">
                Annual Time Returned to Care
              </div>
              <div className="text-4xl font-extrabold text-blue-400 mt-2 font-mono">
                {hoursSavedPerYear.toLocaleString()} <span className="text-base text-slate-300">hours</span>
              </div>
              <div className="text-[11px] text-slate-400 mt-1">
                ≈ {(hoursSavedPerYear / cliniciansCount).toFixed(0)} hours per doctor / year
              </div>

              <div className="mt-6 pt-6 border-t border-slate-700">
                <div className="text-xs uppercase tracking-wider font-semibold text-emerald-400">
                  Estimated Financial Value Unlocked
                </div>
                <div className="text-4xl font-extrabold text-emerald-400 mt-2 font-mono">
                  ${(estimatedAnnualSavings / 1000000).toFixed(2)}M <span className="text-base text-slate-300">/ yr</span>
                </div>
                <div className="text-[11px] text-slate-400 mt-1">
                  Based on 2.4 hrs/day documentation reduction + accelerated billing turnaround
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Enterprise Pilot Request Form */}
      <section id="enterprise-request" className="py-16 px-6 max-w-4xl mx-auto w-full">
        <div className="bg-white rounded-3xl border border-slate-200/90 p-8 md:p-10 shadow-sm">
          <div className="text-center max-w-lg mx-auto mb-8">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>30-DAY ENTERPRISE SANDBOX</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">
              Request Health System Pilot
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Connect with our enterprise clinical deployment team to launch a scoped department pilot.
            </p>
          </div>

          {formSubmitted ? (
            <div className="text-center p-8 bg-emerald-50 rounded-2xl border border-emerald-200">
              <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto mb-3" />
              <h3 className="text-lg font-bold text-emerald-900">Enterprise Pilot Request Submitted</h3>
              <p className="text-xs text-emerald-700 max-w-md mx-auto mt-2 leading-relaxed">
                Thank you, {formData.name || 'Doctor'}. Our Chief Medical Officer and Enterprise Solutions Architect will review your institutional profile ({formData.organization || 'Health System'}) and contact you within 1 business day.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setFormSubmitted(false)}
                className="mt-6 rounded-xl border-emerald-300 text-emerald-800"
              >
                Submit Another Request
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmitPilot} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Your Full Name & Credentials
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Dr. Rajesh Verma, MD"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Institutional Work Email
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="name@healthsystem.org"
                    value={formData.workEmail}
                    onChange={(e) => setFormData({ ...formData, workEmail: e.target.value })}
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Health System / Organization
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Apollo Hospitals / Mayo Clinic"
                    value={formData.organization}
                    onChange={(e) => setFormData({ ...formData, organization: e.target.value })}
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Primary EHR Platform
                  </label>
                  <select
                    value={formData.ehrSystem}
                    onChange={(e) => setFormData({ ...formData, ehrSystem: e.target.value })}
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 bg-white"
                  >
                    <option value="Epic Systems">Epic Systems</option>
                    <option value="Oracle Cerner">Oracle Cerner</option>
                    <option value="MEDITECH">MEDITECH Expanse</option>
                    <option value="Athenahealth">Athenahealth</option>
                    <option value="Custom / Other">Custom / Other In-house EHR</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Department Physician Count
                  </label>
                  <select
                    value={formData.physicianCount}
                    onChange={(e) => setFormData({ ...formData, physicianCount: e.target.value })}
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 bg-white"
                  >
                    <option value="5-20">5 – 20 Physicians</option>
                    <option value="20-50">20 – 50 Physicians</option>
                    <option value="50-200">50 – 200 Physicians</option>
                    <option value="200+">200+ Physicians (System-wide)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Pilot Scope & Special Requirements (Optional)
                </label>
                <textarea
                  rows={3}
                  placeholder="Target clinical specialties (e.g. Neurology, Cardiology, Family Medicine), deployment topology preference..."
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div className="pt-2 flex items-center justify-between">
                <span className="text-[11px] text-slate-400">
                  🔒 HIPAA Compliant · Direct NDA & Enterprise BAA provided
                </span>
                <Button
                  type="submit"
                  size="md"
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl px-6"
                  rightIcon={<Send className="w-3.5 h-3.5" />}
                >
                  Submit Pilot Request
                </Button>
              </div>
            </form>
          )}
        </div>
      </section>

      <PublicFooter />
    </div>
  );
};
