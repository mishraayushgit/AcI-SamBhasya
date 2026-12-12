import React, { useState } from 'react';
import { useRouter } from '../../context/RouterContext';
import { useAuth } from '../../context/AuthContext';
import {
  Sparkles,
  ArrowRight,
  ArrowUp,
  Lock,
  CheckCircle2,
  Linkedin,
  Github,
  Twitter,
  Mail,
} from 'lucide-react';
import { BrandMark } from '../ui/BrandMark';
import { cn } from '../../utils/cn';

export const PublicFooter: React.FC = () => {
  const { navigate } = useRouter();
  const { session } = useAuth();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [activeTopic, setActiveTopic] = useState<
    'Quarterly Preprints' | 'Volumetric Imaging Benchmark Data' | 'SaMD Governance Briefs'
  >('Quarterly Preprints');

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) return;
    setSubscribed(true);
    setTimeout(() => {
      setEmail('');
    }, 4500);
  };

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  return (
    <footer className="bg-[#071324] text-slate-300 pt-16 pb-12 px-6 sm:px-10 font-sans relative overflow-hidden selection:bg-cyan-900 selection:text-cyan-100">
      {/* ─────────────────────────────────────────────────────────────
          EXACT GEOMETRIC BACKGROUND FROM REFERENCE IMAGE
          Features subtle angled polygon cut and depth contrast
         ───────────────────────────────────────────────────────────── */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Angled background slash / facet */}
        <div
          className="absolute -top-24 left-1/3 w-[600px] h-[900px] bg-gradient-to-b from-[#0e213b]/40 via-[#0a182c]/20 to-transparent transform -skew-x-[22deg] border-l border-sky-500/10 pointer-events-none"
        />
        {/* Soft radial ambient glow */}
        <div className="absolute top-12 left-1/4 w-[500px] h-[350px] bg-blue-900/15 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-10 right-10 w-[400px] h-[300px] bg-cyan-950/20 rounded-full blur-[100px] pointer-events-none" />
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        {/* ─────────────────────────────────────────────────────────────
            TOP CARD: "RESEARCH & CLINICAL DISPATCHES" / STAY INFORMED
            Direct pixel-level alignment with reference image
           ───────────────────────────────────────────────────────────── */}
        <div className="bg-[#0b1b30]/95 border border-[#193557] rounded-3xl p-8 sm:p-10 lg:p-12 shadow-2xl relative mb-16 backdrop-blur-md">
          {/* Subtle internal gradient shine */}
          <div className="absolute top-0 right-0 w-2/5 h-full bg-gradient-to-l from-blue-950/25 to-transparent rounded-3xl pointer-events-none" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
            {/* Left Column: Heading, description, pills */}
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold text-cyan-300 bg-cyan-950/60 border border-cyan-800/70 shadow-xs">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                <span>Research & Clinical Dispatches</span>
              </div>

              <h2 className="text-3xl sm:text-4xl font-serif text-white tracking-tight font-normal">
                Stay Informed
              </h2>

              <p className="text-xs sm:text-sm text-slate-300/90 max-w-xl leading-relaxed">
                Subscribe to receive peer-reviewed preprints, multi-center benchmark evaluations, architectural blueprints, and updates on ACI-SAMBHASYA's multimodal clinical AI research.
              </p>

              {/* Research Topic Filter Pills */}
              <div className="flex flex-wrap gap-2.5 pt-2">
                {[
                  'Quarterly Preprints',
                  'Volumetric Imaging Benchmark Data',
                  'SaMD Governance Briefs',
                ].map((topic) => (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => setActiveTopic(topic as any)}
                    className={cn(
                      'text-xs font-mono px-3.5 py-1.5 rounded-lg border transition-all cursor-pointer',
                      activeTopic === topic
                        ? 'bg-[#142c4c] border-cyan-400/80 text-cyan-200 shadow-xs'
                        : 'bg-[#081525] border-[#1b3452] text-slate-400 hover:text-slate-200 hover:border-slate-500'
                    )}
                  >
                    {topic}
                  </button>
                ))}
              </div>
            </div>

            {/* Right Column: Email Subscription Form */}
            <div className="lg:col-span-5 flex flex-col justify-center">
              {subscribed ? (
                <div className="p-5 rounded-2xl bg-emerald-950/70 border border-emerald-500/60 text-emerald-200 text-xs font-semibold flex items-center gap-3 animate-in fade-in">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  <div>
                    <div className="text-sm font-bold text-white">Subscription Confirmed</div>
                    <div className="text-emerald-300/80 text-[11px] mt-0.5">
                      You will receive {activeTopic} directly to your institutional inbox.
                    </div>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubscribe} className="space-y-3">
                  <div className="flex flex-col sm:flex-row items-stretch gap-2.5">
                    <div className="relative flex-1">
                      <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Enter your institutional email..."
                        className="w-full bg-[#081423] border border-[#1c3656] text-xs text-white placeholder-slate-500 rounded-xl px-4 py-3 pl-10 focus:outline-none focus:ring-2 focus:ring-cyan-400/80 focus:border-cyan-400 font-mono transition-all"
                      />
                    </div>
                    <button
                      type="submit"
                      className="px-6 py-3 bg-[#00c9a7] hover:bg-[#00b495] text-slate-950 font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition-all shadow-md shadow-[#00c9a7]/20 whitespace-nowrap cursor-pointer shrink-0"
                    >
                      <span>Subscribe</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Trust and Encryption Micro-copy */}
                  <div className="flex items-center justify-between text-[11px] text-slate-400 px-1 pt-1 font-mono">
                    <span>No spam. Periodic scientific updates only.</span>
                    <span className="flex items-center gap-1 text-cyan-400">
                      <Lock className="w-3 h-3 text-cyan-400" />
                      <span>TLS 1.3 Encrypted</span>
                    </span>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* ─────────────────────────────────────────────────────────────
            LOWER SECTION: BRAND / IDENTITY (LEFT) & COLLABORATIONS (RIGHT)
            (Ecosystem and Methodology removed as requested)
           ───────────────────────────────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start pb-12 border-b border-[#132742]">
          {/* Left Column: Logo, description, governance tags, social (7 Cols) */}
          <div className="lg:col-span-7 space-y-4">
            {/* Brand mark */}
            <BrandMark className="w-12 h-12" />

            <p className="text-xs text-slate-400 leading-relaxed max-w-xl">
              ACI-SAMBHASYA is a research-driven clinical AI ecosystem transforming medical imaging, clinical dialogues, and distributed institutional intelligence into structured, explainable, and human-validated clinical intelligence.
            </p>

            {/* Scientific Badges */}
            <div className="flex flex-wrap gap-2 pt-1">
              <span className="text-[10px] font-mono font-semibold tracking-wider px-2.5 py-1 rounded bg-[#0e213b] border border-[#1b3558] text-slate-300">
                SCIENTIFIC RESEARCH
              </span>
              <span className="text-[10px] font-mono font-semibold tracking-wider px-2.5 py-1 rounded bg-[#0e213b] border border-[#1b3558] text-slate-300">
                HUMAN-IN-THE-LOOP
              </span>
              <span className="text-[10px] font-mono font-semibold tracking-wider px-2.5 py-1 rounded bg-[#0e213b] border border-[#1b3558] text-slate-300">
                GOVERNED EVOLUTION
              </span>
            </div>

            {/* Open Science & Socials */}
            <div className="pt-3">
              <span className="text-[10px] uppercase tracking-widest text-slate-500 font-bold block mb-2 font-mono">
                RESEARCH & OPEN SCIENCE
              </span>
              <div className="flex items-center gap-2.5">
                <a
                  href="https://linkedin.com"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="LinkedIn"
                  className="w-8 h-8 rounded-full bg-[#0e213b] border border-[#1b3558] text-slate-400 hover:text-white hover:border-cyan-400 flex items-center justify-center transition-colors"
                >
                  <Linkedin className="w-3.5 h-3.5" />
                </a>
                <a
                  href="https://github.com"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="GitHub"
                  className="w-8 h-8 rounded-full bg-[#0e213b] border border-[#1b3558] text-slate-400 hover:text-white hover:border-cyan-400 flex items-center justify-center transition-colors"
                >
                  <Github className="w-3.5 h-3.5" />
                </a>
                <a
                  href="https://twitter.com"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Twitter"
                  className="w-8 h-8 rounded-full bg-[#0e213b] border border-[#1b3558] text-slate-400 hover:text-white hover:border-cyan-400 flex items-center justify-center transition-colors"
                >
                  <Twitter className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>

          {/* Right Column: COLLABORATIONS & WORKSPACE ACCESS (5 Cols) */}
          <div className="lg:col-span-5 space-y-4 text-xs lg:pl-10">
            <h4 className="text-[11px] font-mono uppercase tracking-widest text-slate-200 font-bold mb-3">
              COLLABORATIONS
            </h4>
            <p className="text-slate-400 leading-relaxed text-xs max-w-md">
              Open to clinical trials, university research, and institutional validation partnerships.
            </p>

            <div className="pt-1 space-y-3">
              <button
                type="button"
                onClick={() => navigate('/enterprise')}
                className="w-full max-w-xs bg-[#0f233f] hover:bg-[#152e52] border border-[#23446e] hover:border-cyan-400/60 text-white text-xs font-semibold px-5 py-3 rounded-xl flex items-center justify-between transition-all cursor-pointer shadow-sm"
              >
                <span>Initiate Inquiry</span>
                <ArrowRight className="w-3.5 h-3.5 text-cyan-400" />
              </button>

              <div>
                <button
                  type="button"
                  onClick={() => {
                    if (session.isAuthenticated) {
                      navigate('/app/dashboard');
                    } else {
                      navigate('/login');
                    }
                  }}
                  className="text-xs font-bold text-cyan-300 hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer pt-1"
                >
                  <span>Enter Workspace</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ─────────────────────────────────────────────────────────────
            BOTTOM BAR: COMPLIANCE NOTICE + BACK TO TOP BUTTON
           ───────────────────────────────────────────────────────────── */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 font-mono">
          <p>© 2026 ACI-SAMBHASYA All rights reserved. HIPAA and SOC 2 Type II Aligned. US Core FHIR R4.</p>

          <div className="flex items-center gap-4">
            <span
              className="hover:text-slate-300 cursor-pointer transition-colors"
              onClick={() => navigate('/clinical-safety')}
            >
              Privacy Architecture
            </span>
            <span>·</span>
            <span
              className="hover:text-slate-300 cursor-pointer transition-colors"
              onClick={() => navigate('/clinical-safety')}
            >
              SaMD Governance
            </span>
            <span>·</span>
            <span
              className="hover:text-slate-300 cursor-pointer transition-colors"
              onClick={() => navigate('/enterprise')}
            >
              Terms of Research
            </span>

            {/* Back to Top Button */}
            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Scroll to top"
              className="w-9 h-9 rounded-full bg-[#0e213b] border border-[#1b3558] text-slate-300 hover:text-white hover:border-cyan-400 flex items-center justify-center transition-all cursor-pointer ml-3 shadow-xs"
              title="Back to Top"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
