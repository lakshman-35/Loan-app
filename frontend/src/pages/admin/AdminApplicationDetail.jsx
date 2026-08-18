import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api, { apiErrorMessage } from '../../lib/api';
import { Card, Button, StageBadge, Alert } from '../../components/ui';
import { 
  ArrowLeft, 
  CheckCircle2, 
  XCircle, 
  Send, 
  User, 
  Briefcase, 
  CreditCard, 
  Receipt, 
  Camera, 
  Calendar, 
  MapPin, 
  ShieldCheck, 
  Activity,
  FileCheck,
  AlertCircle,
  HelpCircle,
  FileText,
  Clock,
  Check,
  X
} from 'lucide-react';

export default function AdminApplicationDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Modal states
  const [approveModalOpen, setApproveModalOpen] = useState(false);
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [requestInfoModalOpen, setRequestInfoModalOpen] = useState(false);

  // Modal form states
  const [approveRemarks, setApproveRemarks] = useState('');
  const [rejectionReason, setRejectionReason] = useState('Low Credit Score / High DTI Ratio');
  const [rejectRemarks, setRejectRemarks] = useState('');
  const [moreInfoText, setMoreInfoText] = useState('');
  const [moreInfoNotes, setMoreInfoNotes] = useState('');

  function load() {
    setLoading(true);
    api.get(`/admin/applications/${id}`)
      .then((res) => {
        setData(res.data);
        setLoading(false);
      })
      .catch((err) => {
        setError(apiErrorMessage(err));
        setLoading(false);
      });
  }

  useEffect(() => {
    load();
  }, [id]);

  async function handleApproveSubmit(e) {
    if (e) e.preventDefault();
    setActionLoading(true);
    setError('');
    setSuccess('');
    try {
      await api.post(`/admin/applications/${id}/approve`, {
        adminRemarks: approveRemarks || 'Sanction criteria fully satisfied. Approved by credit underwriter.',
      });
      setSuccess('Application successfully approved. Sanction letter generated.');
      setApproveModalOpen(false);
      setApproveRemarks('');
      load();
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setActionLoading(false);
    }
  }

  async function handleRejectSubmit(e) {
    if (e) e.preventDefault();
    setActionLoading(true);
    setError('');
    setSuccess('');
    try {
      await api.post(`/admin/applications/${id}/reject`, {
        rejectionReason,
        adminRemarks: rejectRemarks || null,
      });
      setSuccess('Application marked as rejected.');
      setRejectModalOpen(false);
      setRejectRemarks('');
      load();
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setActionLoading(false);
    }
  }

  async function handleRequestInfoSubmit(e) {
    if (e) e.preventDefault();
    if (!moreInfoText.trim()) {
      setError('Please specify the required information or document.');
      return;
    }
    setActionLoading(true);
    setError('');
    setSuccess('');
    try {
      await api.post(`/admin/applications/${id}/request-info`, {
        moreInfo: moreInfoText.trim(),
        notes: moreInfoNotes.trim() || null,
      });
      setSuccess('Additional information request logged.');
      setRequestInfoModalOpen(false);
      setMoreInfoText('');
      setMoreInfoNotes('');
      load();
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setActionLoading(false);
    }
  }

  async function handleDisburse() {
    setActionLoading(true);
    setError('');
    setSuccess('');
    try {
      await api.post(`/admin/applications/${id}/disburse`);
      setSuccess('Disbursement confirmed. Electronic IMPS transfer initiated.');
      load();
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setActionLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="p-16 text-center text-[#667085] font-mono text-xs">
        Loading applicant dossier…
      </div>
    );
  }

  if (!data || !data.application) {
    return (
      <div className="space-y-4">
        <Alert>Application #{id} could not be located or loaded.</Alert>
        <Link to="/admin/dashboard" className="text-[#123B6D] font-semibold text-xs hover:underline inline-flex items-center gap-1">
          <ArrowLeft className="w-4 h-4" />
          Back to Applications Pipeline
        </Link>
      </div>
    );
  }

  const { application, kyc, eligibility, emi, bank, declaration, selfie, reviewer } = data;

  return (
    <div className="space-y-6">
      {/* Top Breadcrumb & Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link 
            to="/admin/dashboard" 
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#123B6D] hover:underline mb-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Applications Pipeline</span>
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="text-xl sm:text-2xl font-bold text-[#172033]">
              Applicant Dossier #{application.id.slice(0, 8)}
            </h1>
            <StageBadge status={application.status} />
          </div>
          <p className="text-xs text-[#667085] mt-0.5">
            Submitted by {application.email || application.phone || 'Borrower'} on {new Date(application.created_at).toLocaleString('en-IN')}
          </p>
        </div>

        {/* Global Admin Actions Toolbar */}
        <div className="flex flex-wrap items-center gap-2">
          {application.status !== 'disbursed' && (
            <>
              <Button
                variant="secondary"
                onClick={() => setRequestInfoModalOpen(true)}
                className="h-9 px-3 text-xs font-semibold"
              >
                <HelpCircle className="w-3.5 h-3.5 mr-1 text-[#123B6D]" />
                Request Info
              </Button>

              <Button
                variant="danger"
                onClick={() => setRejectModalOpen(true)}
                className="h-9 px-3 text-xs font-semibold"
              >
                <XCircle className="w-3.5 h-3.5 mr-1" />
                Reject
              </Button>

              <Button
                variant="teal"
                onClick={() => setApproveModalOpen(true)}
                className="h-9 px-3.5 text-xs font-semibold"
              >
                <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                Approve Sanction
              </Button>
            </>
          )}

          {application.status === 'approved' && (
            <Button
              variant="primary"
              onClick={handleDisburse}
              loading={actionLoading}
              className="h-9 px-4 text-xs font-semibold bg-[#123B6D] hover:bg-[#0B2748]"
            >
              <Send className="w-3.5 h-3.5 mr-1.5" />
              Authorize Bank Transfer
            </Button>
          )}
        </div>
      </div>

      <Alert>{error}</Alert>
      <Alert type="success">{success}</Alert>

      {/* Main Grid: Left Comprehensive Dossier / Right Biometric & Audit Trail */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Comprehensive Dossier */}
        <div className="lg:col-span-7 space-y-5">
          
          {/* KYC Information Card */}
          <Card className="border border-[#E4E7EC] shadow-xs">
            <div className="flex items-center justify-between border-b border-[#E4E7EC] pb-3 mb-4">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#344054] flex items-center gap-2">
                <User className="w-4 h-4 text-[#123B6D]" />
                <span>KYC & Identity Proof</span>
              </h2>
              <span className="text-[10px] font-bold uppercase text-[#15803D] bg-[#ECFDF5] px-2 py-0.5 rounded border border-[#A7F3D0]">
                Verified
              </span>
            </div>

            {kyc ? (
              <div className="grid sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="text-[#667085] block text-[11px] font-medium">Full Legal Name</span>
                  <p className="font-semibold text-[#172033] mt-0.5">{kyc.full_name}</p>
                </div>
                <div>
                  <span className="text-[#667085] block text-[11px] font-medium">Document Proof ({kyc.id_type})</span>
                  <p className="font-mono font-bold text-[#172033] mt-0.5">{kyc.id_number}</p>
                </div>
                <div>
                  <span className="text-[#667085] block text-[11px] font-medium">Date of Birth</span>
                  <p className="text-[#172033] mt-0.5">{kyc.dob || '—'}</p>
                </div>
                <div>
                  <span className="text-[#667085] block text-[11px] font-medium">Gender</span>
                  <p className="text-[#172033] mt-0.5">{kyc.gender || '—'}</p>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-[#667085] block text-[11px] font-medium">Permanent Residential Address</span>
                  <p className="text-[#172033] mt-0.5 leading-relaxed bg-[#F8FAFC] p-2.5 rounded border border-[#E4E7EC]">
                    {kyc.address}
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-xs text-[#667085] font-mono">No KYC details completed yet.</p>
            )}
          </Card>

          {/* Financial & Bureau Evaluation Card */}
          <Card className="border border-[#E4E7EC] shadow-xs">
            <div className="flex items-center justify-between border-b border-[#E4E7EC] pb-3 mb-4">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#344054] flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-[#123B6D]" />
                <span>Financial & Credit Assessment</span>
              </h2>
              {eligibility && (
                <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${
                  eligibility.result === 'Eligible'
                    ? 'bg-[#ECFDF5] text-[#15803D] border-[#A7F3D0]'
                    : eligibility.result === 'Partially Eligible'
                    ? 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]'
                    : 'bg-[#FEF2F2] text-[#DC2626] border-[#FECACA]'
                }`}>
                  {eligibility.result}
                </span>
              )}
            </div>

            {eligibility ? (
              <div className="space-y-4 text-xs">
                <div className="grid sm:grid-cols-3 gap-3">
                  <div className="bg-[#F8FAFC] p-3 rounded border border-[#E4E7EC]">
                    <span className="text-[#667085] text-[11px] block font-medium">Annual Income</span>
                    <span className="font-bold text-[#172033] text-sm font-mono mt-0.5 block">
                      ₹{Number(eligibility.annual_income).toLocaleString('en-IN')}
                    </span>
                  </div>

                  <div className="bg-[#F8FAFC] p-3 rounded border border-[#E4E7EC]">
                    <span className="text-[#667085] text-[11px] block font-medium">CIBIL Score</span>
                    <span className={`font-bold text-sm font-mono mt-0.5 block ${
                      eligibility.credit_score >= 750 ? 'text-[#15803D]' :
                      eligibility.credit_score >= 650 ? 'text-[#B45309]' : 'text-[#DC2626]'
                    }`}>
                      {eligibility.credit_score} / 900
                    </span>
                  </div>

                  <div className="bg-[#F8FAFC] p-3 rounded border border-[#E4E7EC]">
                    <span className="text-[#667085] text-[11px] block font-medium">DTI Ratio</span>
                    <span className="font-bold text-[#172033] text-sm font-mono mt-0.5 block">
                      {Math.round((eligibility.dti_ratio || 0) * 100)}%
                    </span>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4 pt-1">
                  <div>
                    <span className="text-[#667085] block text-[11px] font-medium">Employer / Business</span>
                    <p className="font-semibold text-[#172033] mt-0.5">{eligibility.employer_name || 'Self Employed / Unspecified'}</p>
                  </div>
                  <div>
                    <span className="text-[#667085] block text-[11px] font-medium">Designation / Role</span>
                    <p className="text-[#172033] mt-0.5">{eligibility.designation || 'Professional'}</p>
                  </div>
                </div>

                {eligibility.reasons && eligibility.reasons.length > 0 && (
                  <div className="bg-[#F8FAFC] p-3 rounded border border-[#E4E7EC]">
                    <span className="text-[#667085] font-semibold text-[11px] block mb-1.5 uppercase">
                      Underwriting System Observations
                    </span>
                    <ul className="space-y-1 text-slate-700">
                      {eligibility.reasons.map((r, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <span className="text-[#123B6D]">•</span>
                          <span>{r}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-xs text-[#667085] font-mono">No financial evaluation data.</p>
            )}
          </Card>

          {/* Sanctioned EMI & Bank Details */}
          <div className="grid sm:grid-cols-2 gap-5">
            {/* EMI Terms */}
            <Card className="border border-[#E4E7EC] shadow-xs">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#344054] flex items-center gap-2 mb-3">
                <Receipt className="w-4 h-4 text-[#123B6D]" />
                <span>Sanction Terms</span>
              </h2>

              {emi ? (
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between bg-[#F8FAFC] p-2 rounded border border-[#E4E7EC]">
                    <span className="text-[#667085]">Sanction Amount:</span>
                    <span className="font-bold text-[#172033] font-mono">₹{Number(emi.loan_amount).toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between bg-[#F8FAFC] p-2 rounded border border-[#E4E7EC]">
                    <span className="text-[#667085]">Tenure:</span>
                    <span className="text-[#172033] font-semibold">{emi.tenure_months} Months</span>
                  </div>
                  <div className="flex justify-between bg-[#F8FAFC] p-2 rounded border border-[#E4E7EC]">
                    <span className="text-[#667085]">Interest Rate:</span>
                    <span className="text-[#172033] font-semibold">{emi.annual_interest_rate}% p.a.</span>
                  </div>
                  <div className="flex justify-between bg-[#F8FAFC] p-2 rounded border border-[#E4E7EC]">
                    <span className="text-[#667085]">Monthly EMI:</span>
                    <span className="text-[#123B6D] font-bold font-mono">₹{Math.round(emi.emi).toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between bg-[#ECFDF5] p-2 rounded border border-[#A7F3D0]">
                    <span className="text-[#065F46] font-semibold">Net Disbursed:</span>
                    <span className="text-[#065F46] font-bold font-mono">₹{Math.round(emi.net_disbursement).toLocaleString('en-IN')}</span>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-[#667085] font-mono">Not selected yet.</p>
              )}
            </Card>

            {/* Bank Details */}
            <Card className="border border-[#E4E7EC] shadow-xs">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#344054] flex items-center gap-2 mb-3">
                <CreditCard className="w-4 h-4 text-[#123B6D]" />
                <span>Disbursement Account</span>
              </h2>

              {bank ? (
                <div className="space-y-2 text-xs">
                  <div className="bg-[#F8FAFC] p-2 rounded border border-[#E4E7EC]">
                    <span className="text-[#667085] block text-[10px] uppercase font-semibold">Account Holder</span>
                    <span className="font-semibold text-[#172033]">{bank.account_holder_name}</span>
                  </div>
                  <div className="bg-[#F8FAFC] p-2 rounded border border-[#E4E7EC]">
                    <span className="text-[#667085] block text-[10px] uppercase font-semibold">Bank Name</span>
                    <span className="font-semibold text-[#172033]">{bank.bank_name}</span>
                  </div>
                  <div className="bg-[#F8FAFC] p-2 rounded border border-[#E4E7EC]">
                    <span className="text-[#667085] block text-[10px] uppercase font-semibold">Account Number</span>
                    <span className="font-mono font-bold text-[#172033]">{bank.account_number}</span>
                  </div>
                  <div className="bg-[#F8FAFC] p-2 rounded border border-[#E4E7EC]">
                    <span className="text-[#667085] block text-[10px] uppercase font-semibold">IFSC Code</span>
                    <span className="font-mono font-bold text-[#123B6D]">{bank.ifsc_code}</span>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-[#667085] font-mono">No bank details linked.</p>
              )}
            </Card>
          </div>

        </div>

        {/* Right Side: Biometric Inspection & Audit Trail */}
        <div className="lg:col-span-5 space-y-5">
          
          {/* Biometric Liveness Photo Card */}
          <Card className="border border-[#E4E7EC] shadow-xs">
            <div className="flex items-center justify-between border-b border-[#E4E7EC] pb-3 mb-4">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#172033] flex items-center gap-2">
                <Camera className="w-4 h-4 text-[#123B6D]" />
                <span>Biometric Face Verification</span>
              </h2>
              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-[#EAF2FB] text-[#123B6D]">
                Liveness
              </span>
            </div>

            {/* Selfie Photo Preview */}
            <div className="rounded-lg overflow-hidden bg-[#0B2748] aspect-[4/3] flex items-center justify-center mb-4 relative border border-[#1E3A8A]">
              {(selfie?.selfieDataUrl || selfie?.fileUrl || selfie?.imageUrl) ? (
                <img 
                  src={selfie.selfieDataUrl || (selfie.fileUrl ? `http://localhost:4000${selfie.fileUrl}` : `http://localhost:4000${selfie.imageUrl}`)} 
                  alt="Customer verification portrait" 
                  className="w-full h-full object-cover" 
                  onError={(e) => {
                    // Try direct uploads path fallback if first attempt failed
                    if (selfie.file_path && !e.target.src.includes('/uploads/')) {
                      e.target.src = `http://localhost:4000/uploads/${selfie.file_path}`;
                    }
                  }}
                />
              ) : (
                <div className="text-center text-slate-400 p-6">
                  <Camera className="w-10 h-10 mx-auto mb-2 opacity-40 text-slate-300" />
                  <p className="text-xs font-mono font-semibold text-slate-200">No portrait image recorded</p>
                  <p className="text-[11px] text-slate-400 mt-1">
                    {application.stage === 'selfie' || application.stage === 'review'
                      ? 'Selfie submission in progress by applicant'
                      : `Applicant is currently at '${application.stage}' step`}
                  </p>
                </div>
              )}

              {/* Verified overlay pill if selfie exists */}
              {(selfie?.selfieDataUrl || selfie?.fileUrl || selfie?.imageUrl) && (
                <div className="absolute bottom-2.5 left-2.5 bg-black/60 backdrop-blur-xs px-2.5 py-1 rounded text-[10px] text-white font-mono flex items-center gap-1 border border-white/20">
                  <CheckCircle2 className="w-3 h-3 text-[#70D7CB]" />
                  <span>Captured Portrait</span>
                </div>
              )}
            </div>

            {application.status === 'approved' && (
              <div className="bg-[#ECFDF5] border border-[#A7F3D0] rounded-lg p-3 text-xs text-[#065F46] flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold mb-0.5">Approved for Disbursement</p>
                  <p>Credit underwriting checks complete. Ready for IMPS transfer.</p>
                </div>
              </div>
            )}

            {application.status === 'disbursed' && (
              <div className="bg-[#E6F7F5] border border-[#70D7CB]/40 rounded-lg p-3 text-xs text-[#0F766E] flex items-start gap-2 font-mono">
                <FileCheck className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold uppercase tracking-wider mb-0.5">Disbursement Completed</p>
                  <p>Funds transferred via IMPS gateway. Digital loan active.</p>
                </div>
              </div>
            )}
          </Card>

          {/* Audit History & Decision Log */}
          <Card className="border border-[#E4E7EC] shadow-xs">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#344054] flex items-center gap-2 mb-3">
              <Clock className="w-4 h-4 text-[#123B6D]" />
              <span>Underwriting Audit Trail</span>
            </h2>

            <div className="space-y-3 text-xs">
              <div className="bg-[#F8FAFC] p-2.5 rounded border border-[#E4E7EC]">
                <span className="text-[#667085] text-[10px] uppercase font-semibold block">Underwriter Decision</span>
                <span className="font-semibold text-[#172033] capitalize">
                  {application.decision || application.status || 'Pending Review'}
                </span>
              </div>

              {application.reviewed_at && (
                <div className="bg-[#F8FAFC] p-2.5 rounded border border-[#E4E7EC]">
                  <span className="text-[#667085] text-[10px] uppercase font-semibold block">Review Timestamp</span>
                  <span className="font-mono text-[#172033]">
                    {new Date(application.reviewed_at).toLocaleString('en-IN')}
                  </span>
                </div>
              )}

              {reviewer && (
                <div className="bg-[#F8FAFC] p-2.5 rounded border border-[#E4E7EC]">
                  <span className="text-[#667085] text-[10px] uppercase font-semibold block">Officer Identity</span>
                  <span className="font-semibold text-[#123B6D] font-mono">
                    {reviewer}
                  </span>
                </div>
              )}

              {application.admin_remarks && (
                <div className="bg-[#F8FAFC] p-2.5 rounded border border-[#E4E7EC]">
                  <span className="text-[#667085] text-[10px] uppercase font-semibold block">Officer Remarks</span>
                  <p className="text-[#172033] mt-0.5 italic">"{application.admin_remarks}"</p>
                </div>
              )}

              {application.rejection_reason && (
                <div className="bg-[#FEF2F2] p-2.5 rounded border border-[#FECACA]">
                  <span className="text-[#DC2626] text-[10px] uppercase font-semibold block">Rejection Reason</span>
                  <p className="text-[#DC2626] font-semibold mt-0.5">{application.rejection_reason}</p>
                </div>
              )}

              {application.more_info_requested && (
                <div className="bg-[#FFFBEB] p-2.5 rounded border border-[#FDE68A]">
                  <span className="text-[#B45309] text-[10px] uppercase font-semibold block">Requested Information</span>
                  <p className="text-[#B45309] font-medium mt-0.5">{application.more_info_requested}</p>
                </div>
              )}
            </div>
          </Card>

        </div>

      </div>

      {/* ========================================================================= */}
      {/* 1. APPROVE SANCTION MODAL */}
      {/* ========================================================================= */}
      {approveModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-lg border border-[#E4E7EC] max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#E4E7EC] pb-3">
              <h3 className="text-base font-bold text-[#172033] flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-[#15803D]" />
                <span>Sanction Loan Approval</span>
              </h3>
              <button onClick={() => setApproveModalOpen(false)} className="text-[#98A2B3] hover:text-[#172033]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-[#667085]">
              Approving this loan authorizes sanction terms and notifies the applicant for electronic disbursement.
            </p>

            {emi && (
              <div className="bg-[#F8FAFC] p-3 rounded border border-[#E4E7EC] space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#667085]">Approved Principal:</span>
                  <span className="font-bold text-[#172033] font-mono">₹{Number(emi.loan_amount).toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#667085]">Tenure & Rate:</span>
                  <span className="text-[#172033] font-semibold">{emi.tenure_months} Mos @ {emi.annual_interest_rate}% p.a.</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#667085]">Monthly EMI:</span>
                  <span className="font-bold text-[#123B6D] font-mono">₹{Math.round(emi.emi).toLocaleString('en-IN')}</span>
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#344054] mb-1">
                Underwriting Sanction Notes (Optional)
              </label>
              <textarea
                rows={3}
                placeholder="Add verification remarks or policy notes..."
                value={approveRemarks}
                onChange={(e) => setApproveRemarks(e.target.value)}
                className="w-full p-2.5 text-xs rounded-md border border-[#D0D5DD] focus:outline-none focus:border-[#123B6D]"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#E4E7EC]">
              <Button
                variant="secondary"
                onClick={() => setApproveModalOpen(false)}
                className="h-9 px-4 text-xs font-semibold"
              >
                Cancel
              </Button>
              <Button
                variant="teal"
                onClick={handleApproveSubmit}
                loading={actionLoading}
                className="h-9 px-4 text-xs font-semibold"
              >
                Confirm Sanction
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 2. REJECT APPLICATION MODAL */}
      {/* ========================================================================= */}
      {rejectModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-lg border border-[#E4E7EC] max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#E4E7EC] pb-3">
              <h3 className="text-base font-bold text-[#DC2626] flex items-center gap-2">
                <XCircle className="w-5 h-5" />
                <span>Reject Application</span>
              </h3>
              <button onClick={() => setRejectModalOpen(false)} className="text-[#98A2B3] hover:text-[#172033]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#344054] mb-1">
                Primary Reason for Rejection
              </label>
              <select
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                className="w-full p-2.5 text-xs rounded-md border border-[#D0D5DD] focus:outline-none focus:border-[#123B6D] bg-white"
              >
                <option value="Low Credit Score / High DTI Ratio">Low Credit Score / High DTI Ratio</option>
                <option value="Inconclusive KYC / Invalid Identity Proof">Inconclusive KYC / Invalid Identity Proof</option>
                <option value="Biometric Portrait Mismatch">Biometric Portrait Mismatch</option>
                <option value="Unstable Employment / Inadequate Income">Unstable Employment / Inadequate Income</option>
                <option value="Discrepancy in Bank Account Information">Discrepancy in Bank Account Information</option>
                <option value="Internal Risk Policy Decline">Internal Risk Policy Decline</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#344054] mb-1">
                Underwriting Notes (Optional)
              </label>
              <textarea
                rows={3}
                placeholder="Specific reason notes or auditor remarks..."
                value={rejectRemarks}
                onChange={(e) => setRejectRemarks(e.target.value)}
                className="w-full p-2.5 text-xs rounded-md border border-[#D0D5DD] focus:outline-none focus:border-[#123B6D]"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#E4E7EC]">
              <Button
                variant="secondary"
                onClick={() => setRejectModalOpen(false)}
                className="h-9 px-4 text-xs font-semibold"
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                onClick={handleRejectSubmit}
                loading={actionLoading}
                className="h-9 px-4 text-xs font-semibold"
              >
                Reject Application
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 3. REQUEST MORE INFO MODAL */}
      {/* ========================================================================= */}
      {requestInfoModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-lg border border-[#E4E7EC] max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#E4E7EC] pb-3">
              <h3 className="text-base font-bold text-[#123B6D] flex items-center gap-2">
                <HelpCircle className="w-5 h-5" />
                <span>Request Additional Information</span>
              </h3>
              <button onClick={() => setRequestInfoModalOpen(false)} className="text-[#98A2B3] hover:text-[#172033]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#344054] mb-1">
                Required Document / Information <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="e.g. Please re-upload clear PAN card or latest 3 months salary slip"
                value={moreInfoText}
                onChange={(e) => setMoreInfoText(e.target.value)}
                className="w-full p-2.5 text-xs rounded-md border border-[#D0D5DD] focus:outline-none focus:border-[#123B6D]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#344054] mb-1">
                Internal Underwriting Note (Optional)
              </label>
              <textarea
                rows={2}
                placeholder="Internal notes for loan file..."
                value={moreInfoNotes}
                onChange={(e) => setMoreInfoNotes(e.target.value)}
                className="w-full p-2.5 text-xs rounded-md border border-[#D0D5DD] focus:outline-none focus:border-[#123B6D]"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#E4E7EC]">
              <Button
                variant="secondary"
                onClick={() => setRequestInfoModalOpen(false)}
                className="h-9 px-4 text-xs font-semibold"
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                onClick={handleRequestInfoSubmit}
                loading={actionLoading}
                className="h-9 px-4 text-xs font-semibold bg-[#123B6D] hover:bg-[#0B2748]"
              >
                Send Request
              </Button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
