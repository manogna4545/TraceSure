import React, { useState, useMemo } from 'react';
import {
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
  Info,
  Sparkles,
} from 'lucide-react';
import type { OrganizationType } from '../types/tracesure';
import { useTraceSure } from '../context/TraceSureContext';

const ORG_TYPES: OrganizationType[] = [
  'Food Manufacturer',
  'Food Processor',
  'Supplier',
  'Distributor',
  'Food Retailer',
  'Other',
];

export const SignUpScreen: React.FC = () => {
  const { signUp, enterDemoMode, setAuthView } = useTraceSure();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [phone, setPhone] = useState('');
  const [orgType, setOrgType] = useState<OrganizationType>('Food Manufacturer');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const passwordChecks = useMemo(() => {
    return {
      minLength: password.length >= 8,
      hasUpper: /[A-Z]/.test(password),
      hasLower: /[a-z]/.test(password),
      hasNumberOrSymbol: /[\d\W_]/.test(password),
    };
  }, [password]);

  const strengthScore = Object.values(passwordChecks).filter(Boolean).length;
  const isStrongPassword = strengthScore === 4;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (!fullName.trim() || fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    const cleanEmail = email.trim();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid work email address.');
      return;
    }
    if (!companyName.trim()) {
      setError('Please enter your company or organization name.');
      return;
    }
    const digitsOnly = phone.replace(/[^\d]/g, '');
    if (!phone.trim() || digitsOnly.length < 7) {
      setError('Please enter a valid contact phone number.');
      return;
    }
    if (!isStrongPassword) {
      setError(
        'Password must be at least 8 characters and include uppercase, lowercase, and a number or symbol.'
      );
      return;
    }
    if (password !== confirmPassword) {
      setError('Confirm password does not match your password.');
      return;
    }

    setSubmitting(true);
    const result = await signUp({
      fullName: fullName.trim(),
      email: cleanEmail,
      companyName: companyName.trim(),
      phone: phone.trim(),
      orgType,
      password,
    });
    setSubmitting(false);

    if (!result.ok) {
      setError(result.error ?? 'Could not create account.');
      return;
    }

    setSuccessMsg('Account created successfully. Opening your TraceSure Dashboard...');
  };

  return (
    <div className="min-h-screen bg-light-surface text-light-on-surface flex flex-col lg:flex-row">
      {/* Left Brand Panel */}
      <aside className="lg:w-[40%] xl:w-[38%] bg-navy text-on-navy p-8 sm:p-10 lg:p-12 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-light-tertiary">
        <div className="flex flex-col gap-7">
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

          <div className="flex flex-col gap-3 max-w-md">
            <h1 className="font-headline text-headline-lg text-on-navy">
              Create your organization workspace.
            </h1>
            <p className="font-body text-body-md text-light-surface-dim">
              Register your facility or supply chain role to access real-time lot genealogy, quality
              control logs, warehouse tracking, and recall workflows.
            </p>
          </div>

          <div className="p-4 rounded-DEFAULT bg-light-tertiary/60 border border-light-tertiary flex flex-col gap-3 max-w-md">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-light-secondary shrink-0" aria-hidden="true" />
              <span className="font-label text-label-lg text-on-navy">
                Preloaded Operations Ready
              </span>
            </div>
            <p className="font-body text-body-sm text-light-on-primary-container">
              Need an immediate walkthrough? Launch Demo Mode directly with realistic sample records
              for FreshHarvest Foods Pvt. Ltd.
            </p>
            <button
              type="button"
              onClick={enterDemoMode}
              className="w-fit inline-flex items-center gap-2 px-3.5 py-2 rounded-DEFAULT bg-light-secondary text-light-on-secondary font-label text-label-md hover:opacity-95"
            >
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Explore Demo Instead</span>
            </button>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-light-tertiary flex items-start gap-2.5 max-w-md">
          <Info className="w-4 h-4 text-light-secondary mt-0.5 shrink-0" aria-hidden="true" />
          <p className="font-body text-body-sm text-light-on-primary-container">
            <strong className="text-on-navy font-semibold">Local Prototype Mode:</strong> Account
            registration persists locally in your browser so you can sign back in on this device
            without an external auth server.
          </p>
        </div>
      </aside>

      {/* Right Sign Up Form Card */}
      <main className="flex-1 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-xl bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 sm:p-8 flex flex-col gap-5 shadow-sm">
          <div className="flex flex-col gap-1">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Create TraceSure Account
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Enter your organization details to begin tracking batches and quality compliance.
            </p>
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

          {successMsg && (
            <div
              role="status"
              className="p-3 rounded-DEFAULT bg-success-container text-on-success-container border border-success/30 flex items-start gap-2"
            >
              <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
              <span className="font-body text-body-sm">{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="signup-name"
                className="font-label text-label-md text-light-on-surface"
              >
                Full Name *
              </label>
              <input
                id="signup-name"
                type="text"
                autoComplete="name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Priya Deshmukh"
                className="w-full px-3 py-2 rounded-DEFAULT bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-secondary focus:outline-none focus:ring-1 focus:ring-light-secondary"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="signup-email"
                className="font-label text-label-md text-light-on-surface"
              >
                Work Email *
              </label>
              <input
                id="signup-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                className="w-full px-3 py-2 rounded-DEFAULT bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-secondary focus:outline-none focus:ring-1 focus:ring-light-secondary"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="signup-company"
                className="font-label text-label-md text-light-on-surface"
              >
                Company / Organization Name *
              </label>
              <input
                id="signup-company"
                type="text"
                autoComplete="organization"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="e.g. FreshHarvest Foods Pvt. Ltd."
                className="w-full px-3 py-2 rounded-DEFAULT bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-secondary focus:outline-none focus:ring-1 focus:ring-light-secondary"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="signup-phone"
                className="font-label text-label-md text-light-on-surface"
              >
                Phone Number *
              </label>
              <input
                id="signup-phone"
                type="tel"
                autoComplete="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98490 00000"
                className="w-full px-3 py-2 rounded-DEFAULT bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-secondary focus:outline-none focus:ring-1 focus:ring-light-secondary"
              />
            </div>

            <div className="sm:col-span-2 flex flex-col gap-1.5">
              <label
                htmlFor="signup-org-type"
                className="font-label text-label-md text-light-on-surface"
              >
                Organization Type *
              </label>
              <select
                id="signup-org-type"
                value={orgType}
                onChange={(e) => setOrgType(e.target.value as OrganizationType)}
                className="w-full px-3 py-2 rounded-DEFAULT bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md text-light-on-surface focus:border-light-secondary focus:outline-none focus:ring-1 focus:ring-light-secondary"
              >
                {ORG_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="signup-password"
                className="font-label text-label-md text-light-on-surface"
              >
                Password *
              </label>
              <div className="relative">
                <input
                  id="signup-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create strong password"
                  className="w-full pl-3 pr-10 py-2 rounded-DEFAULT bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-secondary focus:outline-none focus:ring-1 focus:ring-light-secondary"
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

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="signup-confirm-password"
                className="font-label text-label-md text-light-on-surface"
              >
                Confirm Password *
              </label>
              <div className="relative">
                <input
                  id="signup-confirm-password"
                  type={showConfirm ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat password"
                  className="w-full pl-3 pr-10 py-2 rounded-DEFAULT bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-secondary focus:outline-none focus:ring-1 focus:ring-light-secondary"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((prev) => !prev)}
                  aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-light-outline hover:text-light-on-surface"
                >
                  {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Password Strength Bar & Criteria */}
            <div className="sm:col-span-2 p-3 rounded-DEFAULT bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Password Strength
                </span>
                <span
                  className={`font-label text-label-sm ${
                    strengthScore === 4
                      ? 'text-success'
                      : strengthScore >= 2
                      ? 'text-warning'
                      : 'text-light-on-surface-variant'
                  }`}
                >
                  {password.length === 0
                    ? 'Not entered'
                    : strengthScore === 4
                    ? 'Strong'
                    : strengthScore >= 2
                    ? 'Moderate'
                    : 'Weak'}
                </span>
              </div>
              <div className="grid grid-cols-4 gap-1.5 h-1.5">
                {[1, 2, 3, 4].map((step) => (
                  <div
                    key={step}
                    className={`rounded-full transition-colors ${
                      strengthScore >= step
                        ? strengthScore === 4
                          ? 'bg-success'
                          : strengthScore >= 2
                          ? 'bg-warning'
                          : 'bg-light-error'
                        : 'bg-light-outline-variant'
                    }`}
                  />
                ))}
              </div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1 font-body text-body-sm text-light-on-surface-variant">
                <span className={passwordChecks.minLength ? 'text-success' : ''}>
                  • 8+ characters
                </span>
                <span className={passwordChecks.hasUpper ? 'text-success' : ''}>
                  • Uppercase letter (A–Z)
                </span>
                <span className={passwordChecks.hasLower ? 'text-success' : ''}>
                  • Lowercase letter (a–z)
                </span>
                <span className={passwordChecks.hasNumberOrSymbol ? 'text-success' : ''}>
                  • Number or symbol
                </span>
              </div>
            </div>

            <div className="sm:col-span-2 pt-1">
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 px-4 rounded-DEFAULT bg-light-primary text-light-on-primary hover:bg-light-primary-container disabled:opacity-60 font-label text-label-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary"
              >
                {submitting ? 'Creating Account...' : 'Create Account'}
              </button>
            </div>
          </form>

          <div className="pt-3 border-t border-light-outline-variant flex items-center justify-center gap-1.5 font-body text-body-sm text-light-on-surface-variant">
            <span>Already have an account?</span>
            <button
              type="button"
              onClick={() => setAuthView('signin')}
              className="font-label text-label-md text-light-primary hover:underline"
            >
              Sign In
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};
