import React, { useState } from 'react';
import { useRouter } from '../../context/RouterContext';
import { PublicNav } from '../../components/public/PublicNav';
import { PublicFooter } from '../../components/public/PublicFooter';
import { Button } from '../../components/ui/Button';
import {
  Activity,
  Heart,
  Sparkles,
  Stethoscope,
  Cpu,
  ShieldCheck,
  CheckCircle2,
  Mail,
  MapPin,
  Users,
  Award,
  ArrowRight,
  Send,
  Zap,
} from 'lucide-react';

export const AboutUsView: React.FC = () => {
  const { navigate } = useRouter();

  const [contactSubmitted, setContactSubmitted] = useState(false);
  const [contactData, setContactData] = useState({
    name: '',
    email: '',
    organization: '',
    category: 'Clinical Trial / Health System Pilot',
    message: '',
  });

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setContactSubmitted(true);
  };

  const leadership = [
    {
      name: 'Attending Clinician, MD',
      role: 'Chief Medical Officer & Co-Founder',
      credential: 'Board Certified Neurologist & Clinical Informatics Fellow',
      bio: 'Practicing clinician with 15+ years in academic medical centers. Leading clinical safety protocols and physician validation gates.',
    },
    {
      name: 'Aaditya Sen, MS',
      role: 'Chief Technology Officer & Co-Founder',
      credential: 'Ex-AI Research Lead, Speech & Language Intelligence',
      bio: 'Pioneered acoustic forced alignment and low-latency speech pipelines. Architect of the ACI-SAMBHASYA M1–M12 modular framework.',
    },
    {
      name: 'Dr. Esther Howard, MD, MPH',
      role: 'Head of Clinical Quality & Invariants',
      credential: 'Internal Medicine & Hospital Epidemiology',
      bio: 'Oversees deterministic safety rules, drug-allergy contraindication interception, and FHIR US Core interoperability.',
    },
    {
      name: 'Priya Narayanan',
      role: 'VP of Health System Engineering',
      credential: 'Healthcare Interoperability & HL7 Specialist',
      bio: 'Decade of experience integrating EHR systems with Epic Systems, Cerner Millennium, and MEDITECH hospital networks.',
    },
  ];

  const milestones = [
    {
      year: '2024',
      title: 'ACI-SAMBHASYA Conception',
      desc: 'Formed by doctors and speech researchers frustrated by 2+ hours of EHR "pajama time" every night.',
    },
    {
      year: '2025',
      title: 'Deepgram Nova-3 Medical Integration',
      desc: 'Shifted to Deepgram Nova-3 Medical as the primary acoustic streaming engine, achieving sub-350ms turnaround.',
    },
    {
      year: '2026',
      title: 'Zero-Hallucination M1–M12 Pipeline',
      desc: 'Launched Google Gemini M10 SOAP Generator with strict invariant safety gates and FHIR R4 certified bi-directional exports.',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans selection:bg-blue-100 selection:text-blue-900">
      <PublicNav />

      {/* Hero Section */}
      <section className="bg-white border-b border-slate-200/90 py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200 mb-6">
            <Activity className="w-3.5 h-3.5" />
            <span>ACI-SAMBHASYA HEALTH · THE STORY BEHIND ACI-SAMBHASYA</span>
          </div>

          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-tight">
            Restoring the Sacred Bond Between <br />
            <span className="text-blue-600">Physician and Patient</span>
          </h1>

          <p className="text-lg md:text-xl text-slate-600 mt-6 max-w-3xl leading-relaxed">
            Doctors did not spend a decade in medical school to become data-entry clerks staring into EHR screens.
            ACI-SAMBHASYA was founded to make clinical documentation entirely ambient, invisible, and safe.
          </p>

          <div className="flex flex-wrap items-center gap-4 mt-8">
            <Button
              size="lg"
              onClick={() => navigate('/login')}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-md shadow-blue-500/20 px-8"
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Experience the Workspace
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => {
                const el = document.getElementById('contact-section');
                el?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="rounded-xl border-slate-300 text-slate-700 hover:bg-slate-50 font-semibold"
            >
              Contact Leadership
            </Button>
          </div>
        </div>
      </section>

      {/* Core Technological Pillars */}
      <section className="py-16 px-6 max-w-6xl mx-auto w-full">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl font-bold text-slate-900 tracking-tight">
            Our Technological Foundations
          </h2>
          <p className="text-slate-600 text-sm mt-2">
            Built from the ground up on industry-leading acoustic and clinical intelligence platforms.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-2xs hover:border-blue-300 transition-all">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold mb-4">
              <Zap className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Deepgram Nova-3 Medical</h3>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              Real-time streaming speech recognition tuned specifically for clinical vocabularies, pharmacopeia, multi-speaker dialogue, and Indian/international clinical accents.
            </p>
            <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] font-mono text-slate-400">
              <span>Latency: &lt; 350ms</span>
              <span className="text-emerald-600 font-semibold">Primary ASR</span>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-2xs hover:border-blue-300 transition-all">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold mb-4">
              <Sparkles className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Google Gemini M10 Scribe</h3>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              Medical language synthesis engine enforcing zero-hallucination factual grounding. Transforms conversational turns into structured Subjective, Objective, Assessment, and Plan notes.
            </p>
            <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] font-mono text-slate-400">
              <span>Model: M10 Engine</span>
              <span className="text-indigo-600 font-semibold">Zero-Hallucination</span>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-2xs hover:border-blue-300 transition-all">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold mb-4">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Deterministic Invariant Gates</h3>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              Safety rules that prevent allergic contradictions, disambiguate negated symptoms, and require mandatory M11 physician digital sign-off prior to EHR synchronization.
            </p>
            <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] font-mono text-slate-400">
              <span>Governance: M11 Gate</span>
              <span className="text-teal-700 font-semibold">Human-in-the-Loop</span>
            </div>
          </div>
        </div>
      </section>

      {/* Leadership & Advisory */}
      <section className="bg-white border-y border-slate-200/90 py-16 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl font-bold text-slate-900 tracking-tight">
              Clinical & Engineering Leadership
            </h2>
            <p className="text-slate-600 text-sm mt-2">
              Guided by practicing physicians and speech AI engineers dedicated to patient safety and clinical excellence.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {leadership.map((leader) => (
              <div
                key={leader.name}
                className="p-6 rounded-2xl bg-slate-50 border border-slate-200/80 hover:bg-slate-50/80 transition-colors"
              >
                <div className="flex items-center gap-3.5 mb-3">
                  <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-700 font-bold text-base flex items-center justify-center shrink-0">
                    {leader.name
                      .replace(/^Dr\.\s*/, '')
                      .split(' ')
                      .map((n) => n[0])
                      .join('')}
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">{leader.name}</h3>
                    <div className="text-xs font-semibold text-blue-600">{leader.role}</div>
                  </div>
                </div>

                <div className="text-[11px] font-mono text-slate-500 mb-2">
                  {leader.credential}
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">
                  {leader.bio}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Milestones */}
      <section className="py-16 px-6 max-w-4xl mx-auto w-full">
        <div className="text-center max-w-xl mx-auto mb-10">
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
            Our Journey & Milestones
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            From initial research prototype to enterprise hospital deployment.
          </p>
        </div>

        <div className="relative border-l-2 border-slate-200 ml-4 md:ml-32 space-y-8 pl-6">
          {milestones.map((m, i) => (
            <div key={i} className="relative">
              <span className="absolute -left-[31px] top-1 w-4 h-4 rounded-full bg-blue-600 border-4 border-white shadow-xs" />
              <div className="font-mono text-xs font-bold text-blue-600">{m.year}</div>
              <h4 className="text-sm font-bold text-slate-900 mt-0.5">{m.title}</h4>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">{m.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Contact & Partnerships Form */}
      <section id="contact-section" className="bg-white border-t border-slate-200/90 py-16 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="bg-slate-50 rounded-3xl border border-slate-200/90 p-8 md:p-10 shadow-sm">
            <div className="text-center max-w-lg mx-auto mb-8">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 mb-2">
                <Mail className="w-3.5 h-3.5" />
                <span>DIRECT CLINICAL INQUIRIES</span>
              </div>
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
                Connect with ACI-SAMBHASYA Clinical Systems
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Reach out for clinical partnerships, hospital system trials, or academic research inquiries.
              </p>
            </div>

            {contactSubmitted ? (
              <div className="text-center p-8 bg-emerald-50 rounded-2xl border border-emerald-200">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto mb-2" />
                <h3 className="text-base font-bold text-emerald-900">Message Received</h3>
                <p className="text-xs text-emerald-700 mt-1">
                  Thank you, {contactData.name}. Our partnerships team will respond to {contactData.email} within 24 hours.
                </p>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setContactSubmitted(false)}
                  className="mt-4 rounded-xl border-emerald-300 text-emerald-800"
                >
                  Send Another Message
                </Button>
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">
                      Your Name
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Dr. Full Name"
                      value={contactData.name}
                      onChange={(e) => setContactData({ ...contactData, name: e.target.value })}
                      className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 bg-white"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="name@hospital.org"
                      value={contactData.email}
                      onChange={(e) => setContactData({ ...contactData, email: e.target.value })}
                      className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 bg-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">
                      Organization / Hospital
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Hospital or Institution name"
                      value={contactData.organization}
                      onChange={(e) => setContactData({ ...contactData, organization: e.target.value })}
                      className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 bg-white"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">
                      Inquiry Category
                    </label>
                    <select
                      value={contactData.category}
                      onChange={(e) => setContactData({ ...contactData, category: e.target.value })}
                      className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 bg-white"
                    >
                      <option value="Clinical Trial / Health System Pilot">Clinical Trial / Health System Pilot</option>
                      <option value="EHR Interoperability & Integration">EHR Interoperability & Integration</option>
                      <option value="Academic Speech Research">Academic Speech Research</option>
                      <option value="Media & Press">Media & Press</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Message
                  </label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Tell us about your clinic or health system requirements..."
                    value={contactData.message}
                    onChange={(e) => setContactData({ ...contactData, message: e.target.value })}
                    className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 bg-white"
                  />
                </div>

                <div className="flex justify-end pt-2">
                  <Button
                    type="submit"
                    size="md"
                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl px-6"
                    rightIcon={<Send className="w-3.5 h-3.5" />}
                  >
                    Send Message
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
};
