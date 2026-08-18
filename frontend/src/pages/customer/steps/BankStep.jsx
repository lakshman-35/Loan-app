import React, { useState } from 'react';
import api, { apiErrorMessage } from '../../../lib/api';
import { Button, Field, inputClass, Alert, Card } from '../../../components/ui';
import { 
  Building2, 
  CreditCard, 
  User, 
  ShieldCheck, 
  ArrowRight, 
  Landmark
} from 'lucide-react';

export default function BankStep({ onAdvance }) {
  const [form, setForm] = useState({ 
    accountHolderName: '', 
    accountNumber: '', 
    ifscCode: '', 
    bankName: '' 
  });
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(false);

  function validateField(name, value) {
    let err = '';
    const clean = value.trim();

    if (name === 'accountHolderName') {
      if (!clean) err = 'Account holder name is required.';
      else if (!/^[a-zA-Z\s.]{2,100}$/.test(clean)) {
        err = 'Account holder name must contain only letters and spaces.';
      }
    }

    if (name === 'accountNumber') {
      const digits = value.replace(/\D/g, '');
      if (!digits) err = 'Bank account number is required.';
      else if (digits.length < 9 || digits.length > 18) {
        err = 'Account number must be between 9 and 18 numeric digits.';
      }
    }

    if (name === 'ifscCode') {
      const upper = value.trim().toUpperCase();
      if (!upper) err = 'IFSC code is required.';
      else if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(upper)) {
        err = 'IFSC code must be 11 characters (e.g. HDFC0001234).';
      }
    }

    if (name === 'bankName') {
      if (!clean) err = 'Bank name is required.';
      else if (clean.length < 2) err = 'Please enter a valid bank name.';
    }

    return err;
  }

  function set(k, v) { 
    let formatted = v;
    if (k === 'accountNumber') {
      formatted = v.replace(/\D/g, '').slice(0, 18);
    }
    if (k === 'ifscCode') {
      formatted = v.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 11);
    }

    setForm((prev) => ({ ...prev, [k]: formatted }));
    const err = validateField(k, formatted);
    setFieldErrors((prev) => ({ ...prev, [k]: err }));
  }

  async function submit(e) {
    e.preventDefault();
    setError(''); 

    const errors = {
      accountHolderName: validateField('accountHolderName', form.accountHolderName),
      accountNumber: validateField('accountNumber', form.accountNumber),
      ifscCode: validateField('ifscCode', form.ifscCode),
      bankName: validateField('bankName', form.bankName),
    };

    setFieldErrors(errors);
    const hasError = Object.values(errors).some((err) => Boolean(err));
    if (hasError) {
      setError('Please resolve all validation errors highlighted below.');
      return;
    }

    setLoading(true);
    try {
      await api.post('/application/bank', {
        ...form,
        ifscCode: form.ifscCode.toUpperCase().trim(),
        accountNumber: form.accountNumber.trim(),
      });
      await onAdvance();
    } catch (err) { 
      setError(apiErrorMessage(err)); 
    } finally { 
      setLoading(false); 
    }
  }

  return (
    <Card className="border border-[#E4E7EC] shadow-xs max-w-4xl">
      {/* Step Header */}
      <div className="flex items-center gap-2 mb-2">
        <span className="px-2.5 py-0.5 rounded text-xs font-semibold uppercase bg-[#EAF2FB] text-[#123B6D]">
          Step 5 of 8
        </span>
        <span className="text-xs text-[#667085] font-medium">DISBURSEMENT ACCOUNT</span>
      </div>

      <h2 className="text-xl sm:text-2xl font-bold text-[#172033] mb-1">
        Link disbursement bank account
      </h2>
      <p className="text-[#667085] text-xs sm:text-sm mb-6 leading-relaxed">
        Provide your verified bank account for electronic loan disbursement and automated NACH e-mandate setup.
      </p>

      <Alert>{error}</Alert>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        
        {/* Form Controls */}
        <form onSubmit={submit} className="lg:col-span-7 space-y-4 bg-[#F8FAFC] p-5 sm:p-6 rounded-lg border border-[#E4E7EC]">
          <Field 
            label="Account Holder Name" 
            hint="Must match your registered legal KYC name" 
            error={fieldErrors.accountHolderName}
            required
          >
            <div className="relative">
              <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#98A2B3] pointer-events-none" />
              <input
                required
                className={`${inputClass} !pl-10 ${fieldErrors.accountHolderName ? 'border-[#DC2626] focus:border-[#DC2626]' : ''}`}
                value={form.accountHolderName}
                onChange={(e) => set('accountHolderName', e.target.value)}
                placeholder="Rahul Sharma"
              />
            </div>
          </Field>

          <Field 
            label="Bank Account Number" 
            hint="9 to 18 numeric digits" 
            error={fieldErrors.accountNumber}
            required
          >
            <div className="relative">
              <CreditCard className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#98A2B3] pointer-events-none" />
              <input
                required
                type="text"
                maxLength={18}
                className={`${inputClass} !pl-10 font-mono font-semibold ${fieldErrors.accountNumber ? 'border-[#DC2626] focus:border-[#DC2626]' : ''}`}
                value={form.accountNumber}
                onChange={(e) => set('accountNumber', e.target.value)}
                placeholder="123456789012"
              />
            </div>
          </Field>

          <div className="grid sm:grid-cols-2 gap-4">
            <Field 
              label="IFSC Code" 
              hint="11 characters (e.g. HDFC0001234)" 
              error={fieldErrors.ifscCode}
              required
            >
              <input
                required
                maxLength={11}
                className={`${inputClass} font-mono uppercase font-semibold ${fieldErrors.ifscCode ? 'border-[#DC2626] focus:border-[#DC2626]' : ''}`}
                value={form.ifscCode}
                onChange={(e) => set('ifscCode', e.target.value)}
                placeholder="HDFC0001234"
              />
            </Field>

            <Field 
              label="Bank Name" 
              error={fieldErrors.bankName}
              required
            >
              <div className="relative">
                <Building2 className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#98A2B3] pointer-events-none" />
                <input
                  required
                  className={`${inputClass} !pl-10 ${fieldErrors.bankName ? 'border-[#DC2626] focus:border-[#DC2626]' : ''}`}
                  value={form.bankName}
                  onChange={(e) => set('bankName', e.target.value)}
                  placeholder="HDFC Bank"
                />
              </div>
            </Field>
          </div>

          <div className="pt-2 flex justify-end">
            <Button type="submit" variant="primary" className="h-10 px-6 text-sm font-semibold" loading={loading}>
              Save Bank Details & Continue
              {!loading && <ArrowRight className="w-4 h-4 ml-1" />}
            </Button>
          </div>
        </form>

        {/* Clean Institutional Bank Card Visual */}
        <div className="lg:col-span-5 space-y-3">
          <div className="bg-[#0B2748] text-white rounded-lg p-5 sm:p-6 border border-[#1E3A8A]/40 shadow-sm relative overflow-hidden">
            {/* Card chip & bank name */}
            <div className="flex items-center justify-between mb-6 relative z-10">
              <div className="w-9 h-7 rounded bg-[#D4AF37] border border-[#F5E79D]/40 flex items-center justify-center">
                <div className="w-6 h-5 border border-amber-900/30 rounded-xs grid grid-cols-2 gap-0.5 opacity-50" />
              </div>
              <div className="flex items-center gap-1.5 font-bold text-xs text-white tracking-wider">
                <Landmark className="w-4 h-4 text-[#70D7CB]" />
                <span>{form.bankName || 'BANK ACCOUNT'}</span>
              </div>
            </div>

            {/* Account number masked view */}
            <div className="mb-5 relative z-10">
              <p className="text-[10px] text-slate-300 uppercase tracking-wider mb-0.5">Account Number</p>
              <p className="font-mono text-lg tracking-widest text-white font-bold tabular">
                {form.accountNumber 
                  ? form.accountNumber.replace(/.(?=.{4})/g, '• ')
                  : '•••• •••• •••• 1234'}
              </p>
            </div>

            {/* Bottom info */}
            <div className="flex items-end justify-between pt-3 border-t border-white/10 text-xs relative z-10">
              <div>
                <p className="text-[10px] text-slate-300 uppercase tracking-wider">Beneficiary</p>
                <p className="font-semibold text-white uppercase truncate max-w-[140px]">
                  {form.accountHolderName || 'YOUR FULL NAME'}
                </p>
              </div>

              <div className="text-right">
                <p className="text-[10px] text-slate-300 uppercase tracking-wider">IFSC</p>
                <p className="font-mono font-bold text-[#70D7CB]">
                  {form.ifscCode || 'IFSC0000000'}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-[#667085] justify-center bg-[#F8FAFC] py-2 px-3 rounded-md border border-[#E4E7EC]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#15803D]" />
            <span>Penny-drop micro-deposit bank verification protocol active</span>
          </div>
        </div>

      </div>
    </Card>
  );
}
