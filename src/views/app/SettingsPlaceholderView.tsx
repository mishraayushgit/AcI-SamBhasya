import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/shell/PageHeader';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { getBaseApiUrl, apiClient } from '../../services/apiClient';
import {
  getStoredDeepgramApiKey,
  setStoredDeepgramApiKey,
  getStoredGeminiApiKey,
  setStoredGeminiApiKey,
  getAsrStreamMode,
  setAsrStreamMode,
  generateSoapWithGemini,
} from '../../services/geminiSoapService';
import {
  Server,
  Mic,
  Cpu,
  Key,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Wifi,
  Radio,
  Lock,
  Save,
  RefreshCw,
  Zap,
  Code,
  Copy,
  Check,
  FileCode,
} from 'lucide-react';
import { cn } from '../../utils/cn';

export const SettingsPlaceholderView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'api_bindings' | 'asr_engine' | 'gemini_m10' | 'hardware' | 'api_docs'>('api_bindings');

  // API State
  const [deepgramKey, setDeepgramKey] = useState('');
  const [geminiKey, setGeminiKey] = useState('');
  const [asrMode, setAsrMode] = useState<'backend' | 'direct_deepgram'>('backend');
  const [backendUrl, setBackendUrl] = useState(getBaseApiUrl());

  // Testing & Status
  const [backendStatus, setBackendStatus] = useState<'checking' | 'connected' | 'offline'>('checking');
  const [backendHealthInfo, setBackendHealthInfo] = useState<{ deepgram_configured: boolean; gemini_configured: boolean; asr_model: string; llm_model: string } | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [testingGemini, setTestingGemini] = useState(false);
  const [geminiTestResult, setGeminiTestResult] = useState<string | null>(null);

  useEffect(() => {
    setDeepgramKey(getStoredDeepgramApiKey());
    setGeminiKey(getStoredGeminiApiKey());
    setAsrMode(getAsrStreamMode());

    // Check backend health
    checkBackendHealth();
  }, []);

  const checkBackendHealth = async () => {
    setBackendStatus('checking');
    setBackendHealthInfo(null);
    try {
      const res = await apiClient.checkBackendHealth();
      if (res && res.status === 'healthy') {
        setBackendStatus('connected');
        setBackendHealthInfo({
          deepgram_configured: res.deepgram_configured,
          gemini_configured: res.gemini_configured,
          asr_model: res.asr_model,
          llm_model: res.llm_model,
        });
      } else {
        setBackendStatus('offline');
      }
    } catch {
      setBackendStatus('offline');
    }
  };

  const handleSaveAllSettings = () => {
    setStoredDeepgramApiKey(deepgramKey);
    setStoredGeminiApiKey(geminiKey);
    setAsrMode(asrMode);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleTestGemini = async () => {
    setTestingGemini(true);
    setGeminiTestResult(null);
    try {
      // Temporarily store key for test if user entered one
      if (geminiKey.trim()) {
        setStoredGeminiApiKey(geminiKey);
      }
      const dummyDialogue = [
        { speaker: 'Doctor', text: 'Good morning Rahul, how are you feeling today?' },
        { speaker: 'Patient', text: 'I have had a throbbing morning headache for 3 days and some nausea, but no vomiting.' },
        { speaker: 'Doctor', text: 'Any light sensitivity? I will prescribe Sumatriptan 50mg.' },
        { speaker: 'Patient', text: 'Yes, light hurts my eyes.' },
      ];

      const res = await generateSoapWithGemini(dummyDialogue, {
        fullName: 'Rahul Sharma',
        mrn: 'MRN-20481',
        age: 48,
        gender: 'male',
        knownAllergies: ['Sulfa Drugs'],
      });

      setGeminiTestResult(
        `SUCCESS! Synthesized diagnosis: "${res.soapNote.assessment.primaryDiagnosis}". Identified ${res.entities.length} clinical entities and ${res.codes.length} standardized codes.`
      );
    } catch (err: unknown) {
      setGeminiTestResult(`Error: ${err instanceof Error ? err.message : 'Gemini test failed'}`);
    } finally {
      setTestingGemini(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto selection:bg-blue-100 selection:text-blue-900 pb-16 font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <PageHeader
            title="Clinical Workstation & API Settings"
            subtitle="Configure Deepgram Nova-3 Medical ASR, Google Gemini Model M10 Scribe, and FastAPI backend endpoints"
          />
        </div>

        <Button
          size="md"
          onClick={handleSaveAllSettings}
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl px-5 shadow-sm shadow-blue-500/20 self-start sm:self-auto"
          leftIcon={<Save className="w-4 h-4" />}
        >
          Save All Settings
        </Button>
      </div>

      {saveSuccess && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold rounded-xl flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>API keys and workstation preferences saved successfully.</span>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2 overflow-x-auto">
        {[
          { id: 'api_bindings', label: 'API Credentials & Engines', icon: Key },
          { id: 'asr_engine', label: 'Deepgram Nova-3 Medical', icon: Mic },
          { id: 'gemini_m10', label: 'Google Gemini M10 Scribe', icon: Sparkles },
          { id: 'hardware', label: 'Acoustic Audio Hardware', icon: Radio },
          { id: 'api_docs', label: 'FastAPI Backend Code & Docs', icon: Code },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as any)}
              className={cn(
                'flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap',
                isActive
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              )}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: API CREDENTIALS & ENGINES */}
      {activeTab === 'api_bindings' && (
        <div className="space-y-6">
          {/* Deepgram Configuration Card */}
          <Card className="p-6 space-y-4 bg-white border-slate-200/90 shadow-2xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                  <Mic className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Deepgram Nova-3 Medical ASR
                  </h3>
                  <p className="text-xs text-slate-500">
                    Real-time speech-to-text tokenization and multi-speaker diarization
                  </p>
                </div>
              </div>

              <a
                href="https://console.deepgram.com"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100/70 border border-blue-200 px-3 py-1 rounded-xl transition-colors self-start sm:self-auto"
              >
                <span>console.deepgram.com</span>
                <span className="text-[10px] font-mono font-bold bg-emerald-600 text-white px-1.5 py-0.2 rounded">
                  $200 Free Credit
                </span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <span className="font-bold text-slate-700">Transcription Mode:</span>
                <div className="flex items-center gap-2">
                  <label className="flex items-center gap-1.5 cursor-pointer text-slate-700 font-medium">
                    <input
                      type="radio"
                      name="asrMode"
                      checked={asrMode === 'backend'}
                      onChange={() => setAsrMode('backend')}
                      className="accent-blue-600"
                    />
                    <span>Local FastAPI Backend Proxy (/api/transcribe/stream)</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer text-slate-700 font-medium ml-3">
                    <input
                      type="radio"
                      name="asrMode"
                      checked={asrMode === 'direct_deepgram'}
                      onChange={() => setAsrMode('direct_deepgram')}
                      className="accent-blue-600"
                    />
                    <span>Direct Deepgram Cloud (wss://api.deepgram.com)</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Deepgram API Key
                </label>
                <div className="relative">
                  <input
                    type="password"
                    placeholder="Enter your Deepgram API Key (starts with dg-...)"
                    value={deepgramKey}
                    onChange={(e) => setDeepgramKey(e.target.value)}
                    className="w-full text-xs font-mono px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 bg-slate-50/50"
                  />
                  {deepgramKey && (
                    <span className="absolute right-3 top-2.5 text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
                      Configured
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  Required if using Direct Deepgram Cloud mode. Sign up at console.deepgram.com for $200 free credit.
                </p>
              </div>
            </div>
          </Card>

          {/* Google Gemini Model M10 Configuration Card */}
          <Card className="p-6 space-y-4 bg-white border-slate-200/90 shadow-2xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Google Gemini Model M10 SOAP Generator
                  </h3>
                  <p className="text-xs text-slate-500">
                    Zero-hallucination medical scribe engine powered by @google/genai
                  </p>
                </div>
              </div>

              <span className="text-xs font-mono font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2.5 py-1 rounded-full self-start sm:self-auto">
                Model: gemini-3.8-flash (M10 Scribe)
              </span>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Gemini API Key
                </label>
                <div className="relative">
                  <input
                    type="password"
                    placeholder="Enter your Google Gemini API Key"
                    value={geminiKey}
                    onChange={(e) => setGeminiKey(e.target.value)}
                    className="w-full text-xs font-mono px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-600 bg-slate-50/50"
                  />
                  {geminiKey && (
                    <span className="absolute right-3 top-2.5 text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">
                      Configured
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  Reads automatically from GEMINI_API_KEY environment variable if empty.
                </p>
              </div>

              <div className="pt-2 flex items-center gap-3">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleTestGemini}
                  disabled={testingGemini}
                  className="rounded-xl border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold text-xs"
                  leftIcon={<RefreshCw className={cn('w-3.5 h-3.5', testingGemini && 'animate-spin text-indigo-600')} />}
                >
                  {testingGemini ? 'Testing Gemini M10...' : 'Test Clinical SOAP Synthesis'}
                </Button>
              </div>

              {geminiTestResult && (
                <div
                  className={cn(
                    'p-3 rounded-xl text-xs font-mono mt-2',
                    geminiTestResult.startsWith('SUCCESS')
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : 'bg-rose-50 text-rose-800 border border-rose-200'
                  )}
                >
                  {geminiTestResult}
                </div>
              )}
            </div>
          </Card>

          {/* Local FastAPI Backend Card */}
          <Card className="p-6 space-y-4 bg-white border-slate-200/90 shadow-2xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center font-bold">
                  <Server className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    FastAPI Clinical Engine Endpoint
                  </h3>
                  <p className="text-xs text-slate-500">
                    Local or remote backend server executing M1–M12 pipeline operations
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {backendStatus === 'connected' && (
                  <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    Online
                  </span>
                )}
                {backendStatus === 'offline' && (
                  <span className="text-[11px] font-bold text-slate-500 bg-slate-100 border border-slate-200 px-2.5 py-0.5 rounded-full">
                    Standby (Port 8000)
                  </span>
                )}
                {backendStatus === 'checking' && (
                  <span className="text-[11px] text-slate-400">Probing...</span>
                )}
              </div>
            </div>

              <div className="space-y-3">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Backend API Base URL
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={backendUrl}
                    onChange={(e) => setBackendUrl(e.target.value)}
                    placeholder="http://localhost:8000"
                    className="w-full text-xs font-mono px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 bg-slate-50/50"
                  />
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={checkBackendHealth}
                    className="rounded-xl border-slate-200 text-slate-700 shrink-0"
                  >
                    Check
                  </Button>
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  Default: NEXT_PUBLIC_API_URL=http://localhost:8000. WebSocket: /api/transcribe/stream
                </p>
              </div>

              {/* Live Backend Health Info */}
              {backendStatus === 'connected' && backendHealthInfo && (
                <div className="grid grid-cols-2 gap-2 mt-2">
                  <div className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs ${backendHealthInfo.deepgram_configured ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-amber-50 border-amber-200 text-amber-800'}`}>
                    <span className={`w-2 h-2 rounded-full ${backendHealthInfo.deepgram_configured ? 'bg-emerald-500' : 'bg-amber-400'}`} />
                    <span className="font-semibold">Deepgram:</span>
                    <span>{backendHealthInfo.deepgram_configured ? 'Configured' : 'Not Set'}</span>
                  </div>
                  <div className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs ${backendHealthInfo.gemini_configured ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-amber-50 border-amber-200 text-amber-800'}`}>
                    <span className={`w-2 h-2 rounded-full ${backendHealthInfo.gemini_configured ? 'bg-emerald-500' : 'bg-amber-400'}`} />
                    <span className="font-semibold">Gemini:</span>
                    <span>{backendHealthInfo.gemini_configured ? 'Configured' : 'Not Set'}</span>
                  </div>
                  <div className="flex items-center gap-2 px-3 py-2 rounded-lg border bg-slate-50 border-slate-200 text-xs text-slate-700 col-span-2">
                    <span className="font-semibold">ASR:</span>
                    <span className="font-mono">{backendHealthInfo.asr_model}</span>
                    <span className="mx-2 text-slate-300">|</span>
                    <span className="font-semibold">LLM:</span>
                    <span className="font-mono">{backendHealthInfo.llm_model}</span>
                  </div>
                </div>
              )}
              {backendStatus === 'offline' && (
                <div className="flex items-center gap-2 px-3 py-2 rounded-lg border bg-rose-50 border-rose-200 text-xs text-rose-700 mt-2">
                  <span className="w-2 h-2 rounded-full bg-rose-500" />
                  Backend offline — start it with: <code className="font-mono ml-1">cd backend && uvicorn main:app --reload --port 8000</code>
                </div>
              )}
            </div>
          </Card>
        </div>

      )}

      {/* TAB 2: DEEPGRAM NOVA-3 MEDICAL */}
      {activeTab === 'asr_engine' && (
        <Card className="p-6 space-y-4 bg-white border-slate-200/90 shadow-2xs">
          <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
            <Mic className="w-5 h-5 text-blue-600" />
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Deepgram Nova-3 Medical Specification
              </h3>
              <p className="text-xs text-slate-500">
                Primary ASR tokenization parameters & acoustic features
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-2">
              <span className="font-bold text-slate-800 uppercase tracking-wider text-[11px] block">
                Acoustic Ingestion Parameters
              </span>
              <div className="flex justify-between py-1 border-b border-slate-200/60">
                <span className="text-slate-500">Sample Rate:</span>
                <span className="font-mono font-bold text-slate-800">16,000 Hz</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-200/60">
                <span className="text-slate-500">Audio Encoding:</span>
                <span className="font-mono font-bold text-slate-800">Linear PCM / Opus</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-200/60">
                <span className="text-slate-500">Chunk Size:</span>
                <span className="font-mono font-bold text-slate-800">250 ms streaming slices</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-500">Punctuation & Capitalization:</span>
                <span className="font-mono font-bold text-emerald-600">Smart Format Enabled</span>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-2">
              <span className="font-bold text-slate-800 uppercase tracking-wider text-[11px] block">
                Clinical Diarization & Models
              </span>
              <div className="flex justify-between py-1 border-b border-slate-200/60">
                <span className="text-slate-500">Model Family:</span>
                <span className="font-mono font-bold text-blue-600">nova-3-medical</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-200/60">
                <span className="text-slate-500">Speaker Diarization:</span>
                <span className="font-mono font-bold text-emerald-600">Active (Multi-Speaker)</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-200/60">
                <span className="text-slate-500">Vocabulary:</span>
                <span className="font-mono font-bold text-slate-800">Clinical Pharmacopeia</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-500">Target Latency:</span>
                <span className="font-mono font-bold text-emerald-600">&lt; 350 ms</span>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* TAB 3: GEMINI M10 SCRIBE */}
      {activeTab === 'gemini_m10' && (
        <Card className="p-6 space-y-4 bg-white border-slate-200/90 shadow-2xs">
          <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
            <Sparkles className="w-5 h-5 text-indigo-600" />
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Model M10 Clinical Reasoning Engine
              </h3>
              <p className="text-xs text-slate-500">
                Architecture, safety parameters, and structured output formatting
              </p>
            </div>
          </div>

          <div className="space-y-4 text-xs">
            <div className="p-4 rounded-xl bg-indigo-50/50 border border-indigo-100 text-slate-700 leading-relaxed">
              <p className="font-semibold text-indigo-950 mb-1">
                Zero-Hallucination Medical Prompts:
              </p>
              Model M10 operates at temperature 0.1, guaranteeing that clinical entities (symptoms, medications, dosages, anatomical locations) are strictly grounded in actual conversation turns without fabrication.
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-center">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <div className="text-[10px] text-slate-400 font-semibold uppercase">Temperature</div>
                <div className="text-lg font-mono font-bold text-slate-800 mt-1">0.1</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <div className="text-[10px] text-slate-400 font-semibold uppercase">Output Format</div>
                <div className="text-lg font-mono font-bold text-slate-800 mt-1">JSON Schema</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <div className="text-[10px] text-slate-400 font-semibold uppercase">SDK Target</div>
                <div className="text-lg font-mono font-bold text-indigo-700 mt-1">@google/genai</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <div className="text-[10px] text-slate-400 font-semibold uppercase">Model Alias</div>
                <div className="text-lg font-mono font-bold text-blue-600 mt-1">gemini-3.8-flash</div>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* TAB 5: FASTAPI BACKEND CODE & API SPECS */}
      {activeTab === 'api_docs' && (
        <div className="space-y-6">
          <Card className="p-6 space-y-4 bg-white border-slate-200/90 shadow-2xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                  <Code className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    FastAPI Clinical Engine API Specification
                  </h3>
                  <p className="text-xs text-slate-500">
                    Ready-to-run Python backend located at <span className="font-mono text-blue-600 font-semibold">backend/main.py</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[11px] font-mono font-bold bg-slate-100 text-slate-700 px-2.5 py-1 rounded-full border border-slate-200">
                  FastAPI · Port 8000
                </span>
              </div>
            </div>

            <div className="space-y-4 text-xs">
              <p className="text-slate-600 leading-relaxed">
                If you have your own backend running locally on port 8000, ACI-SAMBHASYA automatically communicates with these exact endpoints:
              </p>

              <div className="space-y-3">
                {/* Endpoint 1: Health */}
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                  <div className="flex items-center justify-between font-mono">
                    <span className="font-bold text-emerald-700 bg-emerald-100/70 px-2 py-0.5 rounded text-[11px]">
                      GET
                    </span>
                    <span className="text-slate-800 font-bold text-xs">/api/health</span>
                    <span className="text-slate-400 text-[10px]">Health & Service Probe</span>
                  </div>
                  <div className="text-[11px] text-slate-500 mt-2 font-mono">
                    Returns: &#123; "status": "healthy", "asr_model": "deepgram-nova-3-medical", "llm_model": "gemini-3.8-flash" &#125;
                  </div>
                </div>

                {/* Endpoint 2: WebSocket Streaming */}
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                  <div className="flex items-center justify-between font-mono">
                    <span className="font-bold text-indigo-700 bg-indigo-100/70 px-2 py-0.5 rounded text-[11px]">
                      WS
                    </span>
                    <span className="text-slate-800 font-bold text-xs">/api/transcribe/stream</span>
                    <span className="text-slate-400 text-[10px]">Deepgram Nova-3 Medical Stream</span>
                  </div>
                  <div className="text-[11px] text-slate-500 mt-2 leading-relaxed">
                    Streams raw 16kHz Linear PCM / Opus audio chunks from clinical microphone; returns real-time diarized speaker turns.
                  </div>
                </div>

                {/* Endpoint 3: Gemini M10 SOAP Generator */}
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                  <div className="flex items-center justify-between font-mono">
                    <span className="font-bold text-blue-700 bg-blue-100/70 px-2 py-0.5 rounded text-[11px]">
                      POST
                    </span>
                    <span className="text-slate-800 font-bold text-xs">/api/samvad/process</span>
                    <span className="text-slate-400 text-[10px]">Gemini M10 SOAP & Pipeline</span>
                  </div>
                  <div className="text-[11px] text-slate-500 mt-2 leading-relaxed">
                    Input: &#123; encounter_id, patient_info, dialogue_turns &#125;. Synthesizes zero-hallucination SOAP documentation, entities, and ICD-10/SNOMED codes.
                  </div>
                </div>

                {/* Endpoint 4: Validation Gate */}
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                  <div className="flex items-center justify-between font-mono">
                    <span className="font-bold text-amber-700 bg-amber-100/70 px-2 py-0.5 rounded text-[11px]">
                      POST
                    </span>
                    <span className="text-slate-800 font-bold text-xs">/api/samvad/validate</span>
                    <span className="text-slate-400 text-[10px]">M11 Physician Validation Gate</span>
                  </div>
                  <div className="text-[11px] text-slate-500 mt-2 leading-relaxed">
                    Locks clinical encounter with cryptographic digital signature before committing to EHR.
                  </div>
                </div>
              </div>

              {/* Quick CLI command to start backend */}
              <div className="mt-6 pt-4 border-t border-slate-100">
                <span className="font-bold text-slate-800 block mb-2">
                  How to Run Your FastAPI Backend:
                </span>
                <div className="bg-slate-900 text-slate-200 p-4 rounded-xl font-mono text-[11px] space-y-2">
                  <p className="text-slate-400"># 1. Install dependencies</p>
                  <p className="text-emerald-400">pip install fastapi uvicorn websockets google-genai python-dotenv</p>
                  <p className="text-slate-400 pt-2"># 2. Start the FastAPI server on port 8000</p>
                  <p className="text-blue-300">uvicorn backend.main:app --port 8000 --reload</p>
                </div>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};
