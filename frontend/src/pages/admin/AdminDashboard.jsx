import React, { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import api from '../../lib/api';
import { Card, StageBadge, MetricCard, Button, Pagination } from '../../components/ui';
import { 
  Users, 
  Clock, 
  CheckCircle2, 
  IndianRupee, 
  Search, 
  ArrowUpRight, 
  RefreshCw, 
  Eye, 
  FileText, 
  CreditCard, 
  UserCheck 
} from 'lucide-react';

const STAGE_LABELS = {
  verification: 'Verification',
  kyc: 'KYC & ID',
  eligibility: 'Credit Assessment',
  emi: 'EMI Selection',
  bank: 'Bank Details',
  declaration: 'Declaration',
  selfie: 'Biometric Pending',
  review: 'Underwriting Review',
  approved: 'Approved',
  disbursed: 'Disbursed',
  rejected: 'Rejected',
};

const PAGE_SIZE = 10;

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('pipeline'); // 'pipeline' | 'loans' | 'customers'
  const [apps, setApps] = useState([]);
  const [loans, setLoans] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [page, setPage] = useState(1);

  function fetchData() {
    setLoading(true);
    Promise.all([
      api.get('/admin/applications').catch(() => ({ data: { applications: [] } })),
      api.get('/admin/loans').catch(() => ({ data: { loans: [] } })),
      api.get('/admin/customers').catch(() => ({ data: { customers: [] } })),
    ]).then(([appsRes, loansRes, custRes]) => {
      setApps(appsRes.data.applications || []);
      setLoans(loansRes.data.loans || []);
      setCustomers(custRes.data.customers || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }

  useEffect(() => {
    fetchData();
  }, []);

  // Summary KPI stats
  const stats = useMemo(() => {
    const total = apps.length;
    const pending = apps.filter((a) => a.status === 'waiting_review' || a.stage === 'selfie' || a.stage === 'review').length;
    const approved = apps.filter((a) => a.status === 'approved').length;
    const disbursed = apps.filter((a) => a.status === 'disbursed').length;
    const totalDisbursedAmount = loans.reduce((sum, l) => sum + (Number(l.loanAmount) || 0), 0);

    return { total, pending, approved, disbursed, totalDisbursedAmount };
  }, [apps, loans]);

  // Filtered applications
  const filteredApps = useMemo(() => {
    return apps.filter((a) => {
      const matchSearch = 
        !search ||
        (a.applicantName && a.applicantName.toLowerCase().includes(search.toLowerCase())) ||
        (a.email && a.email.toLowerCase().includes(search.toLowerCase())) ||
        (a.phone && a.phone.includes(search));

      const matchStatus = 
        statusFilter === 'ALL' ||
        (statusFilter === 'WAITING' && (a.status === 'waiting_review' || a.stage === 'selfie' || a.stage === 'review')) ||
        (statusFilter === 'APPROVED' && a.status === 'approved') ||
        (statusFilter === 'DISBURSED' && a.status === 'disbursed') ||
        (statusFilter === 'REJECTED' && a.status === 'rejected');

      return matchSearch && matchStatus;
    });
  }, [apps, search, statusFilter]);

  // Filtered loans
  const filteredLoans = useMemo(() => {
    return loans.filter((l) => {
      return !search ||
        (l.borrowerName && l.borrowerName.toLowerCase().includes(search.toLowerCase())) ||
        (l.email && l.email.toLowerCase().includes(search.toLowerCase())) ||
        (l.bankName && l.bankName.toLowerCase().includes(search.toLowerCase()));
    });
  }, [loans, search]);

  // Filtered customers
  const filteredCustomers = useMemo(() => {
    return customers.filter((c) => {
      return !search ||
        (c.name && c.name.toLowerCase().includes(search.toLowerCase())) ||
        (c.email && c.email.toLowerCase().includes(search.toLowerCase())) ||
        (c.phone && c.phone.includes(search));
    });
  }, [customers, search]);

  // Reset pagination when active tab or filters change
  useEffect(() => {
    setPage(1);
  }, [activeTab, search, statusFilter]);

  // Paginated slices (10 per page)
  const paginatedApps = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filteredApps.slice(start, start + PAGE_SIZE);
  }, [filteredApps, page]);

  const paginatedLoans = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filteredLoans.slice(start, start + PAGE_SIZE);
  }, [filteredLoans, page]);

  const paginatedCustomers = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filteredCustomers.slice(start, start + PAGE_SIZE);
  }, [filteredCustomers, page]);

  return (
    <div className="space-y-6">
      {/* Header & Refresh */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-[#EAF2FB] text-[#123B6D]">
              Underwriting Dashboard
            </span>
            <span className="text-xs text-[#667085] font-medium">ROLE-BASED ACCESS CONTROL (RBAC)</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#172033]">
            Loan Operations & Underwriting
          </h1>
          <p className="text-xs sm:text-sm text-[#667085]">
            Review loan applications, inspect algorithmic credit decisions, and monitor active capital disbursement.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="secondary" onClick={fetchData} className="text-xs font-semibold h-9 px-3.5">
            <RefreshCw className={`w-3.5 h-3.5 mr-1.5 text-[#123B6D] ${loading ? 'animate-spin' : ''}`} />
            Refresh Data
          </Button>
        </div>
      </div>

      {/* KPI Metric Summary Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Total Pipeline"
          value={stats.total}
          subtitle="All applicant submissions"
          icon={Users}
          badge="Total"
        />
        <MetricCard
          title="Underwriting Queue"
          value={stats.pending}
          subtitle="Requires officer inspection"
          icon={Clock}
          badge="Pending"
        />
        <MetricCard
          title="Approved Sanctions"
          value={stats.approved}
          subtitle="Awaiting disbursement"
          icon={CheckCircle2}
          badge="Approved"
        />
        <MetricCard
          title="Disbursed Capital"
          value={`₹${stats.totalDisbursedAmount.toLocaleString('en-IN')}`}
          subtitle={`${stats.disbursed} active loan accounts`}
          icon={IndianRupee}
          badge="Active"
        />
      </div>

      {/* Section Navigation Tabs */}
      <div className="flex border-b border-[#E4E7EC] gap-2">
        <button
          onClick={() => { setActiveTab('pipeline'); setSearch(''); }}
          className={`pb-3 px-3 text-xs sm:text-sm font-semibold flex items-center gap-2 border-b-2 transition-all ${
            activeTab === 'pipeline'
              ? 'border-[#123B6D] text-[#123B6D]'
              : 'border-transparent text-[#667085] hover:text-[#172033]'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Application Pipeline ({apps.length})</span>
        </button>

        <button
          onClick={() => { setActiveTab('loans'); setSearch(''); }}
          className={`pb-3 px-3 text-xs sm:text-sm font-semibold flex items-center gap-2 border-b-2 transition-all ${
            activeTab === 'loans'
              ? 'border-[#123B6D] text-[#123B6D]'
              : 'border-transparent text-[#667085] hover:text-[#172033]'
          }`}
        >
          <CreditCard className="w-4 h-4" />
          <span>Active Loans ({loans.length})</span>
        </button>

        <button
          onClick={() => { setActiveTab('customers'); setSearch(''); }}
          className={`pb-3 px-3 text-xs sm:text-sm font-semibold flex items-center gap-2 border-b-2 transition-all ${
            activeTab === 'customers'
              ? 'border-[#123B6D] text-[#123B6D]'
              : 'border-transparent text-[#667085] hover:text-[#172033]'
          }`}
        >
          <UserCheck className="w-4 h-4" />
          <span>Registered Customers ({customers.length})</span>
        </button>
      </div>

      {/* Main Tab Content */}
      <Card className="overflow-hidden border border-[#E4E7EC] shadow-xs p-0 sm:p-0">
        {/* Table Toolbar */}
        <div className="p-4 border-b border-[#E4E7EC] bg-[#F8FAFC] flex flex-col md:flex-row md:items-center justify-between gap-3">
          
          {/* Status filter (only on pipeline tab) */}
          {activeTab === 'pipeline' ? (
            <div className="flex flex-wrap gap-1 bg-white p-1 rounded-md border border-[#D0D5DD]">
              {[
                { key: 'ALL', label: 'All' },
                { key: 'WAITING', label: 'Needs Review' },
                { key: 'APPROVED', label: 'Approved' },
                { key: 'DISBURSED', label: 'Disbursed' },
                { key: 'REJECTED', label: 'Rejected' },
              ].map((f) => (
                <button
                  key={f.key}
                  onClick={() => setStatusFilter(f.key)}
                  className={`px-3 py-1 rounded text-xs font-semibold transition-all ${
                    statusFilter === f.key
                      ? 'bg-[#123B6D] text-white shadow-xs'
                      : 'text-[#667085] hover:text-[#172033] hover:bg-[#F2F4F7]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          ) : (
            <div className="text-xs font-semibold text-[#344054]">
              {activeTab === 'loans' ? 'Portfolio Registry' : 'Customer Account Roster'}
            </div>
          )}

          {/* Search Input */}
          <div className="relative min-w-[260px]">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#98A2B3] pointer-events-none" />
            <input
              type="text"
              placeholder={
                activeTab === 'pipeline' ? 'Search applicant, email, phone...' :
                activeTab === 'loans' ? 'Search borrower, email, bank...' :
                'Search customer name, email, phone...'
              }
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-3.5 py-2 rounded-md border border-[#D0D5DD] bg-white text-xs text-[#172033] placeholder:text-[#98A2B3] focus:outline-none focus:border-[#123B6D] focus:ring-1 focus:ring-[#123B6D]"
            />
          </div>
        </div>

        {/* Tab 1: Application Pipeline */}
        {activeTab === 'pipeline' && (
          loading ? (
            <div className="p-16 text-center text-[#667085] text-xs font-mono flex flex-col items-center justify-center">
              <RefreshCw className="w-6 h-6 animate-spin text-[#123B6D] mb-2" />
              Loading loan applications pipeline…
            </div>
          ) : filteredApps.length === 0 ? (
            <div className="p-16 text-center text-[#667085] text-xs flex flex-col items-center justify-center">
              <Users className="w-8 h-8 opacity-40 mb-2 text-[#98A2B3]" />
              <p className="font-semibold text-[#172033] mb-0.5 text-sm">No applications found</p>
              <p className="text-xs text-[#667085]">Try modifying your search or status filter.</p>
            </div>
          ) : (
            <div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E4E7EC] bg-[#F8FAFC] text-[11px] font-semibold uppercase tracking-wider text-[#667085]">
                      <th className="px-5 py-3">Applicant Name</th>
                      <th className="px-5 py-3">Requested Amount</th>
                      <th className="px-5 py-3">Tenure</th>
                      <th className="px-5 py-3">Current Step</th>
                      <th className="px-5 py-3">Status</th>
                      <th className="px-5 py-3">Submission Date</th>
                      <th className="px-5 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E4E7EC]">
                    {paginatedApps.map((a) => (
                      <tr key={a.id} className="hover:bg-[#F8FAFC] transition-colors">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded bg-[#EAF2FB] text-[#123B6D] flex items-center justify-center font-bold text-xs shrink-0 border border-[#C7DDF3]">
                              {a.applicantName ? a.applicantName.charAt(0).toUpperCase() : 'U'}
                            </div>
                            <div className="min-w-0">
                              <p className="font-semibold text-[#172033] truncate">
                                {a.applicantName || 'Anonymous Applicant'}
                              </p>
                              <p className="text-[11px] text-[#667085] font-mono truncate max-w-[170px]">
                                {a.email || a.phone}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-3.5 font-mono font-bold text-[#172033] tabular text-xs">
                          {a.loanAmountRequested 
                            ? `₹${Number(a.loanAmountRequested).toLocaleString('en-IN')}` 
                            : '—'}
                        </td>

                        <td className="px-5 py-3.5 text-[#344054]">
                          {a.tenure ? `${a.tenure} Mo` : '—'}
                        </td>

                        <td className="px-5 py-3.5">
                          <span className="text-[11px] font-medium text-[#344054] bg-[#F2F4F7] px-2 py-0.5 rounded border border-[#E4E7EC]">
                            {STAGE_LABELS[a.stage] || a.stage}
                          </span>
                        </td>

                        <td className="px-5 py-3.5">
                          <StageBadge status={a.status} />
                        </td>

                        <td className="px-5 py-3.5 text-[#667085] text-xs font-mono">
                          {a.submittedAt ? new Date(a.submittedAt).toLocaleDateString('en-IN', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric'
                          }) : '—'}
                        </td>

                        <td className="px-5 py-3.5 text-right">
                          <Link 
                            to={`/admin/applications/${a.id}`} 
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-[#123B6D] hover:bg-[#0B2748] text-white text-xs font-semibold shadow-xs transition-colors"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Review</span>
                            <ArrowUpRight className="w-3 h-3 ml-0.5 opacity-80" />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Pagination
                currentPage={page}
                totalItems={filteredApps.length}
                pageSize={PAGE_SIZE}
                onPageChange={setPage}
                label="applications"
              />
            </div>
          )
        )}

        {/* Tab 2: Active Loans Portfolio */}
        {activeTab === 'loans' && (
          loading ? (
            <div className="p-16 text-center text-[#667085] text-xs font-mono flex flex-col items-center justify-center">
              <RefreshCw className="w-6 h-6 animate-spin text-[#123B6D] mb-2" />
              Loading active loans…
            </div>
          ) : filteredLoans.length === 0 ? (
            <div className="p-16 text-center text-[#667085] text-xs flex flex-col items-center justify-center">
              <CreditCard className="w-8 h-8 opacity-40 mb-2 text-[#98A2B3]" />
              <p className="font-semibold text-[#172033] mb-0.5 text-sm">No loans recorded yet</p>
              <p className="text-xs text-[#667085]">Approved and disbursed loans will appear in this book.</p>
            </div>
          ) : (
            <div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E4E7EC] bg-[#F8FAFC] text-[11px] font-semibold uppercase tracking-wider text-[#667085]">
                      <th className="px-5 py-3">Borrower</th>
                      <th className="px-5 py-3">Loan Amount</th>
                      <th className="px-5 py-3">Tenure / Rate</th>
                      <th className="px-5 py-3">Monthly EMI</th>
                      <th className="px-5 py-3">Disbursement Bank</th>
                      <th className="px-5 py-3">Status</th>
                      <th className="px-5 py-3 text-right">Dossier</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E4E7EC]">
                    {paginatedLoans.map((l) => (
                      <tr key={l.applicationId} className="hover:bg-[#F8FAFC] transition-colors">
                        <td className="px-5 py-3.5">
                          <div className="font-semibold text-[#172033]">{l.borrowerName}</div>
                          <div className="text-[11px] text-[#667085] font-mono">{l.email || l.phone}</div>
                        </td>
                        <td className="px-5 py-3.5 font-mono font-bold text-[#15803D]">
                          ₹{Number(l.loanAmount).toLocaleString('en-IN')}
                        </td>
                        <td className="px-5 py-3.5 text-[#344054]">
                          {l.tenureMonths} Months @ {l.interestRate}% p.a.
                        </td>
                        <td className="px-5 py-3.5 font-mono font-semibold text-[#123B6D]">
                          ₹{Math.round(l.emi).toLocaleString('en-IN')} / mo
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="text-[#172033] font-medium">{l.bankName || 'Bank on file'}</div>
                          <div className="text-[11px] text-[#667085] font-mono">{l.accountNumber ? `••••${l.accountNumber.slice(-4)}` : '—'}</div>
                        </td>
                        <td className="px-5 py-3.5">
                          <StageBadge status={l.status} />
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <Link 
                            to={`/admin/applications/${l.applicationId}`} 
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-[#D0D5DD] hover:bg-[#F2F4F7] text-[#344054] text-xs font-semibold shadow-xs transition-colors"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>View</span>
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Pagination
                currentPage={page}
                totalItems={filteredLoans.length}
                pageSize={PAGE_SIZE}
                onPageChange={setPage}
                label="loans"
              />
            </div>
          )
        )}

        {/* Tab 3: Registered Customers */}
        {activeTab === 'customers' && (
          loading ? (
            <div className="p-16 text-center text-[#667085] text-xs font-mono flex flex-col items-center justify-center">
              <RefreshCw className="w-6 h-6 animate-spin text-[#123B6D] mb-2" />
              Loading customer accounts…
            </div>
          ) : filteredCustomers.length === 0 ? (
            <div className="p-16 text-center text-[#667085] text-xs flex flex-col items-center justify-center">
              <Users className="w-8 h-8 opacity-40 mb-2 text-[#98A2B3]" />
              <p className="font-semibold text-[#172033] mb-0.5 text-sm">No customers found</p>
              <p className="text-xs text-[#667085]">Registered customer accounts will appear here.</p>
            </div>
          ) : (
            <div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E4E7EC] bg-[#F8FAFC] text-[11px] font-semibold uppercase tracking-wider text-[#667085]">
                      <th className="px-5 py-3">Customer Name</th>
                      <th className="px-5 py-3">Contact Email</th>
                      <th className="px-5 py-3">Mobile Number</th>
                      <th className="px-5 py-3">Verification</th>
                      <th className="px-5 py-3">Applications</th>
                      <th className="px-5 py-3">Latest Status</th>
                      <th className="px-5 py-3">Joined Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E4E7EC]">
                    {paginatedCustomers.map((c) => (
                      <tr key={c.id} className="hover:bg-[#F8FAFC] transition-colors">
                        <td className="px-5 py-3.5 font-semibold text-[#172033]">
                          {c.name}
                        </td>
                        <td className="px-5 py-3.5 text-[#344054] font-mono">
                          {c.email || '—'}
                        </td>
                        <td className="px-5 py-3.5 text-[#344054] font-mono">
                          {c.phone ? `+91 ${c.phone}` : '—'}
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-1.5">
                            <span className={`w-2 h-2 rounded-full ${c.emailVerified ? 'bg-[#15803D]' : 'bg-[#D0D5DD]'}`} />
                            <span className="text-[11px] text-[#667085]">{c.emailVerified ? 'Email Verified' : 'Unverified'}</span>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-[#344054] font-semibold">
                          {c.totalApplications}
                        </td>
                        <td className="px-5 py-3.5">
                          <StageBadge status={c.latestStatus} />
                        </td>
                        <td className="px-5 py-3.5 text-[#667085] text-xs font-mono">
                          {c.registeredAt ? new Date(c.registeredAt).toLocaleDateString('en-IN') : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Pagination
                currentPage={page}
                totalItems={filteredCustomers.length}
                pageSize={PAGE_SIZE}
                onPageChange={setPage}
                label="customers"
              />
            </div>
          )
        )}
      </Card>
    </div>
  );
}
