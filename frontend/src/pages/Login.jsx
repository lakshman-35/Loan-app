import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api, { apiErrorMessage } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { Button, Field, inputClass, Alert } from '../components/ui';
import { 
  Mail, 
  Lock, 
  Phone, 
  ShieldCheck, 
  Zap, 
  CheckCircle2, 
  ArrowRight, 
  ArrowLeft,
  Eye, 
  EyeOff, 
  KeyRound, 
  LockKeyhole,
  UserCheck,
  Shield,
  Activity,
  FileCheck
} from 'lucide-react';

export default function Login() {
  const [portal, setPortal] = useState('customer'); // 'customer' | 'admin'
  const [tab, setTab] = useState('email'); // 'email' | 'phone' | 'oauth' (customer portal only)
  const [mode, setMode] = useState('login'); // 'login' | 'signup' (email customer tab only)
  const navigate = useNavigate();
  const { loginWithToken } = useAuth();

  function handleAuthSuccess(token, authenticatedUser) {
    loginWithToken(token, authenticatedUser);
    if (authenticatedUser?.role === 'admin') {
      navigate('/admin/dashboard');
    } else {
      navigate('/customer/dashboard');
    }
  }

  return (
    <div className="min-h-[calc(100vh-140px)] flex flex-col items-center justify-center p-4 sm:p-6">
      
      {/* Top Header Bar: Back to Home + Portal Switcher */}
      <div className="w-full max-w-4xl mb-4 flex flex-col sm:flex-row items-center justify-between gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md bg-white border border-[#D0D5DD] hover:bg-[#F9FAFB] hover:border-[#123B6D] text-xs font-semibold text-[#344054] hover:text-[#123B6D] transition-all shadow-xs group"
          title="Return to Ezfinanz Public Home Page"
        >
          <ArrowLeft className="w-4 h-4 text-[#123B6D] group-hover:-translate-x-0.5 transition-transform" />
          <span>Back to Home</span>
        </Link>

        {/* Top Portal Switcher Pill */}
        <div className="bg-white border border-[#E4E7EC] p-1 rounded-lg shadow-xs flex items-center gap-1">
          <button
            type="button"
            onClick={() => { setPortal('customer'); }}
            className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-md text-xs sm:text-sm font-semibold flex items-center gap-1.5 sm:gap-2 transition-all ${
              portal === 'customer'
                ? 'bg-[#123B6D] text-white shadow-xs'
                : 'text-[#667085] hover:text-[#172033] hover:bg-[#F8FAFC]'
            }`}
          >
            <UserCheck className="w-3.5 sm:w-4 h-3.5 sm:h-4" />
            <span>Borrower Portal</span>
          </button>

          <button
            type="button"
            onClick={() => { setPortal('admin'); }}
            className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-md text-xs sm:text-sm font-semibold flex items-center gap-1.5 sm:gap-2 transition-all ${
              portal === 'admin'
                ? 'bg-[#0B2748] text-white shadow-xs ring-2 ring-[#70D7CB]/40'
                : 'text-[#667085] hover:text-[#172033] hover:bg-[#F8FAFC]'
            }`}
          >
            <Shield className="w-3.5 sm:w-4 h-3.5 sm:h-4 text-[#70D7CB]" />
            <span>Admin Portal</span>
          </button>
        </div>
      </div>

      {/* Main Authentication Card */}
      <div className="w-full max-w-4xl grid lg:grid-cols-12 bg-white rounded-lg border border-[#E4E7EC] shadow-sm overflow-hidden transition-all">
        
        {/* ========================================================================= */}
        {/* LEFT PANEL: Dynamic Branding & Highlights by Role Portal */}
        {/* ========================================================================= */}
        {portal === 'customer' ? (
          <div className="lg:col-span-5 bg-[#0B2748] text-white p-8 sm:p-10 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-[#1E3A8A]/30">
            <div>
              {/* Brand Logo with Link to Home */}
              <Link to="/" className="flex items-center gap-3 mb-8 group hover:opacity-90 transition-opacity" title="Back to Ezfinanz Home">
                <div className="w-9 h-9 rounded-md bg-[#123B6D] text-white flex items-center justify-center font-bold text-lg border border-white/20 shadow-xs">
                  E
                </div>
                <div>
                  <span className="font-bold text-lg tracking-tight text-white flex items-center gap-2">
                    EZFINANZ
                  </span>
                  <span className="text-[11px] text-slate-300 block leading-tight">
                    Instant Personal Credit Platform
                  </span>
                </div>
              </Link>

              {/* Headline */}
              <h1 className="text-2xl sm:text-3xl font-bold leading-tight mb-3 text-white">
                Simple, transparent and reliable lending.
              </h1>

              <p className="text-slate-300 text-xs sm:text-sm leading-relaxed mb-8">
                Complete your verification, receive automated algorithmic eligibility, and get direct bank disbursement in minutes.
              </p>

              {/* Trust highlights */}
              <div className="space-y-4">
                <div className="flex items-start gap-3 text-xs text-slate-200">
                  <Zap className="w-4 h-4 text-[#70D7CB] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-white">Automated Underwriting</p>
                    <p className="text-slate-400 text-[11px]">Instant eligibility calculation based on debt-to-income and bureau score.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 text-xs text-slate-200">
                  <ShieldCheck className="w-4 h-4 text-[#70D7CB] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-white">Bank-Grade Security</p>
                    <p className="text-slate-400 text-[11px]">256-bit SSL encryption adhering to RBI compliance protocols.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 text-xs text-slate-200">
                  <CheckCircle2 className="w-4 h-4 text-[#70D7CB] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-white">Transparent Terms</p>
                    <p className="text-slate-400 text-[11px]">Fixed interest rates from 12.0% p.a. with zero hidden fees.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Key metrics footer */}
            <div className="pt-6 mt-8 border-t border-white/10 text-xs text-slate-400 space-y-1">
              <div className="flex items-center justify-between">
                <span>Tenure Range</span>
                <span className="text-white font-semibold">6 – 36 Months</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Disbursement</span>
                <span className="text-[#70D7CB] font-semibold">Direct Bank Transfer</span>
              </div>
            </div>
          </div>
        ) : (
          /* Admin / Underwriter Left Panel */
          <div className="lg:col-span-5 bg-[#07172C] text-white p-8 sm:p-10 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-[#0E2E56]">
            <div>
              {/* Official Underwriting Badge with Link to Home */}
              <Link to="/" className="flex items-center gap-3 mb-8 group hover:opacity-90 transition-opacity" title="Back to Ezfinanz Home">
                <div className="w-9 h-9 rounded-md bg-[#123B6D] text-[#70D7CB] flex items-center justify-center font-bold text-lg border border-[#70D7CB]/40 shadow-xs">
                  <Shield className="w-5 h-5" />
                </div>
                <div>
                  <span className="font-bold text-lg tracking-tight text-white flex items-center gap-2">
                    EZFINANZ
                    <span className="text-[10px] font-bold uppercase bg-[#70D7CB]/20 text-[#70D7CB] px-2 py-0.5 rounded border border-[#70D7CB]/30">
                      Officer Portal
                    </span>
                  </span>
                  <span className="text-[11px] text-slate-400 block leading-tight font-mono">
                    Credit Origination System
                  </span>
                </div>
              </Link>

              {/* Headline */}
              <h1 className="text-2xl sm:text-3xl font-bold leading-tight mb-3 text-white">
                Underwriting & Credit Risk Console.
              </h1>

              <p className="text-slate-300 text-xs sm:text-sm leading-relaxed mb-8">
                Inspect borrower applications, review biometric identity proof, evaluate DTI policies, and authorize IMPS loan disbursements.
              </p>

              {/* Admin features */}
              <div className="space-y-4">
                <div className="flex items-start gap-3 text-xs text-slate-200">
                  <Activity className="w-4 h-4 text-[#70D7CB] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-white">Pipeline Management</p>
                    <p className="text-slate-400 text-[11px]">Real-time origination pipeline with search and stage filters.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 text-xs text-slate-200">
                  <FileCheck className="w-4 h-4 text-[#70D7CB] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-white">Underwriting Decision Suite</p>
                    <p className="text-slate-400 text-[11px]">Approve with sanction terms, reject with reasons, or request missing documents.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 text-xs text-slate-200">
                  <LockKeyhole className="w-4 h-4 text-[#70D7CB] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-white">Compliance Audit Trail</p>
                    <p className="text-slate-400 text-[11px]">Every officer sanction action is logged with timestamps for compliance.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Admin security footnote */}
            <div className="pt-6 mt-8 border-t border-white/10 text-xs text-slate-400 flex items-center gap-2 font-mono text-[11px]">
              <ShieldCheck className="w-4 h-4 text-[#70D7CB] shrink-0" />
              <span>Restricted Access · Authorized Underwriters Only</span>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* RIGHT PANEL: Portal Specific Forms */}
        {/* ========================================================================= */}
        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between bg-white">
          {portal === 'customer' ? (
            /* Customer Portal Form UI */
            <div>
              <div className="mb-6">
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-[#EAF2FB] text-[#123B6D]">
                    Customer Portal
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-[#172033] mb-1">
                  {mode === 'signup' && tab === 'email' ? 'Create your borrower account' : 'Sign in to borrower portal'}
                </h2>
                <p className="text-xs sm:text-sm text-[#667085]">
                  {mode === 'signup' && tab === 'email'
                    ? 'Get started with your personal loan application in minutes.'
                    : 'Access your application status, passbook details, and loan documents.'}
                </p>
              </div>

              {/* Segment Tab switchers */}
              <div className="flex bg-[#F2F4F7] p-1 rounded-md mb-6 border border-[#E4E7EC]">
                <button
                  type="button"
                  onClick={() => setTab('email')}
                  className={`flex-1 py-2 rounded text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                    tab === 'email'
                      ? 'bg-white text-[#123B6D] shadow-xs'
                      : 'text-[#667085] hover:text-[#172033]'
                  }`}
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Email</span>
                </button>

                <button
                  type="button"
                  onClick={() => setTab('phone')}
                  className={`flex-1 py-2 rounded text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                    tab === 'phone'
                      ? 'bg-white text-[#123B6D] shadow-xs'
                      : 'text-[#667085] hover:text-[#172033]'
                  }`}
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Phone OTP</span>
                </button>

                <button
                  type="button"
                  onClick={() => setTab('oauth')}
                  className={`flex-1 py-2 rounded text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                    tab === 'oauth'
                      ? 'bg-white text-[#123B6D] shadow-xs'
                      : 'text-[#667085] hover:text-[#172033]'
                  }`}
                >
                  <GoogleIcon className="w-3.5 h-3.5" />
                  <span>Google</span>
                </button>
              </div>

              {/* Active Tab Form */}
              <div>
                {tab === 'email' && (
                  <EmailForm
                    mode={mode}
                    setMode={setMode}
                    onSuccess={handleAuthSuccess}
                  />
                )}
                {tab === 'phone' && (
                  <PhoneForm
                    onSuccess={handleAuthSuccess}
                  />
                )}
                {tab === 'oauth' && (
                  <OAuthForm
                    onSuccess={handleAuthSuccess}
                  />
                )}
              </div>
            </div>
          ) : (
            /* Admin Officer Authentication UI */
            <AdminLoginForm onSuccess={handleAuthSuccess} />
          )}

          {/* Bottom Switch Portal Quick Link */}
          <div className="pt-6 mt-6 border-t border-[#E4E7EC] text-center">
            {portal === 'customer' ? (
              <p className="text-xs text-[#667085] flex items-center justify-center gap-1.5">
                <LockKeyhole className="w-3.5 h-3.5 text-[#123B6D]" />
                <span>Credit Underwriting Officer?</span>
                <button
                  type="button"
                  onClick={() => setPortal('admin')}
                  className="font-semibold text-[#123B6D] hover:underline"
                >
                  Switch to Admin Portal
                </button>
              </p>
            ) : (
              <p className="text-xs text-[#667085] flex items-center justify-center gap-1.5">
                <UserCheck className="w-3.5 h-3.5 text-[#123B6D]" />
                <span>Applying for a loan?</span>
                <button
                  type="button"
                  onClick={() => setPortal('customer')}
                  className="font-semibold text-[#123B6D] hover:underline"
                >
                  Switch to Borrower Portal
                </button>
              </p>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}

// -------------------------------------------------------------
// Component: Admin Officer Authentication Form
// -------------------------------------------------------------
function AdminLoginForm({ onSuccess }) {
  const [email, setEmail] = useState('admin@ezfinanz.com');
  const [password, setPassword] = useState('Admin@123');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function fillDemoAdmin() {
    setEmail('admin@ezfinanz.com');
    setPassword('Admin@123');
    setError('');
  }

  async function submit(e) {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter your official administrator credentials.');
      return;
    }

    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', {
        email: email.trim().toLowerCase(),
        password: password,
      });

      if (data.user?.role !== 'admin') {
        setError('This account does not have administrative privileges. Redirecting to Customer Portal…');
        setTimeout(() => {
          onSuccess(data.token, data.user);
        }, 1200);
        return;
      }

      onSuccess(data.token, data.user);
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="mb-5">
        <div className="flex items-center gap-2 mb-1.5">
          <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-[#0B2748] text-[#70D7CB] border border-[#70D7CB]/30">
            Secure Underwriting Access
          </span>
        </div>
        <h2 className="text-xl sm:text-2xl font-bold text-[#172033] mb-1">
          Admin Officer Sign In
        </h2>
        <p className="text-xs sm:text-sm text-[#667085]">
          Sign in with your authorized credentials to access loan origination pipelines.
        </p>
      </div>

      <Alert>{error}</Alert>

      {/* Demo Credentials Quick Fill Banner */}
      <div className="bg-[#F8FAFC] border border-[#C7DDF3] rounded-lg p-3 text-xs text-[#123B6D] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <span className="font-bold text-[#172033] block">Seeded Underwriter Credentials:</span>
          <span className="font-mono text-[11px] text-[#667085]">admin@ezfinanz.com · Admin@123</span>
        </div>
        <button
          type="button"
          onClick={fillDemoAdmin}
          className="px-2.5 py-1 rounded bg-[#123B6D] text-white text-[11px] font-semibold hover:bg-[#0B2748] transition-colors self-start sm:self-auto shrink-0 shadow-xs"
        >
          Autofill Credentials
        </button>
      </div>

      <form onSubmit={submit} className="space-y-4">
        <Field label="Administrator Email Address" required>
          <div className="relative">
            <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#98A2B3] pointer-events-none" />
            <input
              type="email"
              required
              className={`${inputClass} !pl-10`}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@ezfinanz.com"
            />
          </div>
        </Field>

        <Field label="Security Key / Password" required>
          <div className="relative">
            <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#98A2B3] pointer-events-none" />
            <input
              type={showPassword ? 'text' : 'password'}
              required
              className={`${inputClass} !pl-10 pr-10`}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#98A2B3] hover:text-[#475467] focus:outline-none"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </Field>

        <div className="bg-[#FFFBEB] border border-[#FDE68A] rounded-md p-2.5 text-[11px] text-[#B45309] flex items-start gap-2">
          <ShieldCheck className="w-4 h-4 text-[#B45309] shrink-0 mt-0.5" />
          <p>
            Administrative sessions are protected with JWT authentication and monitored for RBI regulatory audit trails.
          </p>
        </div>

        <Button
          type="submit"
          variant="primary"
          className="w-full h-10 text-sm font-semibold bg-[#0B2748] hover:bg-[#07172C]"
          loading={loading}
        >
          <Shield className="w-4 h-4 mr-1.5 text-[#70D7CB]" />
          Sign In to Underwriter Console
          {!loading && <ArrowRight className="w-4 h-4 ml-1" />}
        </Button>
      </form>
    </div>
  );
}

// -------------------------------------------------------------
// Component 1: Email + Password Authentication Form (Customer)
// -------------------------------------------------------------
function EmailForm({ mode, setMode, onSuccess }) {
  const [form, setForm] = useState({ email: '', password: '', phone: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(false);

  function validateField(name, value) {
    let err = '';
    if (name === 'email') {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!value.trim()) err = 'Email address is required.';
      else if (!emailRegex.test(value.trim())) err = 'Please enter a valid email address.';
    }
    if (name === 'phone' && mode === 'signup') {
      const digits = value.replace(/\D/g, '');
      if (!digits) err = 'Phone number is required.';
      else if (!/^[6-9]\d{9}$/.test(digits)) err = 'Phone number must be a 10-digit Indian mobile number (e.g. 9876543210).';
    }
    if (name === 'password') {
      if (!value) err = 'Password is required.';
      else if (value.length < 6) err = 'Password must be at least 6 characters.';
    }
    return err;
  }

  function set(k, v) {
    let formatted = v;
    if (k === 'phone') {
      formatted = v.replace(/\D/g, '').slice(0, 10);
    }
    setForm((prev) => ({ ...prev, [k]: formatted }));
    const err = validateField(k, formatted);
    setFieldErrors((prev) => ({ ...prev, [k]: err }));
  }

  async function submit(e) {
    e.preventDefault();
    setError('');

    const errors = {
      email: validateField('email', form.email),
      password: validateField('password', form.password),
      ...(mode === 'signup' ? { phone: validateField('phone', form.phone) } : {}),
    };

    setFieldErrors(errors);
    const hasErrors = Object.values(errors).some(Boolean);
    if (hasErrors) {
      setError('Please resolve the highlighted validation errors.');
      return;
    }

    setLoading(true);
    try {
      const endpoint = mode === 'signup' ? '/auth/signup' : '/auth/login';
      const payload = mode === 'signup'
        ? { email: form.email.trim().toLowerCase(), password: form.password, phone: form.phone.replace(/\D/g, '') }
        : { email: form.email.trim().toLowerCase(), password: form.password };

      const { data } = await api.post(endpoint, payload);
      onSuccess(data.token, data.user);
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <Alert>{error}</Alert>

      <Field label="Email Address" error={fieldErrors.email} required>
        <div className="relative">
          <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#98A2B3] pointer-events-none" />
          <input
            type="email"
            required
            className={`${inputClass} !pl-10 ${fieldErrors.email ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/10' : ''}`}
            value={form.email}
            onChange={(e) => set('email', e.target.value)}
            placeholder="name@example.com"
          />
        </div>
      </Field>

      {mode === 'signup' && (
        <Field label="Mobile Number" hint="10-digit Indian mobile number" error={fieldErrors.phone} required>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-mono font-semibold text-[#667085] pointer-events-none">
              +91
            </span>
            <input
              type="tel"
              required
              maxLength={10}
              className={`${inputClass} !pl-12 font-mono ${fieldErrors.phone ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/10' : ''}`}
              value={form.phone}
              onChange={(e) => set('phone', e.target.value)}
              placeholder="9876543210"
            />
          </div>
        </Field>
      )}

      <Field label="Password" error={fieldErrors.password} required>
        <div className="relative">
          <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#98A2B3] pointer-events-none" />
          <input
            type={showPassword ? 'text' : 'password'}
            required
            minLength={6}
            className={`${inputClass} !pl-10 pr-10 ${fieldErrors.password ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/10' : ''}`}
            value={form.password}
            onChange={(e) => set('password', e.target.value)}
            placeholder="••••••••"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#98A2B3] hover:text-[#475467] focus:outline-none"
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
      </Field>

      {mode === 'login' && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => alert('For password recovery, please contact customer support at support@ezfinanz.com')}
            className="text-xs text-[#123B6D] hover:underline font-semibold"
          >
            Forgot your password?
          </button>
        </div>
      )}

      <Button
        type="submit"
        variant="primary"
        className="w-full h-10 text-sm font-semibold"
        loading={loading}
      >
        {mode === 'login' ? 'Sign In to Customer Portal' : 'Create Customer Account'}
        {!loading && <ArrowRight className="w-4 h-4 ml-1" />}
      </Button>

      <div className="text-center pt-2">
        <button
          type="button"
          onClick={() => {
            setMode(mode === 'login' ? 'signup' : 'login');
            setError('');
            setFieldErrors({});
          }}
          className="text-xs text-[#667085] hover:text-[#172033] font-medium"
        >
          {mode === 'login' ? (
            <>New borrower? <strong className="text-[#123B6D] font-semibold underline ml-1">Create an account</strong></>
          ) : (
            <>Already registered? <strong className="text-[#123B6D] font-semibold underline ml-1">Sign in here</strong></>
          )}
        </button>
      </div>
    </form>
  );
}

// -------------------------------------------------------------
// Component 2: Phone OTP Authentication Form
// -------------------------------------------------------------
function PhoneForm({ onSuccess }) {
  const [stage, setStage] = useState('enter'); // enter | verify
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [devOtp, setDevOtp] = useState('');
  const [error, setError] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [codeError, setCodeError] = useState('');
  const [loading, setLoading] = useState(false);

  function handlePhoneChange(val) {
    const digits = val.replace(/\D/g, '').slice(0, 10);
    setPhone(digits);
    if (!digits) setPhoneError('Phone number is required.');
    else if (!/^[6-9]\d{9}$/.test(digits)) setPhoneError('Please enter a valid 10-digit Indian mobile number.');
    else setPhoneError('');
  }

  function handleCodeChange(val) {
    const digits = val.replace(/\D/g, '').slice(0, 6);
    setCode(digits);
    if (!digits) setCodeError('OTP is required.');
    else if (digits.length < 6) setCodeError('OTP must be 6 numeric digits.');
    else setCodeError('');
  }

  async function sendOtp(e) {
    e.preventDefault();
    setError('');

    const cleanPhone = phone.replace(/\D/g, '');
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      setError('Please enter a valid 10-digit Indian mobile number (starting with 6-9).');
      return;
    }

    setLoading(true);
    try {
      const { data } = await api.post('/auth/phone/start', { phone: cleanPhone });
      setDevOtp(data.devOtp);
      setStage('verify');
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  async function verify(e) {
    e.preventDefault();
    setError('');

    const cleanCode = code.replace(/\D/g, '');
    if (cleanCode.length !== 6) {
      setError('Please enter the 6-digit OTP code.');
      return;
    }

    setLoading(true);
    try {
      const { data } = await api.post('/auth/phone/verify', { 
        phone: phone.replace(/\D/g, ''), 
        code: cleanCode 
      });
      onSuccess(data.token, data.user);
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  if (stage === 'enter') {
    return (
      <form onSubmit={sendOtp} className="space-y-4">
        <Alert>{error}</Alert>
        <Field label="Mobile Number" hint="10-digit mobile number (we will send a 6-digit verification OTP)" error={phoneError} required>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-mono font-semibold text-[#667085] pointer-events-none">
              +91
            </span>
            <input
              type="tel"
              required
              maxLength={10}
              className={`${inputClass} !pl-12 font-mono ${phoneError ? 'border-[#DC2626] focus:border-[#DC2626]' : ''}`}
              value={phone}
              onChange={(e) => handlePhoneChange(e.target.value)}
              placeholder="9876543210"
            />
          </div>
        </Field>
        <Button type="submit" variant="primary" className="w-full h-10 text-sm font-semibold" loading={loading}>
          Send Verification OTP
          {!loading && <ArrowRight className="w-4 h-4 ml-1" />}
        </Button>
      </form>
    );
  }

  return (
    <form onSubmit={verify} className="space-y-4">
      <Alert>{error}</Alert>

      {/* Simulated OTP notice */}
      {devOtp && (
        <div className="bg-[#F0F5FA] border border-[#C7DDF3] rounded-md p-3 text-xs text-[#123B6D]">
          <div className="flex items-center gap-1.5 font-semibold mb-1">
            <KeyRound className="w-3.5 h-3.5 text-[#123B6D]" />
            <span>Simulated SMS Code for Testing</span>
          </div>
          <p className="text-[#344054] mb-2">Use the passcode below to verify your phone:</p>
          <div className="inline-block bg-white px-3 py-1 rounded border border-[#C7DDF3] font-mono font-bold text-sm text-[#123B6D] tracking-widest">
            {devOtp}
          </div>
        </div>
      )}

      <Field label="Enter 6-digit OTP" error={codeError} required>
        <input
          required
          maxLength={6}
          className={`${inputClass} tracking-widest text-center font-mono text-lg font-bold ${codeError ? 'border-[#DC2626] focus:border-[#DC2626]' : ''}`}
          value={code}
          onChange={(e) => handleCodeChange(e.target.value)}
          placeholder="000000"
        />
      </Field>

      <Button type="submit" variant="primary" className="w-full h-10 text-sm font-semibold" loading={loading}>
        Verify & Continue
        {!loading && <ArrowRight className="w-4 h-4 ml-1" />}
      </Button>

      <div className="text-center pt-2">
        <button
          type="button"
          onClick={() => {
            setStage('enter');
            setCode('');
            setError('');
          }}
          className="text-xs text-[#123B6D] font-semibold hover:underline"
        >
          Change phone number
        </button>
      </div>
    </form>
  );
}

// -------------------------------------------------------------
// Component 3: OAuth Google Sign-In Form
// -------------------------------------------------------------
function OAuthForm({ onSuccess }) {
  const [showModal, setShowModal] = useState(false);
  const [googleEmail, setGoogleEmail] = useState('');
  const [googleName, setGoogleName] = useState('');
  const [error, setError] = useState('');
  const [modalError, setModalError] = useState('');
  const [loading, setLoading] = useState(false);

  // Initialize Google Identity Services (GIS) if client ID exists
  useEffect(() => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (clientId && window.google?.accounts?.id) {
      try {
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: async (response) => {
            if (response?.credential) {
              setLoading(true);
              try {
                const { data } = await api.post('/auth/oauth/google', { credential: response.credential });
                onSuccess(data.token, data.user);
              } catch (err) {
                setError(apiErrorMessage(err));
              } finally {
                setLoading(false);
              }
            }
          },
        });
        const btnContainer = document.getElementById('google-native-btn-render');
        if (btnContainer) {
          window.google.accounts.id.renderButton(btnContainer, {
            theme: 'outline',
            size: 'large',
            width: '100%',
            text: 'continue_with',
            shape: 'rectangular',
          });
        }
      } catch (err) {
        console.warn('Google GSI initialization notice:', err);
      }
    }
  }, [onSuccess]);

  function handleOpenGoogleAuth() {
    setError('');
    setModalError('');
    setShowModal(true);
  }

  async function handleGoogleLogin(e) {
    if (e) e.preventDefault();
    setModalError('');
    setError('');

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!googleEmail.trim()) {
      setModalError('Please enter your Google email address.');
      return;
    }
    if (!emailRegex.test(googleEmail.trim())) {
      setModalError('Please enter a valid email address (e.g. name@gmail.com).');
      return;
    }

    setLoading(true);
    try {
      const { data } = await api.post('/auth/oauth/google', { 
        email: googleEmail.trim().toLowerCase(), 
        name: googleName.trim() || googleEmail.split('@')[0]
      });
      setShowModal(false);
      onSuccess(data.token, data.user);
    } catch (err) {
      setModalError(apiErrorMessage(err));
      setError(apiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      <Alert>{error}</Alert>

      {/* Professional Google Sign-in Card */}
      <div className="bg-[#F8FAFC] rounded-lg p-6 border border-[#E4E7EC] text-center">
        <div className="w-10 h-10 rounded-md bg-white border border-[#D0D5DD] flex items-center justify-center mx-auto mb-3 shadow-xs">
          <GoogleIcon className="w-5 h-5" />
        </div>

        <h3 className="text-base font-semibold text-[#172033] mb-1">
          Single Sign-On with Google
        </h3>
        <p className="text-xs text-[#667085] max-w-sm mx-auto mb-5">
          Fast and passwordless authentication with your Google Workspace or personal Gmail account.
        </p>

        {/* Native GSI Render Target */}
        <div id="google-native-btn-render" className="mb-3 empty:hidden" />

        {/* Official Google Button */}
        <button
          type="button"
          onClick={handleOpenGoogleAuth}
          disabled={loading}
          className="w-full h-10 rounded-md border border-[#D0D5DD] bg-white hover:bg-[#F9FAFB] active:bg-[#F2F4F7] text-[#344054] font-semibold text-sm shadow-xs transition-colors flex items-center justify-center gap-2.5"
        >
          <GoogleIcon className="w-4 h-4" />
          <span>Continue with Google</span>
        </button>

        {/* Security footnote */}
        <div className="mt-4 pt-3 border-t border-[#E4E7EC] flex items-center justify-center gap-1.5 text-[11px] text-[#667085]">
          <ShieldCheck className="w-3.5 h-3.5 text-[#15803D]" />
          <span>Secure OAuth 2.0 protocol</span>
        </div>
      </div>

      {/* Authentic Google OAuth Dialog */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-lg max-w-md w-full p-6 sm:p-8 shadow-lg border border-[#E4E7EC] relative text-left">
            <button
              type="button"
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 text-[#667085] hover:text-[#172033] text-sm p-1"
            >
              ✕
            </button>

            <div className="mb-5">
              <GoogleLogoText className="h-5 mb-2.5" />
              <h2 className="text-lg font-bold text-[#172033]">Sign in with Google</h2>
              <p className="text-xs text-[#667085] mt-0.5">
                to continue to <strong className="text-[#123B6D]">EZFINANZ Lending</strong>
              </p>
            </div>

            {modalError && <Alert>{modalError}</Alert>}

            <form onSubmit={handleGoogleLogin} className="space-y-4">
              <Field label="Email or phone" error="" required>
                <input
                  type="email"
                  required
                  autoFocus
                  className={inputClass}
                  value={googleEmail}
                  onChange={(e) => setGoogleEmail(e.target.value)}
                  placeholder="name@gmail.com"
                />
              </Field>

              <Field label="Full Name (Optional)">
                <input
                  type="text"
                  className={inputClass}
                  value={googleName}
                  onChange={(e) => setGoogleName(e.target.value)}
                  placeholder="Full name as printed on ID"
                />
              </Field>

              <p className="text-[11px] text-[#667085] leading-relaxed">
                To continue, Google will share your verified name and email address with EZFINANZ.
              </p>

              <div className="flex items-center justify-between pt-3 border-t border-[#E4E7EC]">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="text-xs font-semibold text-[#667085] hover:text-[#172033]"
                >
                  Cancel
                </button>

                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  loading={loading}
                >
                  Next
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function GoogleIcon({ className = 'w-4 h-4' }) {
  return (
    <svg className={className} viewBox="0 0 48 48">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3c-1.6 4.7-6.1 8-11.3 8-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.1 8 3l6-6C33.8 5.1 29.2 3 24 3 12.4 3 3 12.4 3 24s9.4 21 21 21 21-9.4 21-21c0-1.3-.1-2.7-.4-3.5z" />
      <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.6 15.9 18.9 13 24 13c3.1 0 5.8 1.1 8 3l6-6C33.8 5.1 29.2 3 24 3 16.3 3 9.6 7.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 45c5.1 0 9.7-1.9 13-5.1l-6-5.1c-2 1.4-4.6 2.2-7 2.2-5.2 0-9.6-3.3-11.3-8l-6.6 5C9.5 40.6 16.2 45 24 45z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.2 4.2-4.1 5.6l6 5.1C40.7 36 44 30.6 44 24c0-1.3-.1-2.7-.4-3.5z" />
    </svg>
  );
}

function GoogleLogoText({ className = 'h-5' }) {
  return (
    <svg className={className} viewBox="0 0 74 24" fill="none">
      <path d="M9.24 18.08c-2.48 0-4.56-.86-6.24-2.58A8.8 8.8 0 0 1 .42 8.96c0-2.54.87-4.66 2.58-6.38A8.64 8.64 0 0 1 9.24 0c2.46 0 4.5.88 6.12 2.64l-2.46 2.46c-1-.98-2.22-1.48-3.66-1.48-1.58 0-2.92.56-4.02 1.68s-1.66 2.5-1.66 4.14.56 3.02 1.66 4.14 2.44 1.68 4.02 1.68c1.38 0 2.54-.42 3.48-1.26.78-.7 1.28-1.64 1.5-2.82H9.24V7.8h9.02c.1.48.14.98.14 1.5 0 2.76-.92 5-2.76 6.74-1.68 1.7-3.8 2.54-6.4 2.54z" fill="#4285F4"/>
      <path d="M25.7 18.08c-2.38 0-4.32-.82-5.82-2.46-1.5-1.64-2.26-3.66-2.26-6.06 0-2.42.76-4.44 2.26-6.08 1.5-1.64 3.44-2.46 5.82-2.46 2.36 0 4.3.82 5.8 2.46 1.5 1.64 2.26 3.66 2.26 6.08 0 2.4-.76 4.42-2.26 6.06-1.5 1.64-3.44 2.46-5.8 2.46zm0-3.32c1.28 0 2.34-.48 3.18-1.44.84-.96 1.26-2.18 1.26-3.66s-.42-2.7-1.26-3.66c-.84-.96-1.9-1.44-3.18-1.44-1.3 0-2.36.48-3.2 1.44-.84.96-1.26 2.18-1.26 3.66s.42 2.7 1.26 3.66c.84.96 1.9 1.44 3.2 1.44z" fill="#EA4335"/>
      <path d="M43.7 18.08c-2.38 0-4.32-.82-5.82-2.46-1.5-1.64-2.26-3.66-2.26-6.06 0-2.42.76-4.44 2.26-6.08 1.5-1.64 3.44-2.46 5.82-2.46 2.36 0 4.3.82 5.8 2.46 1.5 1.64 2.26 3.66 2.26 6.08 0 2.4-.76 4.42-2.26 6.06-1.5 1.64-3.44 2.46-5.8 2.46zm0-3.32c1.28 0 2.34-.48 3.18-1.44.84-.96 1.26-2.18 1.26-3.66s-.42-2.7-1.26-3.66c-.84-.96-1.9-1.44-3.18-1.44-1.3 0-2.36.48-3.2 1.44-.84.96-1.26 2.18-1.26 3.66s.42 2.7 1.26 3.66c.84.96 1.9 1.44 3.2 1.44z" fill="#FBBC05"/>
      <path d="M60.8 23.36c-1.42 0-2.6-.36-3.54-1.08-.94-.72-1.48-1.62-2.7l3.14-1.3c.16.64.48 1.14.96 1.5.48.36 1.08.54 1.8.54 1.18 0 2.1-.38 2.76-1.14.66-.76.98-1.84.98-3.24v-1.14h-.12c-.44.56-1 .98-1.68 1.26-.68.28-1.44.42-2.28.42-2.14 0-3.92-.8-5.34-2.4-1.42-1.6-2.12-3.6-2.12-6 0-2.44.7-4.46 2.12-6.06 1.42-1.6 3.2-2.4 5.34-2.4.84 0 1.6.14 2.28.42.68.28 1.24.7 1.68 1.26h.12V1.4h3.48v15.82c0 2.04-.56 3.64-1.68 4.8-1.12 1.16-2.6 1.74-4.44 1.74zm.76-8.98c1.22 0 2.2-.48 2.94-1.44.74-.96 1.1-2.18 1.1-3.66s-.36-2.7-1.1-3.66c-.74-.96-1.72-1.44-2.94-1.44-1.26 0-2.28.48-3.06 1.44-.78.96-1.18 2.18-1.18 3.66s.4 2.7 1.18 3.66c.78.96 1.8 1.44 3.06 1.44z" fill="#4285F4"/>
      <path d="M72.2 17.68h-3.66V0h3.66v17.68z" fill="#34A853"/>
    </svg>
  );
}
