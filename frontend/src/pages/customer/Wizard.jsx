import React, { useEffect, useState, useCallback } from 'react';
import api from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import PassbookStepper from '../../components/PassbookStepper';
import VerifyStep from './steps/VerifyStep';
import KycStep from './steps/KycStep';
import EligibilityStep from './steps/EligibilityStep';
import EmiStep from './steps/EmiStep';
import BankStep from './steps/BankStep';
import DeclarationStep from './steps/DeclarationStep';
import SelfieStep from './steps/SelfieStep';
import StatusStep from './steps/StatusStep';
import { Loader2 } from 'lucide-react';

function computeStep(user, appData) {
  if (!user?.emailVerified || !user?.phoneVerified) return 'verification';
  
  // Strict check: KYC is only complete if legal full name, valid address, and genuine ID number are present
  const hasValidKyc = appData?.kyc && 
    appData.kyc.full_name && 
    appData.kyc.address && 
    appData.kyc.address !== 'Address pending update' && 
    appData.kyc.id_number && 
    appData.kyc.id_number !== '000000000000';

  if (!hasValidKyc) return 'kyc';
  if (!appData?.eligibility) return 'eligibility';
  if (appData.eligibility.result === 'Not Eligible') return 'eligibility';
  if (!appData?.emi) return 'emi';
  if (!appData?.bank) return 'bank';
  if (!appData?.declaration?.accepted) return 'declaration';
  if (!appData?.selfie || appData.selfie.review_status === 'rejected') return 'selfie';
  return 'status';
}

export default function Wizard() {
  const { user, refresh } = useAuth();
  const [appData, setAppData] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/application');
      setAppData(data);
    } catch (err) {
      console.error('Failed to load application data', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { 
    load(); 
  }, [load]);

  async function onAdvance() {
    await Promise.all([refresh(), load()]);
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 flex flex-col items-center justify-center text-center">
        <div className="w-12 h-12 rounded-lg bg-[#EAF2FB] flex items-center justify-center mb-3 text-[#123B6D]">
          <Loader2 className="w-6 h-6 animate-spin" />
        </div>
        <h3 className="font-semibold text-base text-[#172033] mb-1">Loading your application</h3>
        <p className="text-[#667085] text-xs">Retrieving your verification and loan stage…</p>
      </div>
    );
  }

  const step = computeStep(user, appData);
  const stageForStepper = step === 'status' ? (appData?.application?.stage || 'review') : step;

  return (
    <div className="max-w-6xl mx-auto grid lg:grid-cols-[300px_1fr] gap-8 items-start">
      {/* Left Stepper Sidebar */}
      <div className="w-full">
        <PassbookStepper currentStage={stageForStepper} />
      </div>

      {/* Right Step Content Container */}
      <div className="w-full min-w-0 transition-all duration-300">
        {step === 'verification' && <VerifyStep user={user} onAdvance={onAdvance} />}
        {step === 'kyc' && <KycStep appData={appData} user={user} onAdvance={onAdvance} />}
        {step === 'eligibility' && <EligibilityStep appData={appData} onAdvance={onAdvance} />}
        {step === 'emi' && <EmiStep onAdvance={onAdvance} eligibility={appData?.eligibility} />}
        {step === 'bank' && <BankStep onAdvance={onAdvance} />}
        {step === 'declaration' && <DeclarationStep onAdvance={onAdvance} emi={appData?.emi} />}
        {step === 'selfie' && <SelfieStep onAdvance={onAdvance} />}
        {step === 'status' && <StatusStep appData={appData} />}
      </div>
    </div>
  );
}
