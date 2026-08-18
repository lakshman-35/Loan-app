import React from 'react';
import { Check } from 'lucide-react';

const STEPS = [
  { key: 'verification', label: 'Identity Verification', hint: 'Mobile & email OTP' },
  { key: 'kyc', label: 'KYC & Identification', hint: 'Aadhaar / PAN verification' },
  { key: 'eligibility', label: 'Credit Assessment', hint: 'Income & debt evaluation' },
  { key: 'emi', label: 'Loan Customization', hint: 'Amount & tenure selection' },
  { key: 'bank', label: 'Disbursement Bank', hint: 'Account details & mandate' },
  { key: 'declaration', label: 'Sanction Agreement', hint: 'Legal terms acceptance' },
  { key: 'selfie', label: 'Biometric Verification', hint: 'Live face liveness check' },
  { key: 'review', label: 'Approval & Status', hint: 'Underwriting decision' },
];

export default function PassbookStepper({ currentStage }) {
  let currentIndex = STEPS.findIndex((s) => s.key === currentStage);
  if (currentStage === 'status' || currentStage === 'disbursed' || currentStage === 'approved' || currentStage === 'waiting_review') {
    currentIndex = STEPS.length - 1;
  }
  if (currentIndex === -1) currentIndex = 0;

  const progressPercent = Math.round(((currentIndex + 1) / STEPS.length) * 100);

  return (
    <div className="bg-white border border-[#E4E7EC] rounded-lg p-5 shadow-xs sticky top-20">
      {/* Header section */}
      <div className="border-b border-[#E4E7EC] pb-4 mb-5">
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#667085]">
            Application Progress
          </span>
          <span className="text-xs font-bold text-[#123B6D]">
            Step {currentIndex + 1} of {STEPS.length}
          </span>
        </div>

        {/* Minimal Progress bar */}
        <div className="w-full bg-[#F1F5F9] rounded-full h-1.5 mt-2.5 overflow-hidden">
          <div 
            className="h-full bg-[#123B6D] rounded-full transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Step list */}
      <ol className="relative space-y-1">
        {STEPS.map((step, i) => {
          const isDone = currentIndex > i;
          const isActive = i === currentIndex;

          return (
            <li key={step.key} className="relative flex items-start gap-3">
              {/* Connector vertical line */}
              {i < STEPS.length - 1 && (
                <span
                  className={`absolute left-[13px] top-6 w-[2px] h-6 transition-colors duration-200 ${
                    isDone ? 'bg-[#15803D]' : 'bg-[#E4E7EC]'
                  }`}
                />
              )}

              {/* Node indicator */}
              <span
                className={`relative z-10 shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-150 border ${
                  isActive
                    ? 'bg-[#123B6D] text-white border-[#123B6D] shadow-xs'
                    : isDone
                    ? 'bg-[#15803D] text-white border-[#15803D]'
                    : 'bg-white border-[#D0D5DD] text-[#98A2B3]'
                }`}
              >
                {isDone ? (
                  <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                ) : (
                  <span>{i + 1}</span>
                )}
              </span>

              {/* Step info */}
              <div className="pt-0.5 pb-3 flex-1 min-w-0">
                <p
                  className={`text-xs font-semibold leading-tight truncate transition-colors ${
                    isActive
                      ? 'text-[#123B6D] font-bold'
                      : isDone
                      ? 'text-[#344054]'
                      : 'text-[#98A2B3]'
                  }`}
                >
                  {step.label}
                </p>
                <p className="text-[11px] text-[#667085] leading-tight mt-0.5 truncate">
                  {step.hint}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
