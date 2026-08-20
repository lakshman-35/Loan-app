import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  ShieldCheck, 
  ArrowRight, 
  CheckCircle2, 
  Lock, 
  FileText, 
  FileCheck,
  UserCheck, 
  CreditCard, 
  ChevronDown, 
  ChevronUp, 
  Zap, 
  Building2, 
  Menu, 
  X, 
  HelpCircle, 
  GraduationCap, 
  ShoppingBag, 
  TrendingUp, 
  Wallet, 
  ScanFace, 
  Send,
  Scale,
  Award,
  PhoneCall,
  Mail,
  MapPin
} from 'lucide-react';

export default function Landing() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Interactive Loan Calculator State for Hero & Personal Loan section
  const [calcAmount, setCalcAmount] = useState(300000);
  const [calcTenure, setCalcTenure] = useState(24);

  // FAQ Accordion State
  const [openFaq, setOpenFaq] = useState(0);

  // Quick simulated EMI calculation
  const annualRate = calcTenure <= 12 ? 11.5 : calcTenure <= 24 ? 12.5 : 13.5;
  const monthlyRate = annualRate / 12 / 100;
  const emiVal = Math.round(
    (calcAmount * monthlyRate * Math.pow(1 + monthlyRate, calcTenure)) /
    (Math.pow(1 + monthlyRate, calcTenure) - 1)
  );
  const totalRepay = emiVal * calcTenure;
  const totalInterest = totalRepay - calcAmount;
  const processingFee = Math.round(calcAmount * 0.02);
  const gstFee = Math.round(processingFee * 0.18);
  const netDisburse = calcAmount - (processingFee + gstFee);

  function handleGetStarted() {
    if (user) {
      if (user.role === 'admin') {
        navigate('/admin/dashboard');
      } else {
        navigate('/customer/dashboard');
      }
    } else {
      navigate('/login');
    }
  }

  const faqs = [
    {
      q: 'How does the Ezfinanz digital loan application work?',
      a: 'The entire application is 100% online and paperless. You register with your contact details, verify via instant OTP, enter your basic KYC and financial details, select your preferred loan amount and tenure, complete a quick live facial selfie check, and submit. Once approved, funds are transferred electronically directly to your linked bank account.'
    },
    {
      q: 'What documents are required to apply for a personal loan?',
      a: 'Ezfinanz requires minimal digital documentation: a government-issued identity proof (Aadhaar Card, PAN Card, Passport, or Voter ID), residential address details, verified Indian bank account information (account number and IFSC), and a real-time front-facing camera portrait for biometric verification.'
    },
    {
      q: 'How is my loan eligibility and interest rate calculated?',
      a: 'Our automated credit underwriting engine analyzes multiple parameters in real-time, including your verifiable annual income, existing monthly debt obligations (DTI ratio), credit score (CIBIL rating), and requested loan amount. Interest rates are transparently computed starting from 11.5% p.a. based on your repayment tenure.'
    },
    {
      q: 'How long does loan review and fund disbursement take?',
      a: 'Automated credit eligibility is generated instantly. Underwriting officer reviews are typically completed within 15 to 30 minutes during standard business hours. Upon final sanction approval, funds are disbursed via IMPS/NEFT direct electronic transfer into your linked bank account.'
    },
    {
      q: 'Are my personal and financial details safe with Ezfinanz?',
      a: 'Yes, absolutely. Ezfinanz employs bank-grade 256-bit SSL encryption for all data in transit and at rest. We adhere strictly to Reserve Bank of India (RBI) digital lending guidelines, and your information is never shared with unauthorized third parties.'
    },
    {
      q: 'Can I choose my repayment tenure and monthly EMI?',
      a: 'Yes. You have the flexibility to select repayment tenures ranging from 6 to 36 months. Our digital loan customizer calculates your exact monthly EMI, total interest, and net disbursement upfront before you confirm your application.'
    }
  ];

  return (
    <div className="min-h-screen bg-[#F7F9FC] text-[#172033] flex flex-col selection:bg-[#123B6D] selection:text-white">
      
      {/* ========================================================================= */}
      {/* 1. NAVBAR */}
      {/* ========================================================================= */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-[#E4E7EC] shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-18 flex items-center justify-between">
          
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-3 group focus:outline-none">
            <div className="w-10 h-10 rounded-lg bg-[#123B6D] text-white flex items-center justify-center font-bold text-xl shadow-xs group-hover:bg-[#0B2748] transition-colors">
              E
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-lg sm:text-xl tracking-tight text-[#123B6D] leading-tight flex items-center gap-2">
                EZFINANZ
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-[#EAF2FB] text-[#123B6D] tracking-normal border border-[#C7DDF3]">
                  Lending
                </span>
              </span>
              <span className="text-[11px] text-[#667085] font-medium leading-none mt-0.5">
                Personal Loan Solutions
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-6 lg:gap-8 text-xs font-semibold text-[#475467]">
            <a href="#hero" className="hover:text-[#123B6D] transition-colors">Home</a>
            <a href="#products" className="hover:text-[#123B6D] transition-colors">Loan Products</a>
            <a href="#why-ezfinanz" className="hover:text-[#123B6D] transition-colors">Why Ezfinanz</a>
            <a href="#how-it-works" className="hover:text-[#123B6D] transition-colors">How It Works</a>
            <a href="#eligibility" className="hover:text-[#123B6D] transition-colors">Eligibility</a>
            <a href="#faq" className="hover:text-[#123B6D] transition-colors">FAQ</a>
          </nav>

          {/* Auth Controls */}
          <div className="hidden sm:flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-3">
                <Link
                  to={user.role === 'admin' ? '/admin/dashboard' : '/customer/dashboard'}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#123B6D] hover:bg-[#0E2E55] text-white text-xs font-semibold shadow-xs transition-all"
                >
                  <span>Go to Dashboard</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <button
                  onClick={logout}
                  className="px-3 py-2 rounded-md border border-[#D0D5DD] bg-white hover:bg-[#FEF2F2] hover:text-[#DC2626] text-[#475467] text-xs font-semibold transition-colors shadow-xs"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2.5">
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-md border border-[#D0D5DD] bg-white hover:bg-[#F9FAFB] text-[#344054] text-xs font-semibold transition-colors shadow-xs"
                >
                  Sign In
                </Link>
                <button
                  onClick={handleGetStarted}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#123B6D] hover:bg-[#0E2E55] text-white text-xs font-semibold shadow-xs transition-all"
                >
                  <span>Get Started</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-md border border-[#D0D5DD] bg-white text-[#344054] hover:bg-[#F9FAFB]"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Dropdown Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#E4E7EC] bg-white px-4 pt-3 pb-5 space-y-3 shadow-lg">
            <nav className="flex flex-col space-y-2 text-sm font-semibold text-[#344054]">
              <a 
                href="#hero" 
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-md hover:bg-[#F8FAFC] hover:text-[#123B6D]"
              >
                Home
              </a>
              <a 
                href="#products" 
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-md hover:bg-[#F8FAFC] hover:text-[#123B6D]"
              >
                Loan Products
              </a>
              <a 
                href="#why-ezfinanz" 
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-md hover:bg-[#F8FAFC] hover:text-[#123B6D]"
              >
                Why Ezfinanz
              </a>
              <a 
                href="#how-it-works" 
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-md hover:bg-[#F8FAFC] hover:text-[#123B6D]"
              >
                How It Works
              </a>
              <a 
                href="#eligibility" 
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-md hover:bg-[#F8FAFC] hover:text-[#123B6D]"
              >
                Eligibility & Docs
              </a>
              <a 
                href="#faq" 
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-md hover:bg-[#F8FAFC] hover:text-[#123B6D]"
              >
                FAQ
              </a>
            </nav>

            <div className="pt-3 border-t border-[#E4E7EC] flex flex-col gap-2">
              {user ? (
                <>
                  <Link
                    to={user.role === 'admin' ? '/admin/dashboard' : '/customer/dashboard'}
                    className="w-full py-2.5 rounded-md bg-[#123B6D] text-white text-center text-xs font-semibold shadow-xs"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Go to Dashboard
                  </Link>
                  <button
                    onClick={() => { logout(); setMobileMenuOpen(false); }}
                    className="w-full py-2 rounded-md border border-[#D0D5DD] text-[#DC2626] text-center text-xs font-semibold"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="w-full py-2.5 rounded-md border border-[#D0D5DD] bg-white text-center text-xs font-semibold text-[#344054]"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Sign In to Portal
                  </Link>
                  <button
                    onClick={() => { handleGetStarted(); setMobileMenuOpen(false); }}
                    className="w-full py-2.5 rounded-md bg-[#123B6D] text-white text-center text-xs font-semibold shadow-xs"
                  >
                    Get Started
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {/* ========================================================================= */}
      {/* 2. HERO SECTION */}
      {/* ========================================================================= */}
      <section id="hero" className="relative overflow-hidden bg-gradient-to-b from-[#F0F5FA] via-[#F8FAFC] to-[#F7F9FC] pt-12 pb-20 border-b border-[#E4E7EC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-6 text-left">
              {/* Trust Badge */}
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#EAF2FB] border border-[#C7DDF3] text-[#123B6D] text-xs font-semibold shadow-2xs">
                <ShieldCheck className="w-4 h-4 text-[#15803D]" />
                <span>Regulated NBFC Lending Partner · Instant Approvals</span>
              </div>

              {/* Main Headline */}
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#123B6D] leading-[1.15]">
                Simple, transparent financing for your financial goals.
              </h1>

              {/* Subtitle */}
              <p className="text-[#475467] text-sm sm:text-base leading-relaxed max-w-xl">
                Transform your personal aspirations with Ezfinanz's digital lending solutions. Enjoy instant paperless KYC verification, flexible tenures up to 36 months, and transparent EMI calculations with zero hidden charges.
              </p>

              {/* Value propositions */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#344054]">
                  <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0" />
                  <span>Up to ₹20 Lakhs</span>
                </div>
                <div className="flex items-center gap-2 text-xs font-semibold text-[#344054]">
                  <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0" />
                  <span>100% Digital Process</span>
                </div>
                <div className="flex items-center gap-2 text-xs font-semibold text-[#344054]">
                  <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0" />
                  <span>Direct Bank IMPS</span>
                </div>
              </div>

              {/* Hero Action Buttons */}
              <div className="pt-3 flex flex-wrap items-center gap-3.5">
                <button
                  onClick={handleGetStarted}
                  className="h-11 px-7 rounded-md bg-[#123B6D] hover:bg-[#0E2E55] text-white text-sm font-semibold shadow-xs inline-flex items-center gap-2 transition-all"
                >
                  <span>Get Started</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <a
                  href="#products"
                  className="h-11 px-6 rounded-md bg-white hover:bg-[#F9FAFB] text-[#344054] border border-[#D0D5DD] text-sm font-semibold shadow-xs inline-flex items-center gap-2 transition-colors"
                >
                  <span>Explore Loan Products</span>
                </a>
              </div>
            </div>

            {/* Right Interactive Hero Card: Live Quick Quotation Estimator */}
            <div className="lg:col-span-5">
              <div className="bg-[#0B2748] text-white rounded-xl p-6 sm:p-7 border border-[#1E3A8A]/50 shadow-xl relative overflow-hidden">
                {/* Accent glow overlay */}
                <div className="absolute top-0 right-0 w-48 h-48 bg-[#70D7CB]/10 rounded-full blur-2xl pointer-events-none" />

                <div className="flex items-center justify-between border-b border-white/15 pb-4 mb-5 relative z-10">
                  <div>
                    <span className="text-[10px] uppercase font-bold tracking-wider text-[#70D7CB] block">
                      Quick Loan Estimator
                    </span>
                    <h3 className="text-base font-bold text-white">Instant EMI Calculator</h3>
                  </div>
                  <span className="bg-white/10 text-slate-200 text-xs px-2.5 py-1 rounded border border-white/10 font-mono">
                    {annualRate}% p.a.
                  </span>
                </div>

                {/* Amount Slider */}
                <div className="space-y-4 relative z-10">
                  <div>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="text-slate-300">Loan Amount:</span>
                      <span className="font-bold text-white font-mono text-sm">
                        ₹{calcAmount.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={10000}
                      max={2000000}
                      step={10000}
                      value={calcAmount}
                      onChange={(e) => setCalcAmount(Number(e.target.value))}
                      className="w-full h-1.5 bg-white/20 rounded-lg appearance-none cursor-pointer accent-[#70D7CB]"
                    />
                    <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                      <span>₹10,000</span>
                      <span>₹20,00,000</span>
                    </div>
                  </div>

                  {/* Tenure Selection */}
                  <div>
                    <div className="flex justify-between text-xs mb-2">
                      <span className="text-slate-300">Repayment Tenure:</span>
                      <span className="font-bold text-[#70D7CB] font-mono">{calcTenure} Months</span>
                    </div>
                    <div className="grid grid-cols-5 gap-1.5">
                      {[6, 12, 18, 24, 36].map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setCalcTenure(t)}
                          className={`py-1.5 rounded text-xs font-semibold transition-all ${
                            calcTenure === t
                              ? 'bg-[#123B6D] text-white border border-[#70D7CB]'
                              : 'bg-white/10 text-slate-300 hover:bg-white/20'
                          }`}
                        >
                          {t}M
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Output Highlight Card */}
                  <div className="bg-white/10 rounded-lg p-4 border border-white/10 text-center mt-2">
                    <span className="text-[11px] uppercase tracking-wider text-slate-300 font-semibold block mb-0.5">
                      Estimated Monthly Installment (EMI)
                    </span>
                    <span className="text-2xl sm:text-3xl font-bold text-white font-mono block tabular">
                      ₹{emiVal.toLocaleString('en-IN')}
                      <span className="text-xs text-slate-300 font-normal"> / month</span>
                    </span>
                  </div>

                  {/* Net Summary Specs */}
                  <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                    <div className="bg-white/5 p-2 rounded border border-white/5">
                      <span className="text-slate-400 block text-[10px] uppercase">Net Disbursed</span>
                      <span className="font-bold text-slate-200 font-mono">₹{netDisburse.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="bg-white/5 p-2 rounded border border-white/5 text-right">
                      <span className="text-slate-400 block text-[10px] uppercase">Total Interest</span>
                      <span className="font-bold text-slate-200 font-mono">₹{totalInterest.toLocaleString('en-IN')}</span>
                    </div>
                  </div>

                  {/* CTA */}
                  <button
                    onClick={handleGetStarted}
                    className="w-full mt-2 h-10 rounded bg-[#70D7CB] hover:bg-[#5bc4b8] text-[#0B2748] text-xs font-bold shadow-xs transition-colors flex items-center justify-center gap-1.5"
                  >
                    <span>Apply for this Loan Plan</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 3. TRUST & KEY BENEFITS SECTION */}
      {/* ========================================================================= */}
      <section className="py-16 bg-white border-b border-[#E4E7EC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-[#123B6D] bg-[#EAF2FB] px-3 py-1 rounded-full border border-[#C7DDF3]">
              Trusted Digital Lending
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#172033] mt-3">
              Built for speed, transparency, and peace of mind
            </h2>
            <p className="text-xs sm:text-sm text-[#667085] mt-2">
              Experience modern digital financing designed to eliminate unnecessary paperwork and bureaucratic delays.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {[
              {
                icon: <FileText className="w-5 h-5 text-[#123B6D]" />,
                title: 'Minimal Documentation',
                desc: 'Digital verification with Aadhaar and PAN credentials without physical documentation.'
              },
              {
                icon: <Zap className="w-5 h-5 text-[#123B6D]" />,
                title: '100% Paperless Journey',
                desc: 'Instant online KYC, real-time credit underwriting checks, and digital agreement signing.'
              },
              {
                icon: <CreditCard className="w-5 h-5 text-[#123B6D]" />,
                title: 'Flexible Repayment',
                desc: 'Customizable tenures from 6 to 36 months structured to match your monthly budget.'
              },
              {
                icon: <Scale className="w-5 h-5 text-[#123B6D]" />,
                title: 'Transparent Terms',
                desc: 'Clear disclosure of APR, processing fees, and GST with zero hidden conditions.'
              },
              {
                icon: <Lock className="w-5 h-5 text-[#123B6D]" />,
                title: 'Enterprise Security',
                desc: 'Bank-grade 256-bit SSL encryption adhering to RBI compliance and data security guidelines.'
              }
            ].map((benefit, idx) => (
              <div 
                key={idx} 
                className="bg-[#F8FAFC] border border-[#E4E7EC] hover:border-[#CBD5E1] rounded-lg p-5 transition-all shadow-xs flex flex-col justify-between text-left"
              >
                <div>
                  <div className="w-10 h-10 rounded-md bg-[#EAF2FB] border border-[#C7DDF3] flex items-center justify-center mb-3.5">
                    {benefit.icon}
                  </div>
                  <h3 className="text-sm font-bold text-[#172033] mb-1.5">{benefit.title}</h3>
                  <p className="text-xs text-[#667085] leading-relaxed">{benefit.desc}</p>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* ========================================================================= */}
      {/* 4. LOAN PRODUCTS SECTION */}
      {/* ========================================================================= */}
      <section id="products" className="py-16 sm:py-20 bg-[#F7F9FC] border-b border-[#E4E7EC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-[#123B6D] bg-[#EAF2FB] px-3 py-1 rounded-full border border-[#C7DDF3]">
              Financing Portfolio
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#172033] mt-3">
              Versatile loan solutions for every financial requirement
            </h2>
            <p className="text-xs sm:text-sm text-[#667085] mt-2">
              Explore verified financing products backed by our institutional NBFC lending network.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: <Wallet className="w-6 h-6 text-[#123B6D]" />,
                name: 'Personal Loans',
                tag: 'Popular',
                desc: 'Unsecured personal funding for medical, travel, wedding, lifestyle, or debt consolidation expenses.',
                benefit: 'Up to ₹20 Lakhs · Tenures up to 36 Mos',
                highlight: 'Instant eligibility calculation'
              },
              {
                icon: <ShoppingBag className="w-6 h-6 text-[#0F766E]" />,
                name: 'Consumer Loans',
                tag: 'Everyday',
                desc: 'Point-of-sale financing for electronics, consumer durables, gadgets, furniture, and wellness packages.',
                benefit: 'Flexible EMIs · Merchant integration',
                highlight: 'Quick store & online checkouts'
              },
              {
                icon: <GraduationCap className="w-6 h-6 text-[#B45309]" />,
                name: 'Education Loans',
                tag: 'Students & Pros',
                desc: 'Financing for university tuition, skill certifications, career development, and student accommodation.',
                benefit: 'Study-now, pay-later support',
                highlight: 'Covers courses & learning resources'
              },
              {
                icon: <TrendingUp className="w-6 h-6 text-[#1E40AF]" />,
                name: 'Loans Against Security',
                tag: 'Asset-Backed',
                desc: 'Access liquid capital against existing investments like mutual funds, shares, and bonds without liquidating.',
                benefit: 'Retain portfolio ownership',
                highlight: 'Higher limits with lower interest rates'
              }
            ].map((p, i) => (
              <div 
                key={i} 
                className="bg-white border border-[#E4E7EC] hover:border-[#123B6D]/40 rounded-lg p-6 flex flex-col justify-between shadow-xs transition-all hover:shadow-md text-left"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 rounded-lg bg-[#F8FAFC] border border-[#E4E7EC] flex items-center justify-center">
                      {p.icon}
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#F1F5F9] text-[#475467]">
                      {p.tag}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-[#172033] mb-1.5">{p.name}</h3>
                  <p className="text-xs text-[#667085] leading-relaxed mb-4">{p.desc}</p>
                  
                  <div className="bg-[#F8FAFC] p-2.5 rounded border border-[#E4E7EC] text-xs space-y-1 mb-6">
                    <p className="font-semibold text-[#172033]">{p.benefit}</p>
                    <p className="text-[11px] text-[#667085]">{p.highlight}</p>
                  </div>
                </div>

                <button
                  onClick={handleGetStarted}
                  className="w-full py-2.5 rounded-md border border-[#D0D5DD] hover:border-[#123B6D] hover:bg-[#123B6D] hover:text-white text-[#344054] text-xs font-semibold transition-all flex items-center justify-center gap-1.5"
                >
                  <span>Apply Now</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* ========================================================================= */}
      {/* 5. PERSONAL LOAN SHOWCASE HIGHLIGHT */}
      {/* ========================================================================= */}
      <section className="py-16 sm:py-20 bg-white border-b border-[#E4E7EC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="bg-[#0B2748] text-white rounded-2xl p-8 sm:p-12 border border-[#1E3A8A]/40 shadow-xl overflow-hidden relative">
            <div className="grid lg:grid-cols-12 gap-8 items-center">
              
              <div className="lg:col-span-7 space-y-5 text-left">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#123B6D] text-[#70D7CB] text-xs font-mono border border-white/10">
                  <Award className="w-3.5 h-3.5" />
                  <span>Flagship Lending Product</span>
                </div>

                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white leading-tight">
                  Ezfinanz Personal Loan Details & Sanction Parameters
                </h2>

                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  Our personal loan is structured to provide emergency and aspirational liquidity with straightforward eligibility metrics, fixed predictable EMIs, and rapid electronic disbursement.
                </p>

                {/* Technical Parameters Matrix */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                  <div className="bg-white/10 p-3 rounded-lg border border-white/10">
                    <span className="text-[10px] text-slate-300 uppercase font-semibold block">Loan Limit</span>
                    <span className="text-sm sm:text-base font-bold text-white font-mono">₹10K – ₹20L</span>
                  </div>

                  <div className="bg-white/10 p-3 rounded-lg border border-white/10">
                    <span className="text-[10px] text-slate-300 uppercase font-semibold block">Tenures</span>
                    <span className="text-sm sm:text-base font-bold text-white">6 – 36 Months</span>
                  </div>

                  <div className="bg-white/10 p-3 rounded-lg border border-white/10">
                    <span className="text-[10px] text-slate-300 uppercase font-semibold block">Interest Rate</span>
                    <span className="text-sm sm:text-base font-bold text-[#70D7CB]">From 11.5% p.a.</span>
                  </div>

                  <div className="bg-white/10 p-3 rounded-lg border border-white/10">
                    <span className="text-[10px] text-slate-300 uppercase font-semibold block">Processing Fee</span>
                    <span className="text-sm sm:text-base font-bold text-white font-mono">2.0% + GST</span>
                  </div>

                  <div className="bg-white/10 p-3 rounded-lg border border-white/10">
                    <span className="text-[10px] text-slate-300 uppercase font-semibold block">Disbursal Mode</span>
                    <span className="text-sm sm:text-base font-bold text-white">Direct IMPS</span>
                  </div>

                  <div className="bg-white/10 p-3 rounded-lg border border-white/10">
                    <span className="text-[10px] text-slate-300 uppercase font-semibold block">Documentation</span>
                    <span className="text-sm sm:text-base font-bold text-[#70D7CB]">100% Paperless</span>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    onClick={handleGetStarted}
                    className="h-11 px-7 rounded-md bg-[#70D7CB] hover:bg-[#5bc4b8] text-[#0B2748] text-xs sm:text-sm font-bold shadow-xs inline-flex items-center gap-2 transition-colors"
                  >
                    <span>Check Your Personal Loan Limit</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Right Illustration Card */}
              <div className="lg:col-span-5 bg-white/10 rounded-xl p-6 border border-white/15 space-y-4 text-left">
                <h3 className="text-sm font-bold uppercase tracking-wider text-white border-b border-white/10 pb-2 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#70D7CB]" />
                  <span>Sanction Process Safeguards</span>
                </h3>

                <div className="space-y-3 text-xs text-slate-200">
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#70D7CB] shrink-0 mt-0.5" />
                    <p><strong className="text-white">Fair Underwriting:</strong> Algorithmic DTI evaluation ensures repayments remain well within your monthly budget.</p>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#70D7CB] shrink-0 mt-0.5" />
                    <p><strong className="text-white">Zero Hidden Foreclosure Fees:</strong> Pre-disbursement transparency with full disclosure on terms.</p>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#70D7CB] shrink-0 mt-0.5" />
                    <p><strong className="text-white">Live Liveness Biometrics:</strong> Browser-based face verification prevents identity fraud.</p>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#70D7CB] shrink-0 mt-0.5" />
                    <p><strong className="text-white">Institutional NBFC Backing:</strong> Regulated by Indian lending frameworks for customer protection.</p>
                  </div>
                </div>
              </div>

            </div>
          </div>

        </div>
      </section>

      {/* ========================================================================= */}
      {/* 6. WHY CHOOSE EZFINANZ */}
      {/* ========================================================================= */}
      <section id="why-ezfinanz" className="py-16 sm:py-20 bg-[#F7F9FC] border-b border-[#E4E7EC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-[#123B6D] bg-[#EAF2FB] px-3 py-1 rounded-full border border-[#C7DDF3]">
              The Ezfinanz Advantage
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#172033] mt-3">
              Why thousands of borrowers choose Ezfinanz
            </h2>
            <p className="text-xs sm:text-sm text-[#667085] mt-2">
              We leverage intelligent underwriting automation to deliver faster approvals with institutional security.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: <Zap className="w-5 h-5 text-[#123B6D]" />,
                title: 'Real-Time Underwriting Engine',
                desc: 'Automated credit score and DTI assessment generates instant pre-approval offers without days of manual queuing.'
              },
              {
                icon: <Scale className="w-5 h-5 text-[#123B6D]" />,
                title: 'Upfront Fee Transparency',
                desc: 'Know exactly what you pay. Processing charges, GST, and net disbursement amounts are detailed prior to agreement.'
              },
              {
                icon: <Building2 className="w-5 h-5 text-[#123B6D]" />,
                title: 'Regulated Lending Compliance',
                desc: 'Strict adherence to Reserve Bank of India (RBI) digital lending guidelines ensures safety, fairness, and ethical recovery.'
              },
              {
                icon: <Send className="w-5 h-5 text-[#123B6D]" />,
                title: 'Instant IMPS Electronic Transfer',
                desc: 'Approved loan amounts are disbursed electronically straight to your linked savings or salary bank account.'
              },
              {
                icon: <ScanFace className="w-5 h-5 text-[#123B6D]" />,
                title: 'In-Browser Biometric Security',
                desc: 'Live face liveness check verifies your identity against your government ID proof, eliminating impersonation risks.'
              },
              {
                icon: <PhoneCall className="w-5 h-5 text-[#123B6D]" />,
                title: 'Dedicated Customer Support',
                desc: 'Access loan records, statement summaries, and repayment schedules anytime with responsive underwriting support.'
              }
            ].map((card, i) => (
              <div 
                key={i} 
                className="bg-white border border-[#E4E7EC] hover:border-[#123B6D]/40 rounded-lg p-6 shadow-xs text-left transition-all"
              >
                <div className="w-10 h-10 rounded-md bg-[#EAF2FB] border border-[#C7DDF3] flex items-center justify-center mb-4">
                  {card.icon}
                </div>
                <h3 className="text-sm sm:text-base font-bold text-[#172033] mb-2">{card.title}</h3>
                <p className="text-xs text-[#667085] leading-relaxed">{card.desc}</p>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* ========================================================================= */}
      {/* 7. HOW IT WORKS (9 Verified Steps Matching Implemented Flow) */}
      {/* ========================================================================= */}
      <section id="how-it-works" className="py-16 sm:py-20 bg-white border-b border-[#E4E7EC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-[#123B6D] bg-[#EAF2FB] px-3 py-1 rounded-full border border-[#C7DDF3]">
              Application Roadmap
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#172033] mt-3">
              How the loan application process works
            </h2>
            <p className="text-xs sm:text-sm text-[#667085] mt-2">
              Our streamlined 9-step digital journey takes you from registration to disbursement in minutes.
            </p>
          </div>

          {/* 9-step visual grid */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              {
                step: '01',
                title: 'Create Account',
                desc: 'Sign up securely with your email address or mobile number on our portal.'
              },
              {
                step: '02',
                title: 'Verify Identity OTP',
                desc: 'Authenticate your contact channels via simulated real-time 6-digit OTP codes.'
              },
              {
                step: '03',
                title: 'Complete KYC',
                desc: 'Provide your full legal name, residential address, and Aadhaar or PAN ID number.'
              },
              {
                step: '04',
                title: 'Credit Underwriting',
                desc: 'System assesses income, existing debts, and bureau score to calculate approved limit.'
              },
              {
                step: '05',
                title: 'Customize Loan & EMI',
                desc: 'Choose your desired loan principal and preferred tenure (6, 12, 18, 24, or 36 months).'
              },
              {
                step: '06',
                title: 'Link Bank Account',
                desc: 'Enter verified account number and IFSC code for electronic IMPS loan disbursement.'
              },
              {
                step: '07',
                title: 'Sanction Declaration',
                desc: 'Review and accept statutory lending terms and credit bureau authorization.'
              },
              {
                step: '08',
                title: 'Biometric Face Check',
                desc: 'Capture a live selfie portrait for underwriter biometric liveness verification.'
              },
              {
                step: '09',
                title: 'Approval & Disbursement',
                desc: 'Underwriter inspects dossier and releases net sanctioned funds to your bank account.'
              }
            ].map((s, idx) => (
              <div 
                key={idx}
                className="bg-[#F8FAFC] border border-[#E4E7EC] rounded-lg p-5 text-left relative shadow-xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-mono font-bold text-[#123B6D] bg-[#EAF2FB] px-2.5 py-1 rounded border border-[#C7DDF3]">
                      Step {s.step}
                    </span>
                    <span className="w-2 h-2 rounded-full bg-[#15803D]" />
                  </div>
                  <h3 className="text-sm font-bold text-[#172033] mb-1.5">{s.title}</h3>
                  <p className="text-xs text-[#667085] leading-relaxed">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-10 text-center">
            <button
              onClick={handleGetStarted}
              className="h-11 px-7 rounded-md bg-[#123B6D] hover:bg-[#0E2E55] text-white text-xs sm:text-sm font-semibold shadow-xs inline-flex items-center gap-2 transition-all"
            >
              <span>Start Your Application Now</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

        </div>
      </section>

      {/* ========================================================================= */}
      {/* 8. ELIGIBILITY & DOCUMENTATION */}
      {/* ========================================================================= */}
      <section id="eligibility" className="py-16 sm:py-20 bg-[#F7F9FC] border-b border-[#E4E7EC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-[#123B6D] bg-[#EAF2FB] px-3 py-1 rounded-full border border-[#C7DDF3]">
              Requirements Checklist
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#172033] mt-3">
              Eligibility & Required Documents
            </h2>
            <p className="text-xs sm:text-sm text-[#667085] mt-2">
              Simple criteria to ensure quick approval and compliance with NBFC lending guidelines.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 items-stretch">
            
            {/* Eligibility Card */}
            <div className="bg-white rounded-lg border border-[#E4E7EC] p-6 sm:p-8 shadow-xs text-left flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2.5 mb-4 border-b border-[#E4E7EC] pb-3">
                  <div className="w-9 h-9 rounded bg-[#EAF2FB] text-[#123B6D] flex items-center justify-center font-bold">
                    <UserCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-[#172033]">Eligibility Criteria</h3>
                    <span className="text-xs text-[#667085]">Basic applicant qualification standards</span>
                  </div>
                </div>

                <ul className="space-y-3.5 text-xs text-[#475467]">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-[#172033] block">Age Requirement:</strong>
                      <span>Applicant must be at least 18 years of age (up to 60 years).</span>
                    </div>
                  </li>

                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-[#172033] block">Citizenship:</strong>
                      <span>Must be a resident citizen of India.</span>
                    </div>
                  </li>

                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-[#172033] block">Employment & Income:</strong>
                      <span>Salaried or self-employed individuals with minimum verifiable annual income of ₹10,000+.</span>
                    </div>
                  </li>

                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-[#172033] block">Credit History:</strong>
                      <span>Valid credit bureau score (CIBIL scale 300 to 900) with satisfactory repayment history.</span>
                    </div>
                  </li>

                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-[#172033] block">Debt-to-Income (DTI):</strong>
                      <span>Ongoing monthly debts within reasonable threshold (&lt;45%) of gross income.</span>
                    </div>
                  </li>
                </ul>
              </div>
            </div>

            {/* Documentation Card */}
            <div className="bg-white rounded-lg border border-[#E4E7EC] p-6 sm:p-8 shadow-xs text-left flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2.5 mb-4 border-b border-[#E4E7EC] pb-3">
                  <div className="w-9 h-9 rounded bg-[#EAF2FB] text-[#123B6D] flex items-center justify-center font-bold">
                    <FileCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-[#172033]">Required Documents</h3>
                    <span className="text-xs text-[#667085]">Minimal digital identification details</span>
                  </div>
                </div>

                <ul className="space-y-3.5 text-xs text-[#475467]">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#123B6D] shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-[#172033] block">Identity Proof:</strong>
                      <span>Valid Aadhaar Card (12 numeric digits), PAN Card (10 alphanumeric), Passport, or Voter ID.</span>
                    </div>
                  </li>

                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#123B6D] shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-[#172033] block">Residential Address:</strong>
                      <span>Complete permanent residential address with City, State, and PIN code.</span>
                    </div>
                  </li>

                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#123B6D] shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-[#172033] block">Disbursement Bank Details:</strong>
                      <span>Active Indian bank account number and valid 11-digit IFSC code.</span>
                    </div>
                  </li>

                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#123B6D] shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-[#172033] block">Live Facial Liveness Check:</strong>
                      <span>Webcam or mobile camera access for a real-time front-facing portrait.</span>
                    </div>
                  </li>

                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#123B6D] shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-[#172033] block">Active Mobile & Email:</strong>
                      <span>For instant OTP identity validation and electronic transaction notifications.</span>
                    </div>
                  </li>
                </ul>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* ========================================================================= */}
      {/* 9. FAQ SECTION */}
      {/* ========================================================================= */}
      <section id="faq" className="py-16 sm:py-20 bg-white border-b border-[#E4E7EC]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-[#123B6D] bg-[#EAF2FB] px-3 py-1 rounded-full border border-[#C7DDF3]">
              Common Queries
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#172033] mt-3">
              Frequently Asked Questions
            </h2>
            <p className="text-xs sm:text-sm text-[#667085] mt-2">
              Get clear answers to common questions regarding Ezfinanz loan applications and repayment.
            </p>
          </div>

          <div className="space-y-3 text-left">
            {faqs.map((faq, index) => {
              const isOpen = openFaq === index;
              return (
                <div 
                  key={index} 
                  className="border border-[#E4E7EC] rounded-lg overflow-hidden transition-all shadow-2xs"
                >
                  <button
                    onClick={() => setOpenFaq(isOpen ? -1 : index)}
                    className="w-full p-4 sm:p-5 flex items-center justify-between text-left font-semibold text-xs sm:text-sm text-[#172033] bg-[#F8FAFC] hover:bg-[#F0F5FA] transition-colors"
                  >
                    <span className="pr-4">{faq.q}</span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-[#123B6D] shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-[#667085] shrink-0" />
                    )}
                  </button>

                  {isOpen && (
                    <div className="p-4 sm:p-5 bg-white text-xs sm:text-sm text-[#475467] leading-relaxed border-t border-[#E4E7EC]">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* ========================================================================= */}
      {/* 10. FINAL CALL TO ACTION */}
      {/* ========================================================================= */}
      <section className="py-16 sm:py-20 bg-gradient-to-r from-[#0B2748] via-[#123B6D] to-[#0E2E55] text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          
          <span className="inline-block px-3 py-1 rounded-full text-xs font-mono font-semibold uppercase tracking-wider bg-white/10 text-[#70D7CB] border border-white/15">
            Fast Digital Origination
          </span>

          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white leading-tight">
            Ready to get started?
          </h2>

          <p className="text-xs sm:text-sm text-slate-300 max-w-xl mx-auto leading-relaxed">
            Apply for personal financing in under 5 minutes with paperless verification, fair underwriting, and direct electronic bank disbursement.
          </p>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-3.5">
            <button
              onClick={handleGetStarted}
              className="h-11 px-8 rounded-md bg-[#70D7CB] hover:bg-[#5bc4b8] text-[#0B2748] text-sm font-bold shadow-md transition-all inline-flex items-center gap-2"
            >
              <span>Get Started</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <a
              href="#faq"
              className="h-11 px-6 rounded-md bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs sm:text-sm font-semibold shadow-xs inline-flex items-center gap-1.5 transition-colors"
            >
              <HelpCircle className="w-4 h-4" />
              <span>Have Questions?</span>
            </a>
          </div>

          <div className="pt-4 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-300">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#70D7CB]" />
              <span>256-Bit SSL Encryption</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#70D7CB]" />
              <span>RBI Regulated NBFC Partner</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-[#70D7CB]" />
              <span>Instant Digital Decision</span>
            </div>
          </div>

        </div>
      </section>

      {/* ========================================================================= */}
      {/* 11. INSTITUTIONAL FOOTER */}
      {/* ========================================================================= */}
      <footer className="mt-auto bg-[#091E36] text-white pt-12 pb-8 border-t border-[#1E3A8A]/40 text-left text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 pb-10 border-b border-white/10">
            
            {/* Brand column */}
            <div className="lg:col-span-2 space-y-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded bg-[#123B6D] text-white flex items-center justify-center font-bold text-base border border-white/20">
                  E
                </div>
                <span className="font-bold text-base tracking-tight text-white">
                  EZFINANZ Lending
                </span>
              </div>
              <p className="text-slate-400 text-xs leading-relaxed max-w-sm">
                Ezfinanz is a digital lending platform affiliated with RBI-registered NBFC partner Sai Roshni Capital Pvt Ltd, offering transparent personal, consumer, and education loan solutions.
              </p>
              <div className="flex items-center gap-2 text-[11px] text-[#70D7CB] pt-1">
                <ShieldCheck className="w-4 h-4" />
                <span>Compliant with RBI Fair Practices Code</span>
              </div>
            </div>

            {/* Quick Links */}
            <div className="space-y-2.5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">Loan Products</h4>
              <ul className="space-y-2 text-slate-400">
                <li><a href="#products" className="hover:text-white transition-colors">Personal Loans</a></li>
                <li><a href="#products" className="hover:text-white transition-colors">Consumer Loans</a></li>
                <li><a href="#products" className="hover:text-white transition-colors">Education Loans</a></li>
                <li><a href="#products" className="hover:text-white transition-colors">Loans Against Security</a></li>
              </ul>
            </div>

            {/* Company & Journey */}
            <div className="space-y-2.5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">Platform</h4>
              <ul className="space-y-2 text-slate-400">
                <li><a href="#how-it-works" className="hover:text-white transition-colors">How It Works</a></li>
                <li><a href="#eligibility" className="hover:text-white transition-colors">Eligibility Criteria</a></li>
                <li><a href="#why-ezfinanz" className="hover:text-white transition-colors">Why Ezfinanz</a></li>
                <li><a href="#faq" className="hover:text-white transition-colors">Customer FAQs</a></li>
              </ul>
            </div>

            {/* Contact & Support */}
            <div className="space-y-2.5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">Support & Contact</h4>
              <ul className="space-y-2 text-slate-400">
                <li className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-[#70D7CB]" />
                  <span>care@ezfinanz.com</span>
                </li>
                <li className="flex items-start gap-2">
                  <MapPin className="w-3.5 h-3.5 text-[#70D7CB] shrink-0 mt-0.5" />
                  <span>Hyderabad, Telangana, India</span>
                </li>
                <li className="pt-1">
                  <Link to="/login" className="text-[#70D7CB] font-semibold hover:underline inline-flex items-center gap-1">
                    <span>Customer Portal Login</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </li>
              </ul>
            </div>

          </div>

          {/* Bottom copyright & disclaimer */}
          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-slate-400 text-[11px]">
            <p>© {new Date().getFullYear()} EZFINANZ India · All Rights Reserved.</p>
            <div className="flex items-center gap-4">
              <span className="hover:text-slate-200 cursor-pointer">Privacy Policy</span>
              <span>·</span>
              <span className="hover:text-slate-200 cursor-pointer">Terms of Lending</span>
              <span>·</span>
              <span className="hover:text-slate-200 cursor-pointer">RBI Fair Practice Code</span>
            </div>
          </div>

        </div>
      </footer>

    </div>
  );
}
