/**
 * Loan calculation engine.
 *
 * Conventions used (documented for the reviewer):
 * - `loanAmount` is the sanctioned/requested principal. EMI is computed on this full principal.
 * - `processingFee` is a percentage of the loan amount, charged upfront.
 * - `gstOnFee` is GST (18%) applied on the processing fee only (standard Indian NBFC practice).
 * - `otherCharges` is a flat documentation/admin charge.
 * - `netDisbursement` = loanAmount - processingFee - gstOnFee - otherCharges
 *   (fees are deducted from the amount actually sent to the customer's bank account,
 *   but EMI is still calculated on the full sanctioned loanAmount — this is standard practice).
 * - `irr` (Internal Rate of Return, annualized) is solved numerically from the lender's
 *   cash-flow perspective: outflow = netDisbursement at t=0, inflow = EMI at each of the
 *   n months. This reflects the *true* effective rate the customer pays once fees are
 *   factored in, which is always >= the nominal annual interest rate.
 */

export function getInterestRateForTenure(tenureMonths) {
  // Simple illustrative rate card — shorter tenure = slightly lower rate.
  if (tenureMonths <= 6) return 12.0;
  if (tenureMonths <= 12) return 13.5;
  if (tenureMonths <= 18) return 14.5;
  if (tenureMonths <= 24) return 15.5;
  return 16.5; // 30-36 months
}

export function calculateEmi(principal, annualRatePercent, tenureMonths) {
  const r = annualRatePercent / 12 / 100;
  if (r === 0) return principal / tenureMonths;
  const factor = Math.pow(1 + r, tenureMonths);
  return (principal * r * factor) / (factor - 1);
}

// Newton-Raphson solve for monthly IRR given a net disbursement and a flat EMI stream.
function solveMonthlyIrr(netDisbursement, emi, tenureMonths) {
  const npv = (rate) => {
    let total = -netDisbursement;
    for (let t = 1; t <= tenureMonths; t++) {
      total += emi / Math.pow(1 + rate, t);
    }
    return total;
  };
  const dnpv = (rate) => {
    let total = 0;
    for (let t = 1; t <= tenureMonths; t++) {
      total += (-t * emi) / Math.pow(1 + rate, t + 1);
    }
    return total;
  };

  let rate = 0.02; // initial guess: 2% monthly
  for (let i = 0; i < 100; i++) {
    const f = npv(rate);
    const fPrime = dnpv(rate);
    if (Math.abs(fPrime) < 1e-12) break;
    const next = rate - f / fPrime;
    if (!isFinite(next)) break;
    if (Math.abs(next - rate) < 1e-9) {
      rate = next;
      break;
    }
    rate = next;
  }
  return rate;
}

export function computeFullLoanTerms({ loanAmount, tenureMonths, annualInterestRate }) {
  const processingFeeRate = 0.02; // 2% of loan amount
  const gstRate = 0.18; // 18% GST on the processing fee
  const otherCharges = 236; // flat documentation/stamp charge (illustrative)

  const processingFee = round2(loanAmount * processingFeeRate);
  const gstOnFee = round2(processingFee * gstRate);
  const totalCharges = round2(processingFee + gstOnFee + otherCharges);
  const netDisbursement = round2(loanAmount - totalCharges);

  const emi = round2(calculateEmi(loanAmount, annualInterestRate, tenureMonths));
  const totalRepayment = round2(emi * tenureMonths);
  const totalInterest = round2(totalRepayment - loanAmount);

  const monthlyIrr = solveMonthlyIrr(netDisbursement, emi, tenureMonths);
  const annualIrr = round2((Math.pow(1 + monthlyIrr, 12) - 1) * 100);

  return {
    loanAmount,
    tenureMonths,
    annualInterestRate,
    processingFee,
    gstOnFee,
    otherCharges,
    totalCharges,
    finalPrincipal: loanAmount,
    netDisbursement,
    emi,
    totalRepayment,
    totalInterest,
    irr: annualIrr,
  };
}

export function round2(n) {
  return Math.round(n * 100) / 100;
}

/**
 * Eligibility engine.
 * - Credit score bands drive a base decision.
 * - Debt-to-Income (DTI) ratio = (existing monthly debts + estimated new EMI) / monthly income.
 * - Requested amount is capped relative to annual income.
 */
export function evaluateEligibility({ annualIncome, requestedAmount, creditScore, existingDebts }) {
  const monthlyIncome = annualIncome / 12;
  const reasons = [];

  // Assume a representative 24-month tenure at the standard rate purely to
  // estimate a DTI figure for the eligibility check (actual EMI is chosen later).
  const estRate = getInterestRateForTenure(24);
  const estEmi = calculateEmi(requestedAmount, estRate, 24);
  const dtiRatio = round2(((existingDebts + estEmi) / monthlyIncome) * 100);

  const maxByIncome = round2(annualIncome * 5); // cap: 5x annual income
  const maxEligibleAmount = Math.max(0, Math.min(maxByIncome, requestedAmount * 1.0));

  let scoreBand;
  if (creditScore >= 750) scoreBand = 'excellent';
  else if (creditScore >= 650) scoreBand = 'good';
  else if (creditScore >= 550) scoreBand = 'fair';
  else scoreBand = 'poor';

  let result;
  if (scoreBand === 'poor') {
    result = 'Not Eligible';
    reasons.push(`Credit score ${creditScore} is below the minimum threshold of 550.`);
  } else if (dtiRatio > 55) {
    result = 'Not Eligible';
    reasons.push(`Debt-to-Income ratio of ${dtiRatio}% exceeds the 55% limit.`);
  } else if (requestedAmount > maxByIncome) {
    result = 'Partially Eligible';
    reasons.push(`Requested amount exceeds 5x annual income; eligible up to ₹${maxByIncome.toLocaleString('en-IN')}.`);
  } else if (scoreBand === 'fair' || dtiRatio > 40) {
    result = 'Partially Eligible';
    reasons.push(scoreBand === 'fair' ? `Credit score ${creditScore} is in the fair range (550–649).` : `DTI ratio of ${dtiRatio}% is above the comfortable 40% mark.`);
  } else {
    result = 'Eligible';
    reasons.push(`Credit score ${creditScore} (${scoreBand}) and DTI ratio of ${dtiRatio}% are within limits.`);
  }

  return {
    dtiRatio,
    result,
    maxEligibleAmount: result === 'Not Eligible' ? 0 : Math.round(maxEligibleAmount),
    reasons,
  };
}
