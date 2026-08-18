import React, { useEffect, useState } from 'react';
import api, { apiErrorMessage } from '../../../lib/api';
import { Button, Alert, Card } from '../../../components/ui';
import { 
  Receipt, 
  ArrowRight, 
  ShieldCheck,
  Calculator
} from 'lucide-react';

const TENURES = [6, 12, 18, 24, 36];

function inr(n) {
  return '₹' + Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 });
}

export default function EmiStep({ onAdvance, eligibility }) {
  const defaultAmount = eligibility?.max_eligible_amount || eligibility?.requested_amount || 300000;
  const [amount, setAmount] = useState(Number(defaultAmount));
  const [tenure, setTenure] = useState(24);
  const [terms, setTerms] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    const t = setTimeout(async () => {
      if (!amount || amount < 10000) return;
      setLoading(true);
      try {
        const { data } = await api.post('/application/emi/preview', { 
          loanAmount: amount, 
          tenureMonths: tenure 
        });
        setTerms(data);
        setError('');
      } catch (err) {
        setError(apiErrorMessage(err));
      } finally {
        setLoading(false);
      }
    }, 300);
    return () => clearTimeout(t);
  }, [amount, tenure]);

  async function confirm() {
    setConfirming(true);
    setError('');
    try {
      await api.post('/application/emi/select', { 
        loanAmount: amount, 
        tenureMonths: tenure 
      });
      await onAdvance();
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setConfirming(false);
    }
  }

  return (
    <Card className="border border-[#E4E7EC] shadow-xs">
      {/* Step Header */}
      <div className="flex items-center gap-2 mb-2">
        <span className="px-2.5 py-0.5 rounded text-xs font-semibold uppercase bg-[#EAF2FB] text-[#123B6D]">
          Step 4 of 8
        </span>
        <span className="text-xs text-[#667085] font-medium">LOAN STRUCTURING & EMI</span>
      </div>

      <h2 className="text-xl sm:text-2xl font-bold text-[#172033] mb-1">
        Customize your loan terms
      </h2>
      <p className="text-[#667085] text-xs sm:text-sm mb-6 leading-relaxed">
        Select your required principal amount and repayment tenure. Your monthly installments and disbursement fees are calculated instantly.
      </p>

      <Alert>{error}</Alert>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Configurator */}
        <div className="lg:col-span-7 space-y-5">
          
          {/* Amount Slider & Input Card */}
          <div className="bg-[#F8FAFC] rounded-lg p-5 border border-[#E4E7EC]">
            <div className="flex items-center justify-between mb-3">
              <label className="text-xs font-semibold uppercase tracking-wider text-[#344054]">
                Required Loan Amount
              </label>
              <span className="text-xs text-[#667085]">Min: ₹10K · Max: ₹20L</span>
            </div>

            {/* Interactive Amount Display */}
            <div className="flex items-center gap-2 bg-white px-3.5 py-2.5 rounded-md border border-[#D0D5DD] shadow-xs mb-4">
              <span className="text-lg font-bold text-[#123B6D]">₹</span>
              <input
                type="number"
                min={10000}
                max={2000000}
                step={5000}
                className="w-full text-xl font-bold font-mono text-[#172033] bg-transparent outline-none tabular"
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
              />
            </div>

            {/* Range slider */}
            <input
              type="range"
              min={10000}
              max={2000000}
              step={5000}
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="w-full h-2 bg-[#E4E7EC] rounded-lg appearance-none cursor-pointer accent-[#123B6D]"
            />

            {/* Preset buttons */}
            <div className="flex flex-wrap gap-2 mt-4 pt-3 border-t border-[#E4E7EC]">
              {[100000, 300000, 500000, 1000000].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setAmount(preset)}
                  className={`px-3 py-1.5 rounded text-xs font-semibold transition-all ${
                    amount === preset
                      ? 'bg-[#123B6D] text-white shadow-xs'
                      : 'bg-white text-[#344054] border border-[#D0D5DD] hover:bg-[#F2F4F7]'
                  }`}
                >
                  ₹{(preset / 100000)} Lakh
                </button>
              ))}
            </div>
          </div>

          {/* Tenure Selection Card */}
          <div className="bg-[#F8FAFC] rounded-lg p-5 border border-[#E4E7EC]">
            <div className="flex items-center justify-between mb-3">
              <label className="text-xs font-semibold uppercase tracking-wider text-[#344054]">
                Repayment Tenure
              </label>
              <span className="text-xs text-[#667085]">Monthly duration</span>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {TENURES.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setTenure(m)}
                  className={`py-3 px-2 rounded-md border text-center transition-colors ${
                    tenure === m
                      ? 'bg-[#123B6D] text-white border-[#123B6D] shadow-xs'
                      : 'bg-white border-[#D0D5DD] text-[#344054] hover:border-[#98A2B3]'
                  }`}
                >
                  <span className="block font-bold text-base">{m}</span>
                  <span className="text-[10px] uppercase block opacity-80">Mo</span>
                </button>
              ))}
            </div>
          </div>

          {/* Confirm Button for Desktop */}
          <div className="hidden lg:block">
            <Button
              variant="primary"
              className="w-full h-11 text-sm font-semibold"
              onClick={confirm}
              disabled={!terms || confirming}
              loading={confirming}
            >
              Confirm {tenure}-Month Loan Plan
              {!confirming && <ArrowRight className="w-4 h-4 ml-1" />}
            </Button>
          </div>
        </div>

        {/* Right Digital Receipt & Loan Breakdown */}
        <div className="lg:col-span-5 bg-[#0B2748] text-white rounded-lg p-6 border border-[#1E3A8A]/40 shadow-sm">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/15 pb-3 mb-5">
            <div className="flex items-center gap-2">
              <Receipt className="w-4 h-4 text-[#70D7CB]" />
              <span className="text-xs uppercase tracking-wider font-semibold text-white">
                Loan Quotation Summary
              </span>
            </div>
            {loading && (
              <span className="text-xs font-mono text-[#70D7CB] animate-pulse">Calculating…</span>
            )}
          </div>

          {!terms ? (
            <div className="py-12 text-center text-slate-400 text-xs">
              Adjust amount or tenure to generate quotation
            </div>
          ) : (
            <div className="space-y-4">
              {/* Monthly EMI Hero Card */}
              <div className="bg-white/10 rounded-md p-4 text-center border border-white/10">
                <span className="text-[11px] uppercase tracking-wider text-slate-300 font-semibold block mb-1">
                  Monthly Installment (EMI)
                </span>
                <span className="text-2xl sm:text-3xl font-bold text-white tabular block">
                  {inr(terms.emi)}
                </span>
                <span className="text-[11px] text-slate-300">for {tenure} consecutive months</span>
              </div>

              {/* Breakdown Rows */}
              <div className="text-xs space-y-2 pt-1">
                <Row label="Interest Rate (p.a.)" value={`${terms.annualInterestRate}%`} />
                <Row label="Processing Fee" value={inr(terms.processingFee)} />
                <Row label="GST on Fee (18%)" value={inr(terms.gstOnFee)} />
                <Row label="Other Charges" value={inr(terms.otherCharges)} />

                <div className="border-t border-white/10 my-2" />

                <Row label="Sanctioned Principal" value={inr(terms.finalPrincipal)} />
                <Row 
                  label="Net Disbursement Amount" 
                  value={inr(terms.netDisbursement)} 
                  highlight 
                  color="text-[#70D7CB] font-bold text-sm" 
                />

                <div className="border-t border-white/10 my-2" />

                <Row label="Total Interest Payable" value={inr(terms.totalInterest)} />
                <Row label="Total Repayment Amount" value={inr(terms.totalRepayment)} bold />
                <Row label="Effective Annual IRR" value={`${terms.irr}%`} />
              </div>
            </div>
          )}
        </div>

        {/* Confirm Button for Mobile */}
        <div className="lg:hidden col-span-full">
          <Button
            variant="primary"
            className="w-full h-11 text-sm font-semibold"
            onClick={confirm}
            disabled={!terms || confirming}
            loading={confirming}
          >
            Confirm {tenure}-Month Loan Plan
            {!confirming && <ArrowRight className="w-4 h-4 ml-1" />}
          </Button>
        </div>

      </div>
    </Card>
  );
}

function Row({ label, value, bold, highlight, color = 'text-white' }) {
  return (
    <div className={`flex justify-between items-center ${highlight ? 'py-1.5 px-2.5 bg-white/10 rounded border border-[#70D7CB]/30' : ''}`}>
      <span className="text-slate-300">{label}</span>
      <span className={`tabular ${bold ? 'font-bold text-white text-sm' : color}`}>
        {value}
      </span>
    </div>
  );
}
