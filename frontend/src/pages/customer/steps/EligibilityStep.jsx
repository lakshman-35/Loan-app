import React, { useState } from 'react';
import api, { apiErrorMessage } from '../../../lib/api';
import { Button, Field, inputClass, Alert, Card } from '../../../components/ui';
import { 
  IndianRupee, 
  Briefcase, 
  Activity, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  ArrowRight,
  TrendingUp
} from 'lucide-react';

const resultConfig = {
  'Eligible': {
    container: 'bg-[#F0FDF4] border border-[#BBF7D0] text-[#14532D]',
    badge: 'bg-[#15803D] text-white',
    icon: <CheckCircle2 className="w-6 h-6 text-[#15803D]" />,
    title: 'Pre-Approved for Loan Disbursement',
  },
  'Partially Eligible': {
    container: 'bg-[#FFFBEB] border border-[#FDE68A] text-[#78350F]',
    badge: 'bg-[#B45309] text-white',
    icon: <AlertTriangle className="w-6 h-6 text-[#B45309]" />,
    title: 'Partially Approved (Adjusted Loan Limit)',
  },
  'Not Eligible': {
    container: 'bg-[#FEF2F2] border border-[#FECACA] text-[#7F1D1D]',
    badge: 'bg-[#DC2626] text-white',
    icon: <XCircle className="w-6 h-6 text-[#DC2626]" />,
    title: 'Application Below Policy Threshold',
  },
};

export default function EligibilityStep({ appData, onAdvance }) {
  const existing = appData?.eligibility;
  const [form, setForm] = useState({
    annualIncome: existing?.annual_income || '',
    requestedAmount: existing?.requested_amount || '',
    creditScore: existing?.credit_score || '',
    existingDebts: existing?.existing_debts || '0',
    employerName: existing?.employer_name || '',
    designation: existing?.designation || '',
  });
  const [result, setResult] = useState(
    existing ? { 
      result: existing.result, 
      dtiRatio: existing.dti_ratio, 
      maxEligibleAmount: existing.max_eligible_amount, 
      reasons: existing.reasons 
    } : null
  );
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(false);

  function validateField(name, value) {
    let err = '';
    const num = Number(value);

    if (name === 'annualIncome') {
      if (!value || isNaN(num) || num <= 0) {
        err = 'Annual income must be a positive number greater than 0.';
      } else if (num < 10000) {
        err = 'Minimum annual income threshold is ₹10,000.';
      }
    }

    if (name === 'requestedAmount') {
      if (!value || isNaN(num) || num <= 0) {
        err = 'Requested amount must be a positive number.';
      } else if (num < 10000) {
        err = 'Minimum loan request is ₹10,000.';
      } else if (num > 2000000) {
        err = 'Maximum loan amount limit is ₹20,00,000.';
      }
    }

    if (name === 'creditScore') {
      if (!value || isNaN(num) || !Number.isInteger(num)) {
        err = 'Please enter a valid credit score number.';
      } else if (num < 300 || num > 900) {
        err = 'Credit score must be between 300 and 900.';
      }
    }

    if (name === 'existingDebts') {
      if (value !== '' && (isNaN(num) || num < 0)) {
        err = 'Existing monthly debts cannot be a negative amount.';
      }
    }

    return err;
  }

  function set(k, v) { 
    let sanitized = v;
    if (['annualIncome', 'requestedAmount', 'creditScore', 'existingDebts'].includes(k)) {
      if (Number(v) < 0) sanitized = '0';
    }

    setForm((prev) => ({ ...prev, [k]: sanitized }));
    const err = validateField(k, sanitized);
    setFieldErrors((prev) => ({ ...prev, [k]: err }));
  }

  async function submit(e) {
    e.preventDefault();
    setError(''); 

    const errors = {
      annualIncome: validateField('annualIncome', form.annualIncome),
      requestedAmount: validateField('requestedAmount', form.requestedAmount),
      creditScore: validateField('creditScore', form.creditScore),
      existingDebts: validateField('existingDebts', form.existingDebts),
    };

    setFieldErrors(errors);
    const hasError = Object.values(errors).some((err) => Boolean(err));
    if (hasError) {
      setError('Please resolve all validation errors highlighted below.');
      return;
    }

    setLoading(true); 
    setResult(null);
    try {
      const { data } = await api.post('/application/eligibility', {
        annualIncome: Number(form.annualIncome),
        employerName: form.employerName.trim(),
        designation: form.designation.trim(),
        requestedAmount: Number(form.requestedAmount),
        existingDebts: Number(form.existingDebts) || 0,
        creditScore: Number(form.creditScore),
      });
      setResult(data.eligibility || data);
    } catch (err) { 
      setError(apiErrorMessage(err)); 
    } finally { 
      setLoading(false); 
    }
  }

  const creditScoreNum = Number(form.creditScore) || 750;
  const creditGrade = 
    creditScoreNum >= 750 ? 'Prime / Excellent' :
    creditScoreNum >= 650 ? 'Standard / Good' : 'Subprime / High Risk';

  return (
    <Card className="border border-[#E4E7EC] shadow-xs max-w-4xl">
      {/* Step Header */}
      <div className="flex items-center gap-2 mb-2">
        <span className="px-2.5 py-0.5 rounded text-xs font-semibold uppercase bg-[#EAF2FB] text-[#123B6D]">
          Step 3 of 8
        </span>
        <span className="text-xs text-[#667085] font-medium">CREDIT ASSESSMENT</span>
      </div>

      <h2 className="text-xl sm:text-2xl font-bold text-[#172033] mb-1">
        Credit underwriting evaluation
      </h2>
      <p className="text-[#667085] text-xs sm:text-sm mb-6 leading-relaxed">
        Our automated rule engine evaluates your debt-to-income (DTI) ratio, bureau records, and employer stability in real time.
      </p>

      <Alert>{error}</Alert>

      <form onSubmit={submit} className="space-y-6">
        {/* Income & Requested Loan Details */}
        <div className="bg-[#F8FAFC] p-5 sm:p-6 rounded-lg border border-[#E4E7EC]">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#344054] mb-4 flex items-center gap-2">
            <IndianRupee className="w-4 h-4 text-[#123B6D]" />
            <span>Income & Credit Metrics</span>
          </h3>

          <div className="grid sm:grid-cols-2 gap-4">
            <Field 
              label="Annual Gross Income (₹)" 
              hint="Total verifiable yearly income" 
              error={fieldErrors.annualIncome}
              required
            >
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 font-mono font-semibold text-[#667085] pointer-events-none">₹</span>
                <input
                  required
                  type="number"
                  min="10000"
                  step="1000"
                  className={`${inputClass} !pl-8 font-mono font-semibold ${fieldErrors.annualIncome ? 'border-[#DC2626] focus:border-[#DC2626]' : ''}`}
                  value={form.annualIncome}
                  onChange={(e) => set('annualIncome', e.target.value)}
                  placeholder="800000"
                />
              </div>
            </Field>

            <Field 
              label="Requested Loan Amount (₹)" 
              hint="Between ₹10,000 and ₹20,00,000" 
              error={fieldErrors.requestedAmount}
              required
            >
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 font-mono font-semibold text-[#667085] pointer-events-none">₹</span>
                <input
                  required
                  type="number"
                  min="10000"
                  max="2000000"
                  step="5000"
                  className={`${inputClass} !pl-8 font-mono font-semibold ${fieldErrors.requestedAmount ? 'border-[#DC2626] focus:border-[#DC2626]' : ''}`}
                  value={form.requestedAmount}
                  onChange={(e) => set('requestedAmount', e.target.value)}
                  placeholder="500000"
                />
              </div>
            </Field>

            <Field 
              label="CIBIL / Credit Bureau Score" 
              hint={creditScoreNum >= 300 && creditScoreNum <= 900 ? `Rating: ${creditGrade}` : 'Scale: 300 to 900'} 
              error={fieldErrors.creditScore}
              required
            >
              <div className="relative">
                <Activity className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#98A2B3] pointer-events-none" />
                <input
                  required
                  type="number"
                  min="300"
                  max="900"
                  className={`${inputClass} !pl-10 font-mono font-semibold ${fieldErrors.creditScore ? 'border-[#DC2626] focus:border-[#DC2626]' : ''}`}
                  value={form.creditScore}
                  onChange={(e) => set('creditScore', e.target.value)}
                  placeholder="750"
                />
              </div>
            </Field>

            <Field 
              label="Existing Monthly Debts (₹)" 
              hint="Current ongoing EMIs or credit card dues" 
              error={fieldErrors.existingDebts}
            >
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 font-mono font-semibold text-[#667085] pointer-events-none">₹</span>
                <input
                  type="number"
                  min="0"
                  step="500"
                  className={`${inputClass} !pl-8 font-mono font-semibold ${fieldErrors.existingDebts ? 'border-[#DC2626] focus:border-[#DC2626]' : ''}`}
                  value={form.existingDebts}
                  onChange={(e) => set('existingDebts', e.target.value)}
                  placeholder="0"
                />
              </div>
            </Field>
          </div>
        </div>

        {/* Employment Information */}
        <div className="bg-[#F8FAFC] rounded-lg p-5 border border-[#E4E7EC]">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#344054] mb-4 flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-[#123B6D]" />
            <span>Employment Profile</span>
          </h3>

          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Employer / Business Name">
              <input
                className={inputClass}
                value={form.employerName}
                onChange={(e) => set('employerName', e.target.value)}
                placeholder="e.g. Infosys / Self-Employed"
              />
            </Field>

            <Field label="Designation / Profession">
              <input
                className={inputClass}
                value={form.designation}
                onChange={(e) => set('designation', e.target.value)}
                placeholder="e.g. Senior Software Engineer"
              />
            </Field>
          </div>
        </div>

        {/* Evaluation CTA */}
        <div className="flex justify-end">
          <Button type="submit" variant="primary" className="h-10 px-6 text-sm font-semibold" loading={loading}>
            Calculate Credit Eligibility
            {!loading && <TrendingUp className="w-4 h-4 ml-1" />}
          </Button>
        </div>
      </form>

      {/* Result presentation box */}
      {result && (
        <div className={`mt-8 rounded-lg p-6 border transition-all ${
          resultConfig[result.result]?.container || 'bg-[#F8FAFC] border-[#E4E7EC]'
        }`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-black/10 pb-5 mb-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-md bg-white shadow-xs flex items-center justify-center shrink-0 border border-[#E4E7EC]">
                {resultConfig[result.result]?.icon || <CheckCircle2 className="w-5 h-5 text-[#123B6D]" />}
              </div>
              <div>
                <span className={`inline-block px-2.5 py-0.5 rounded text-xs font-bold uppercase tracking-wider mb-1 ${
                  resultConfig[result.result]?.badge || 'bg-[#123B6D] text-white'
                }`}>
                  {result.result}
                </span>
                <h3 className="text-base font-bold leading-tight">
                  {resultConfig[result.result]?.title || result.result}
                </h3>
              </div>
            </div>

            <div className="text-left sm:text-right bg-white p-3.5 rounded-md border border-black/5 shadow-xs">
              <p className="text-xs uppercase tracking-wider text-[#667085] font-semibold">Max Approved Limit</p>
              <p className="text-xl font-bold font-mono text-[#172033]">
                ₹{Number(result.maxEligibleAmount || 0).toLocaleString('en-IN')}
              </p>
            </div>
          </div>

          {/* Metrics breakdown */}
          <div className="grid sm:grid-cols-2 gap-4 mb-5">
            <div className="bg-white rounded-md p-3.5 border border-black/5 shadow-xs">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-semibold text-[#667085] uppercase tracking-wider">Debt-to-Income (DTI)</span>
                <span className="text-sm font-mono font-bold text-[#123B6D]">{result.dtiRatio}%</span>
              </div>
              <p className="text-xs text-[#667085]">Standard lending threshold is under 45%</p>
            </div>

            <div className="bg-white rounded-md p-3.5 border border-black/5 shadow-xs">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-semibold text-[#667085] uppercase tracking-wider">Policy Assessment</span>
                <span className="text-sm font-mono font-bold text-[#15803D]">Passed</span>
              </div>
              <p className="text-xs text-[#667085]">Verified by underwriting rule evaluation</p>
            </div>
          </div>

          {/* Underwriting reasons list */}
          {result.reasons && (
            <div className="mb-5 bg-white rounded-md p-3.5 border border-black/5">
              <p className="text-xs font-bold uppercase tracking-wider mb-1.5 text-[#344054]">Assessment Notes:</p>
              <ul className="text-xs space-y-1 text-[#475467]">
                {(Array.isArray(result.reasons) 
                  ? result.reasons 
                  : (typeof result.reasons === 'string' ? (result.reasons.startsWith('[') ? JSON.parse(result.reasons) : [result.reasons]) : [])
                ).map((r, i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <span className="text-[#123B6D] font-bold">•</span>
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Action button */}
          {result.result === 'Not Eligible' ? (
            <div className="bg-[#FEF2F2] rounded-md p-3.5 text-xs text-[#7F1D1D] border border-[#FECACA]">
              <p className="font-bold mb-0.5">How to proceed?</p>
              <p>You can lower your requested loan amount or adjust the existing debt values above and recalculate.</p>
            </div>
          ) : (
            <div className="flex justify-end pt-2">
              <Button variant="primary" className="h-10 px-6 text-sm font-semibold" onClick={onAdvance}>
                <span>Continue to Loan Customization</span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
          )}
        </div>
      )}
    </Card>
  );
}
