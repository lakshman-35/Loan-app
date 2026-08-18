import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft, Lock } from 'lucide-react';
import { Button } from '../components/ui';

export default function Unauthorized() {
  return (
    <div className="min-h-[calc(100vh-200px)] flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-lg border border-[#E4E7EC] p-8 shadow-xs text-center">
        
        {/* Security Lock Badge */}
        <div className="w-14 h-14 rounded-full bg-[#FEF2F2] border border-[#FECACA] flex items-center justify-center mx-auto mb-5 text-[#DC2626]">
          <ShieldAlert className="w-7 h-7" />
        </div>

        {/* Status Tag */}
        <div className="inline-block px-2.5 py-0.5 rounded text-[11px] font-mono font-bold tracking-wider uppercase bg-[#FEF2F2] text-[#DC2626] border border-[#FECACA] mb-3">
          403 Access Restricted
        </div>

        <h1 className="text-xl sm:text-2xl font-bold text-[#172033] mb-2">
          Administrator Privileges Required
        </h1>

        <p className="text-xs sm:text-sm text-[#667085] leading-relaxed mb-6">
          You do not have administrative underwriting permissions to access this page or execute credit decisions. This zone is strictly restricted to authorized financial officers.
        </p>

        {/* Security Footnote */}
        <div className="bg-[#F8FAFC] border border-[#E4E7EC] rounded-md p-3 mb-6 text-left text-xs text-[#475467] flex items-start gap-2.5">
          <Lock className="w-4 h-4 text-[#123B6D] shrink-0 mt-0.5" />
          <p className="text-[11px] text-[#667085] leading-normal">
            All administrative access attempts are cryptographically verified via JWT tokens and logged for RBI compliance audit trails.
          </p>
        </div>

        {/* Action Button */}
        <Link to="/">
          <Button variant="primary" className="w-full h-10 text-xs font-semibold">
            <ArrowLeft className="w-4 h-4 mr-1.5" />
            Return to Customer Dashboard
          </Button>
        </Link>
      </div>
    </div>
  );
}
