import React, { useState } from 'react';
import {
  Eye,
  EyeOff,
  GitBranch,
  ShieldCheck,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  Info,
} from 'lucide-react';
import { useTraceSure } from '../context/TraceSureContext';

export const SignInScreen: React.FC = () => {
  const { signIn, enterDemoMode, setAuthView } = useTraceSure();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid work email address.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setSubmitting(true);
    const result = await signIn(trimmedEmail, password, rememberMe);
    setSubmitting(false);

    if (!result.ok) {
      setError(result.error ?? 'Unable to sign in. Please verify your credentials.');
    }
  };

  const handleFillDemo = () => {
    setEmail('demo@tracesure.com');
    setPassword('Demo@123');
    setError(null);
  };

  return (
    <div className="min-h-screen bg-light-surface text-light-on-surface flex flex-col lg:flex-row">
      {/* Left Brand & Enterprise Overview Panel */}
      <aside className="lg:w-[46%] xl:w-[44%] bg-navy text-on-navy p-8 sm:p-10 lg:p-12 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-light-tertiary">
        <div className="flex flex-col gap-8">
          {/* TraceSure Brand Logo */}
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-DEFAULT bg-light-secondary text-light-on-secondary shrink-0">
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                <path d="m9 12 2 2 4-4" />
              </svg>
            </span>
            <div className="flex flex-col">
              <span className="font-headline text-title-lg text-on-navy leading-none">
                TraceSure
              </span>
              <span className="font-label text-label-sm text-light-on-primary-container mt-1">
                Food Traceability &amp; Recall Compliance
              </span>
            </div>
          </div>

          {/* Value Proposition */}
          <div className="flex flex-col gap-3 max-w-md">
            <span className="inline-flex w-fit items-center gap-1.5 px-2.5 py-1 rounded-sm bg-light-tertiary text-light-on-primary-container font-label text-label-sm uppercase tracking-wider">
              ISO 22005 · FSSAI Traceability Ready
            </span>
            <h1 className="font-headline text-headline-lg text-on-navy">
              End-to-end farm-to-fork batch visibility.
            </h1>
            <p className="font-body text-body-md text-light-surface-dim">
              Monitor supplier lots, production blending, laboratory QA checks, cold-chain inventory,
              and rapid recall containment across multi-hub food operations.
            </p>
          </div>

          {/* Enterprise Capability Cards */}
          <div className="grid grid-cols-1 gap-3 max-w-md">
            <div className="p-3.5 rounded-DEFAULT bg-light-tertiary/60 border border-light-tertiary flex items-start gap-3">
              <GitBranch className="w-4 h-4 text-light-secondary mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-label text-label-lg text-on-navy">
                  Forward &amp; Backward Genealogy
                </p>
                <p className="font-body text-body-sm text-light-on-primary-container">
                  Trace raw material lots to finished batches and downstream shipments in seconds.
                </p>
              </div>
            </div>
            <div className="p-3.5 rounded-DEFAULT bg-light-tertiary/60 border border-light-tertiary flex items-start gap-3">
              <ShieldCheck
                className="w-4 h-4 text-light-secondary mt-0.5 shrink-0"
                aria-hidden="true"
              />
              <div>
                <p className="font-label text-label-lg text-on-navy">
                  Instant Sample Workspace Available
                </p>
                <p className="font-body text-body-sm text-light-on-primary-container">
                  Preloaded with FreshHarvest Foods Pvt. Ltd. data across Hyderabad, Vijayawada,
                  Bengaluru, and Chennai.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Prototype Security Notice */}
        <div className="mt-8 pt-6 border-t border-light-tertiary flex items-start gap-2.5 max-w-md">
          <Info className="w-4 h-4 text-light-secondary mt-0.5 shrink-0" aria-hidden="true" />
          <p className="font-body text-body-sm text-light-on-primary-container">
            <strong className="text-on-navy font-semibold">Local Prototype Authentication:</strong>{' '}
            Sign-in sessions and registered accounts are stored locally in your browser for project
            demonstration and do not represent production server security.
          </p>
        </div>
      </aside>

      {/* Right Authentication Card */}
      <main className="flex-1 flex items-center justify-center p-6 sm:p-10 lg:p-12">
        <div className="w-full max-w-md bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 sm:p-8 flex flex-col gap-6 shadow-sm">
          <div className="flex flex-col gap-1">
            <h2 className="font-headline text-headline-md text-light-on-surface">Welcome Back</h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Sign in to access your food safety &amp; traceability workspace.
            </p>
          </div>

          {/* Instant Demo Banner */}
          <div className="p-4 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-label text-label-lg text-light-on-surface">
                  Live Project Demonstration
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Explore all 8 screens preloaded with FreshHarvest Foods Pvt. Ltd. data.
                </p>
              </div>
              <Sparkles className="w-4 h-4 text-light-primary shrink-0 mt-0.5" aria-hidden="true" />
            </div>

            <button
              type="button"
              id="explore-demo-btn"
              onClick={enterDemoMode}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-DEFAULT bg-light-secondary text-light-on-secondary hover:opacity-95 font-label text-label-lg transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            >
              <span>Explore Demo</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>

            <div className="pt-2 border-t border-light-outline-variant flex items-center justify-between gap-2 text-xs">
              <div className="font-mono text-light-on-surface-variant leading-tight">
                <div>Demo Email: demo@tracesure.com</div>
                <div>Demo Pass: Demo@123</div>
              </div>
              <button
                type="button"
                onClick={handleFillDemo}
                className="px-2.5 py-1 rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low font-label text-label-sm text-light-primary whitespace-nowrap"
              >
                Use Demo Credentials
              </button>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="p-3 rounded-DEFAULT bg-light-error-container text-light-on-error-container border border-light-error/30 flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
              <span className="font-body text-body-sm">{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="signin-email"
                className="font-label text-label-md text-light-on-surface"
              >
                Email Address
              </label>
              <input
                id="signin-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                className="w-full px-3 py-2.5 rounded-DEFAULT bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-secondary focus:outline-none focus:ring-1 focus:ring-light-secondary"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="signin-password"
                  className="font-label text-label-md text-light-on-surface"
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setForgotOpen((prev) => !prev)}
                  className="font-label text-label-sm text-light-primary hover:underline"
                >
                  Forgot Password?
                </button>
              </div>
              <div className="relative">
                <input
                  id="signin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-3 pr-10 py-2.5 rounded-DEFAULT bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-secondary focus:outline-none focus:ring-1 focus:ring-light-secondary"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-light-outline hover:text-light-on-surface"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {forgotOpen && (
              <div className="p-3 rounded-DEFAULT bg-success-container/60 border border-success/25 text-on-success-container flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
                <p className="font-body text-body-sm">
                  This local prototype does not send password reset emails. Use{' '}
                  <strong className="font-mono">demo@tracesure.com / Demo@123</strong> or create a
                  new account below.
                </p>
              </div>
            )}

            <div className="flex items-center justify-between pt-0.5">
              <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                <input
                  id="signin-remember"
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded-sm border-light-outline-variant text-light-primary focus:ring-light-secondary accent-light-primary"
                />
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  Remember Me
                </span>
              </label>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 px-4 rounded-DEFAULT bg-light-primary text-light-on-primary hover:bg-light-primary-container disabled:opacity-60 font-label text-label-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary"
            >
              {submitting ? 'Signing In...' : 'Sign In'}
            </button>
          </form>

          <div className="pt-4 border-t border-light-outline-variant flex items-center justify-center gap-1.5 font-body text-body-sm text-light-on-surface-variant">
            <span>New to TraceSure?</span>
            <button
              type="button"
              onClick={() => setAuthView('signup')}
              className="font-label text-label-md text-light-primary hover:underline"
            >
              Create an Account
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};
