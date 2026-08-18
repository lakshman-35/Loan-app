import React, { useState } from 'react';
import api, { apiErrorMessage } from '../../../lib/api';
import { Button, Alert, Card } from '../../../components/ui';
import { 
  ShieldCheck, 
  CheckCircle2, 
  ArrowRight, 
  Scale, 
  Lock
} from 'lucide-react';

export default function DeclarationStep({ onAdvance, emi }) {
  const [checked, setChecked] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit() {
    setError(''); 
    setLoading(true);
    try {
      await api.post('/application/declaration', { accepted: checked });
      await onAdvance();
    } catch (err) { 
      setError(apiErrorMessage(err)); 
    } finally { 
      setLoading(false); 
    }
  }

  return (
    <Card className="border border-[#E4E7EC] shadow-xs max-w-3xl">
      {/* Step Header */}
      <div className="flex items-center gap-2 mb-2">
        <span className="px-2.5 py-0.5 rounded text-xs font-semibold uppercase bg-[#EAF2FB] text-[#123B6D]">
          Step 6 of 8
        </span>
        <span className="text-xs text-[#667085] font-medium">LEGAL UNDERTAKING & CONSENT</span>
      </div>

      <h2 className="text-xl sm:text-2xl font-bold text-[#172033] mb-1">
        Loan declaration & consent
      </h2>
      <p className="text-[#667085] text-xs sm:text-sm mb-6 leading-relaxed">
        Please review the statutory terms and credit authorization before completing biometric face verification.
      </p>

      <Alert>{error}</Alert>

      {/* Loan Snapshot Banner */}
      {emi && (
        <div className="bg-[#0B2748] text-white rounded-lg p-5 mb-5 border border-[#1E3A8A]/40 flex flex-wrap items-center justify-between gap-4 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded bg-[#123B6D] text-white flex items-center justify-center font-bold">
              <Scale className="w-5 h-5 text-[#70D7CB]" />
            </div>
            <div>
              <p className="text-[11px] uppercase text-slate-300 font-semibold">Sanctioned Terms</p>
              <p className="text-xs text-slate-200">
                Principal Amount: <span className="text-white font-bold text-base font-mono">₹{Number(emi.loan_amount).toLocaleString('en-IN')}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-6 text-xs text-slate-300">
            <div>
              <span className="text-slate-400 block text-[10px] uppercase">Tenure</span>
              <span className="font-bold text-white text-sm">{emi.tenure_months} Months</span>
            </div>
            <div className="border-l border-white/15 pl-5">
              <span className="text-slate-400 block text-[10px] uppercase">Monthly EMI</span>
              <span className="font-bold text-[#70D7CB] text-sm font-mono">₹{Number(emi.emi).toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>
      )}

      {/* Legal terms box */}
      <div className="bg-[#F8FAFC] rounded-lg p-5 border border-[#E4E7EC] text-xs text-[#344054] leading-relaxed mb-5 space-y-3 max-h-[260px] overflow-y-auto">
        <div className="flex items-start gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />
          <p>
            <strong className="text-[#172033]">Accuracy of Information:</strong> I hereby declare that all information and identity documents provided in this application are authentic, complete, and correct to the best of my knowledge.
          </p>
        </div>

        <div className="flex items-start gap-2">
          <ShieldCheck className="w-4 h-4 text-[#123B6D] shrink-0 mt-0.5" />
          <p>
            <strong className="text-[#172033]">Credit Bureau Authorization:</strong> I authorize EZFINANZ and its RBI-regulated lending partners to pull and evaluate my credit records with licensed Credit Information Companies (CIBIL, Experian, Equifax, CRIF).
          </p>
        </div>

        <div className="flex items-start gap-2">
          <Lock className="w-4 h-4 text-[#123B6D] shrink-0 mt-0.5" />
          <p>
            <strong className="text-[#172033]">Revocation and Terms:</strong> I acknowledge that any misrepresentation of material facts may result in the immediate cancellation of this application or loan recall under applicable regulatory guidelines.
          </p>
        </div>
      </div>

      {/* Consent checkbox */}
      <label className="flex items-start gap-3 mb-6 p-4 rounded-lg border border-[#D0D5DD] bg-white cursor-pointer hover:border-[#123B6D] transition-colors select-none">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => setChecked(e.target.checked)}
          className="mt-0.5 w-4 h-4 rounded text-[#123B6D] focus:ring-[#123B6D]/20 cursor-pointer accent-[#123B6D]"
        />
        <div className="text-xs text-[#344054] leading-relaxed">
          I have read and agree to the statutory declaration, lending terms, and electronic authorization above.
        </div>
      </label>

      {/* Submit Button */}
      <div className="flex justify-end">
        <Button
          variant="primary"
          disabled={!checked || loading}
          onClick={submit}
          className="h-10 px-6 text-sm font-semibold"
          loading={loading}
        >
          Confirm Declaration & Proceed
          {!loading && <ArrowRight className="w-4 h-4 ml-1" />}
        </Button>
      </div>
    </Card>
  );
}
