import React, { useState } from 'react';
import { useRouter } from '../../context/RouterContext';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/ui/Button';
import { BrandMark } from '../../components/ui/BrandMark';
import {
  ShieldCheck,
  Lock,
  AlertCircle,
  KeyRound,
  Sparkles,
} from 'lucide-react';

export const LoginView: React.FC = () => {
  const { navigate } = useRouter();
  const { login, loginWithGoogle, loginWithMicrosoft, loginWithApple } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleEmailSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim()) {
      setError('Please enter your institutional email address.');
      return;
    }
    if (!password) {
      setError('Please enter your passphrase.');
      return;
    }

    setIsLoading('email');
    try {
      login(email, password);
      setIsLoading(null);
      navigate('/app/dashboard');
    } catch (err: any) {
      setIsLoading(null);
      setError(err.message || 'Invalid email or password.');
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setIsLoading('google');
    try {
      await loginWithGoogle();
      setIsLoading(null);
      navigate('/app/dashboard');
    } catch (err: any) {
      setIsLoading(null);
      if (err.code === 'auth/popup-closed-by-user') {
        setError('Sign in popup was closed before completing authorization.');
      } else {
        setError(err.message || 'Google clinical authentication failed. Please try again.');
      }
    }
  };

  const handleMicrosoftSignIn = async () => {
    setError(null);
    setIsLoading('microsoft');
    try {
      await loginWithMicrosoft();
      setIsLoading(null);
      navigate('/app/dashboard');
    } catch (err: any) {
      setIsLoading(null);
      setError('Microsoft healthcare account authentication failed.');
    }
  };

  const handleAppleSignIn = async () => {
    setError(null);
    setIsLoading('apple');
    try {
      await loginWithApple();
      setIsLoading(null);
      navigate('/app/dashboard');
    } catch (err: any) {
      setIsLoading(null);
      setError('Apple ID clinical authentication failed.');
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-slate-50 selection:bg-blue-100 selection:text-blue-900 font-sans">
      {/* Top Clinical Header Bar */}
      <header className="w-full bg-white border-b border-slate-200 py-3.5 px-6 flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="flex items-center gap-3 cursor-pointer text-left focus:outline-none group"
        >
          <BrandMark className="w-9 h-9" />
          <div>
            <span className="text-sm font-bold text-slate-900 tracking-tight block leading-tight">
              ACI-SAMBHASYA HEALTH
            </span>
            <span className="text-[10px] text-blue-600 tracking-wider font-semibold block leading-none">
              ACI-SAMBHASYA CLINICAL WORKSPACE
            </span>
          </div>
        </button>

        <div className="flex items-center gap-3 text-xs">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('/')}
            className="rounded-xl border-slate-200 text-slate-700"
          >
            Public Portal
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => navigate('/signup')}
            className="rounded-xl bg-slate-900 text-white font-bold"
          >
            Create Profile
          </Button>
        </div>
      </header>

      {/* Main Authentication Card */}
      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md bg-white border border-slate-200/90 rounded-3xl shadow-sm overflow-hidden">
          {/* Card Top Header */}
          <div className="bg-slate-50/70 border-b border-slate-100 px-6 py-5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-blue-800 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200/60">
                <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
                <span>Clinician Single Sign-On</span>
              </span>
              <span className="text-[11px] text-slate-400 font-mono">
                SECURE LOGIN
              </span>
            </div>
            <h1 className="text-xl font-extrabold text-slate-900 tracking-tight mt-3">
              Sign In to Clinician Workspace
            </h1>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              Enter your professional credentials or sign in with your healthcare provider SSO.
            </p>
          </div>

          <div className="p-6 space-y-4">
            {error && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-xs text-rose-800 animate-in fade-in"
              >
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <div className="flex-1 font-medium">{error}</div>
              </div>
            )}

            {/* Email & Passphrase Form */}
            <form onSubmit={handleEmailSignIn} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Institutional Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@hospital.org"
                  required
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Passphrase
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your security passphrase"
                  required
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading === 'email'}
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm cursor-pointer disabled:opacity-60"
              >
                {isLoading === 'email' ? 'Signing In...' : 'Sign In to Workspace'}
              </button>
            </form>

            {/* Divider */}
            <div className="relative my-3 text-center">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200" />
              </div>
              <span className="relative bg-white px-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Or Continue With SSO
              </span>
            </div>

            {/* Provider 1: Google Clinical Sign-In */}
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={Boolean(isLoading)}
              className="w-full flex items-center justify-center gap-3 px-4 py-2.5 bg-white border border-slate-300 hover:border-blue-400 hover:bg-slate-50/80 rounded-xl text-xs font-bold text-slate-800 shadow-2xs transition-all cursor-pointer disabled:opacity-60"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>{isLoading === 'google' ? 'Authenticating with Google...' : 'Continue with Google'}</span>
            </button>

            {/* Provider 2: Microsoft Healthcare OAuth */}
            <button
              type="button"
              onClick={handleMicrosoftSignIn}
              disabled={Boolean(isLoading)}
              className="w-full flex items-center justify-center gap-3 px-4 py-2.5 bg-white border border-slate-300 hover:border-blue-400 hover:bg-slate-50/80 rounded-xl text-xs font-bold text-slate-800 shadow-2xs transition-all cursor-pointer disabled:opacity-60"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 23 23">
                <path fill="#f35325" d="M1 1h10v10H1z" />
                <path fill="#81bc06" d="M12 1h10v10H12z" />
                <path fill="#05a6f0" d="M1 12h10v10H1z" />
                <path fill="#ffba08" d="M12 12h10v10H12z" />
              </svg>
              <span>{isLoading === 'microsoft' ? 'Connecting to Microsoft...' : 'Continue with Microsoft'}</span>
            </button>

            {/* Provider 3: Apple iOS Sign-In */}
            <button
              type="button"
              onClick={handleAppleSignIn}
              disabled={Boolean(isLoading)}
              className="w-full flex items-center justify-center gap-3 px-4 py-2.5 bg-black hover:bg-slate-900 rounded-xl text-xs font-bold text-white shadow-2xs transition-all cursor-pointer disabled:opacity-60"
            >
              <svg className="w-4 h-4 shrink-0 fill-current" viewBox="0 0 170 170">
                <path d="M150.37 130.25c-2.45 5.66-5.35 10.87-8.71 15.66-4.58 6.53-8.33 11.05-11.22 13.56-4.48 4.12-9.28 6.23-14.42 6.35-3.69 0-8.14-1.05-13.32-3.18-5.19-2.12-9.97-3.17-14.34-3.17-4.58 0-9.49 1.05-14.75 3.17-5.26 2.13-9.5 3.24-12.74 3.35-4.35.13-9.16-1.9-14.42-6.08-3.69-3.07-7.69-7.85-12-14.34-6.3-9.54-11.13-20.2-14.49-31.98-3.36-11.78-5.04-23.01-5.04-33.69 0-14.7 3.51-26.79 10.53-36.27 7.02-9.49 16.03-14.3 27.04-14.45 4.97 0 10.37 1.25 16.2 3.75 5.84 2.5 9.77 3.86 11.78 4.09 1.58-.23 5.76-1.63 12.54-4.21 6.78-2.58 12.37-3.75 16.78-3.52 13.06.67 23.47 5.37 31.23 14.1-11.44 6.94-17.04 16.38-16.8 28.32.24 9.54 3.89 17.65 10.96 24.33 7.06 6.68 15.65 10.45 25.75 11.31-2.46 7.55-5.59 15.22-9.4 23.01zM119.22 31.9c0-7.06 2.53-13.84 7.6-20.35 5.07-6.51 11.4-10.87 18.99-13.07.24 1.27.36 2.45.36 3.55 0 7.06-2.61 14.02-7.83 20.89-5.22 6.87-11.74 11.23-19.57 13.07-.36-1.39-.55-2.75-.55-4.09z" />
              </svg>
              <span>{isLoading === 'apple' ? 'Connecting to Apple...' : 'Continue with Apple (iOS)'}</span>
            </button>

            {/* Link to Signup */}
            <div className="pt-3 border-t border-slate-100 text-center">
              <span className="text-xs text-slate-500">Don't have a profile yet? </span>
              <button
                type="button"
                onClick={() => navigate('/signup')}
                className="text-xs font-bold text-blue-600 hover:text-blue-700 cursor-pointer underline"
              >
                Create Clinician Profile
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full py-4 px-6 border-t border-slate-200 bg-white text-center text-xs text-slate-400">
        © 2026 ACI-SAMBHASYA Clinical Systems HIPAA & SOC 2 Type II Aligned.
      </footer>
    </div>
  );
};
