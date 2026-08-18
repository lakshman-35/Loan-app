import React, { useState } from 'react';
import api, { apiErrorMessage } from '../../../lib/api';
import { Button, inputClass, Alert, Card } from '../../../components/ui';
import { 
  Mail, 
  Phone, 
  CheckCircle2, 
  KeyRound, 
  Send, 
  ShieldCheck
} from 'lucide-react';

export default function VerifyStep({ user, onAdvance }) {
  return (
    <Card className="border border-[#E4E7EC] shadow-xs">
      {/* Step Header */}
      <div className="flex items-center gap-2 mb-2">
        <span className="px-2.5 py-0.5 rounded text-xs font-semibold uppercase bg-[#EAF2FB] text-[#123B6D]">
          Step 1 of 8
        </span>
        <span className="text-xs text-[#667085] font-medium">AUTHENTICATION & SECURITY</span>
      </div>
      
      <h2 className="text-xl sm:text-2xl font-bold text-[#172033] mb-1">
        Verify your contact identity
      </h2>
      <p className="text-[#667085] text-xs sm:text-sm mb-6 leading-relaxed">
        To protect your account and comply with regulatory KYC requirements, please verify both your registered email address and mobile phone.
      </p>

      {/* Dual verification cards */}
      <div className="grid sm:grid-cols-2 gap-5">
        <EmailBlock verified={user?.emailVerified} email={user?.email} onAdvance={onAdvance} />
        <PhoneBlock verified={user?.phoneVerified} phone={user?.phone} onAdvance={onAdvance} />
      </div>
    </Card>
  );
}

function EmailBlock({ verified, email, onAdvance }) {
  const [sent, setSent] = useState(false);
  const [devOtp, setDevOtp] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function send() {
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/email/send-otp');
      setDevOtp(data.devOtp);
      setSent(true);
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
      setError('Please enter the 6-digit verification code.');
      return;
    }

    setLoading(true);
    try {
      await api.post('/auth/email/verify-otp', { code: cleanCode });
      await onAdvance();
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  if (verified) {
    return (
      <div className="border border-[#A7F3D0] bg-[#ECFDF5] rounded-lg p-5 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2 text-[#065F46] font-bold text-sm mb-1.5">
            <CheckCircle2 className="w-4 h-4 text-[#15803D]" />
            <span>Email Address Verified</span>
          </div>
          <p className="text-xs font-mono text-[#065F46] break-all bg-white/80 px-2.5 py-1 rounded border border-[#A7F3D0] inline-block">
            {email}
          </p>
        </div>
        <div className="mt-4 pt-3 border-t border-[#A7F3D0]/60 flex items-center gap-1.5 text-xs text-[#065F46] font-medium">
          <ShieldCheck className="w-3.5 h-3.5 text-[#15803D]" />
          <span>Primary email channel active</span>
        </div>
      </div>
    );
  }

  return (
    <div className="border border-[#E4E7EC] bg-[#F8FAFC] rounded-lg p-5 flex flex-col justify-between">
      <div>
        <div className="flex items-center gap-2 text-[#172033] font-semibold text-sm mb-1">
          <div className="w-6 h-6 rounded bg-[#123B6D] text-white flex items-center justify-center">
            <Mail className="w-3.5 h-3.5" />
          </div>
          <span>Email Verification</span>
        </div>
        <p className="text-xs text-[#667085] font-mono mb-3 bg-white px-2.5 py-1 rounded border border-[#E4E7EC] inline-block mt-1">
          {email || 'No email on file'}
        </p>
        <Alert>{error}</Alert>

        {!sent ? (
          <Button
            variant="secondary"
            onClick={send}
            disabled={loading || !email}
            className="w-full text-xs font-semibold"
            loading={loading}
          >
            <Send className="w-3.5 h-3.5 mr-1 text-[#123B6D]" />
            Send Email Verification Code
          </Button>
        ) : (
          <form onSubmit={verify} className="space-y-3">
            <div className="bg-[#F0F5FA] border border-[#C7DDF3] rounded p-2.5 text-xs text-[#123B6D]">
              <div className="flex items-center gap-1.5 font-semibold">
                <KeyRound className="w-3.5 h-3.5 text-[#123B6D]" />
                <span>Simulated Email OTP:</span>
                <span className="font-mono font-bold text-sm ml-auto bg-white px-2 py-0.5 rounded border border-[#C7DDF3]">{devOtp}</span>
              </div>
            </div>

            <input
              required
              maxLength={6}
              className={`${inputClass} tracking-widest text-center font-mono text-base font-bold`}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="000000"
            />
            <Button type="submit" variant="primary" className="w-full text-xs font-semibold" loading={loading}>
              Verify Email OTP
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}

function PhoneBlock({ verified, phone: existingPhone, onAdvance }) {
  const [phone, setPhone] = useState(existingPhone || '');
  const [sent, setSent] = useState(false);
  const [devOtp, setDevOtp] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function handlePhoneChange(val) {
    const digits = val.replace(/\D/g, '').slice(0, 10);
    setPhone(digits);
  }

  function handleCodeChange(val) {
    const digits = val.replace(/\D/g, '').slice(0, 6);
    setCode(digits);
  }

  async function send() {
    setError('');
    const cleanPhone = phone.replace(/\D/g, '');
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      setError('Please enter a valid 10-digit Indian mobile number (e.g. 9876543210).');
      return;
    }

    setLoading(true);
    try {
      const { data } = await api.post('/auth/phone/send-otp', { phone: cleanPhone });
      setDevOtp(data.devOtp);
      setSent(true);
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
      await api.post('/auth/phone/verify-otp', { code: cleanCode });
      await onAdvance();
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  if (verified) {
    return (
      <div className="border border-[#A7F3D0] bg-[#ECFDF5] rounded-lg p-5 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2 text-[#065F46] font-bold text-sm mb-1.5">
            <CheckCircle2 className="w-4 h-4 text-[#15803D]" />
            <span>Mobile Phone Verified</span>
          </div>
          <p className="text-xs font-mono text-[#065F46] bg-white/80 px-2.5 py-1 rounded border border-[#A7F3D0] inline-block font-semibold">
            +91 {existingPhone}
          </p>
        </div>
        <div className="mt-4 pt-3 border-t border-[#A7F3D0]/60 flex items-center gap-1.5 text-xs text-[#065F46] font-medium">
          <ShieldCheck className="w-3.5 h-3.5 text-[#15803D]" />
          <span>SMS 2FA security confirmed</span>
        </div>
      </div>
    );
  }

  return (
    <div className="border border-[#E4E7EC] bg-[#F8FAFC] rounded-lg p-5 flex flex-col justify-between">
      <div>
        <div className="flex items-center gap-2 text-[#172033] font-semibold text-sm mb-1">
          <div className="w-6 h-6 rounded bg-[#123B6D] text-white flex items-center justify-center">
            <Phone className="w-3.5 h-3.5" />
          </div>
          <span>Mobile Phone Verification</span>
        </div>
        <p className="text-xs text-[#667085] mb-3">Required for SMS transaction and disbursement updates.</p>
        <Alert>{error}</Alert>

        {!sent ? (
          <div className="space-y-3">
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-mono font-semibold text-[#667085] pointer-events-none">
                +91
              </span>
              <input
                type="tel"
                maxLength={10}
                className={`${inputClass} !pl-12 font-mono text-sm`}
                value={phone}
                onChange={(e) => handlePhoneChange(e.target.value)}
                placeholder="9876543210"
              />
            </div>
            <Button
              variant="secondary"
              onClick={send}
              disabled={loading || !phone}
              className="w-full text-xs font-semibold"
              loading={loading}
            >
              <Send className="w-3.5 h-3.5 mr-1 text-[#123B6D]" />
              Send SMS OTP
            </Button>
          </div>
        ) : (
          <form onSubmit={verify} className="space-y-3">
            <div className="bg-[#F0F5FA] border border-[#C7DDF3] rounded p-2.5 text-xs text-[#123B6D]">
              <div className="flex items-center gap-1.5 font-semibold">
                <KeyRound className="w-3.5 h-3.5 text-[#123B6D]" />
                <span>Simulated SMS OTP:</span>
                <span className="font-mono font-bold text-sm ml-auto bg-white px-2 py-0.5 rounded border border-[#C7DDF3]">{devOtp}</span>
              </div>
            </div>

            <input
              required
              maxLength={6}
              className={`${inputClass} tracking-widest text-center font-mono text-base font-bold`}
              value={code}
              onChange={(e) => handleCodeChange(e.target.value)}
              placeholder="000000"
            />
            <Button type="submit" variant="primary" className="w-full text-xs font-semibold" loading={loading}>
              Verify Mobile OTP
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
