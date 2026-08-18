import React from 'react';
import { Card, StageBadge } from '../../../components/ui';
import { 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  Receipt, 
  ShieldCheck
} from 'lucide-react';

const STATUS_CONFIG = {
  waiting_review: {
    icon: <Clock className="w-8 h-8 text-[#123B6D]" />,
    iconBg: 'bg-[#EAF2FB]',
    title: 'Application Under Underwriting Review',
    body: 'Your identity documents, credit eligibility, and live biometric selfie have been successfully submitted. An underwriting officer is conducting a routine verification check.',
    hint: 'Decisions are typically processed within 15–30 minutes during banking hours.',
  },
  approved: {
    icon: <CheckCircle2 className="w-8 h-8 text-[#15803D]" />,
    iconBg: 'bg-[#ECFDF5]',
    title: 'Application Approved',
    body: 'Your biometric verification and credit criteria have been verified. Your loan sanction order is finalized.',
    hint: 'Direct disbursement to your verified bank account is currently being processed.',
  },
  rejected: {
    icon: <AlertCircle className="w-8 h-8 text-[#DC2626]" />,
    iconBg: 'bg-[#FEF2F2]',
    title: 'Biometric Verification Declined',
    body: 'Your photo submission could not be verified due to lighting conditions or face mismatch against your government ID proof.',
    hint: 'Please contact underwriting support or resubmit a clearer, front-facing portrait.',
  },
  disbursed: {
    icon: <CheckCircle2 className="w-8 h-8 text-[#0F766E]" />,
    iconBg: 'bg-[#E6F7F5]',
    title: 'Loan Disbursed Successfully',
    body: 'The sanctioned net loan amount has been electronically transferred via IMPS/NEFT directly into your linked bank account.',
    hint: 'Your digital loan account and monthly repayment schedule are active.',
  },
};

export default function StatusStep({ appData }) {
  const status = appData?.application?.status || 'waiting_review';
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.waiting_review;
  const emi = appData?.emi;

  return (
    <Card className="border border-[#E4E7EC] shadow-xs text-center max-w-2xl mx-auto">
      {/* Dynamic Status Icon Circle */}
      <div className={`w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center ${config.iconBg}`}>
        {config.icon}
      </div>

      <div className="mb-3 flex justify-center">
        <StageBadge status={status} />
      </div>

      <h2 className="text-xl sm:text-2xl font-bold text-[#172033] mb-2">
        {config.title}
      </h2>

      <p className="text-[#667085] text-xs sm:text-sm leading-relaxed mb-5 max-w-lg mx-auto">
        {config.body}
      </p>

      <div className="bg-[#F8FAFC] border border-[#E4E7EC] rounded-lg p-3.5 text-xs text-[#344054] max-w-lg mx-auto mb-6 flex items-center gap-2.5 text-left">
        <ShieldCheck className="w-4 h-4 text-[#123B6D] shrink-0" />
        <span>{config.hint}</span>
      </div>

      {/* Disbursed / Sanctioned Voucher Breakdown */}
      {emi && (
        <div className="bg-[#0B2748] text-white rounded-lg p-5 sm:p-6 text-xs text-left shadow-xs border border-[#1E3A8A]/40 max-w-lg mx-auto">
          <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-3">
            <div className="flex items-center gap-2">
              <Receipt className="w-4 h-4 text-[#70D7CB]" />
              <span className="uppercase font-semibold tracking-wider text-white">Sanction Summary Voucher</span>
            </div>
            <span className="text-[10px] text-[#70D7CB] font-bold bg-[#70D7CB]/10 px-2.5 py-0.5 rounded border border-[#70D7CB]/20">
              ACTIVE
            </span>
          </div>

          <div className="space-y-2.5">
            <div className="flex justify-between items-center">
              <span className="text-slate-300">Sanctioned Principal:</span>
              <span className="font-bold text-sm text-white font-mono tabular">
                ₹{Number(emi.loan_amount).toLocaleString('en-IN')}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-slate-300">Repayment Period:</span>
              <span className="text-white font-semibold">{emi.tenure_months} Months</span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-slate-300">Monthly Installment:</span>
              <span className="text-white font-bold font-mono tabular">
                ₹{Number(emi.emi).toLocaleString('en-IN')} / mo
              </span>
            </div>

            <div className="border-t border-white/10 pt-2.5 flex justify-between items-center">
              <span className="text-[#70D7CB] font-bold">Net Disbursed Amount:</span>
              <span className="font-bold text-base text-[#70D7CB] font-mono tabular">
                ₹{Number(emi.net_disbursement).toLocaleString('en-IN')}
              </span>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}
