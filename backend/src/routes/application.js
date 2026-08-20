import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { db } from '../db/index.js';
import { requireAuth } from '../middleware/auth.js';
import { newId } from '../utils/helpers.js';
import { computeFullLoanTerms, evaluateEligibility, getInterestRateForTenure } from '../utils/loanCalc.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadsDir = path.join(__dirname, '..', 'uploads');
fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const ext = file.mimetype === 'image/png' ? '.png' : '.jpg';
    cb(null, `${newId()}${ext}`);
  },
});
const upload = multer({ storage, limits: { fileSize: 8 * 1024 * 1024 } });

const router = Router();
router.use(requireAuth);

async function getApp(userId) {
  return db.prepare('SELECT * FROM applications WHERE user_id = ? ORDER BY created_at DESC LIMIT 1').get(userId);
}

async function touchApp(id, stage) {
  await db.prepare("UPDATE applications SET stage = ?, updated_at = NOW() WHERE id = ?").run(stage, id);
}

async function requireApp(req, res, next) {
  try {
    const app = await getApp(req.user.id);
    if (!app) return res.status(404).json({ error: 'No application found for this account.' });
    req.application = app;
    next();
  } catch (e) { next(e); }
}

function requireVerified(req, res, next) {
  if (!req.user.email_verified || !req.user.phone_verified) {
    return res.status(403).json({ error: 'Please verify both your email and phone before continuing.' });
  }
  next();
}

// --- Full application snapshot (used to resume the wizard / show status) ---
router.get('/', requireApp, async (req, res, next) => {
  try {
    const appId = req.application.id;
    let kyc = await db.prepare('SELECT * FROM kyc_details WHERE application_id = ?').get(appId);
    
    // Ignore placeholder KYC records
    if (kyc && (kyc.id_number === '000000000000' || kyc.address === 'Address pending update')) {
      await db.prepare('DELETE FROM kyc_details WHERE application_id = ?').run(appId);
      kyc = null;
    }

    const eligibility = await db.prepare('SELECT * FROM eligibility_details WHERE application_id = ?').get(appId);
    const emi = await db.prepare('SELECT * FROM emi_selections WHERE application_id = ?').get(appId);
    const bank = await db.prepare('SELECT * FROM bank_accounts WHERE application_id = ?').get(appId);
    const declaration = await db.prepare('SELECT * FROM declarations WHERE application_id = ?').get(appId);
    const selfie = await db.prepare('SELECT * FROM selfies WHERE application_id = ?').get(appId);

    res.json({
      application: req.application,
      kyc: kyc || null,
      eligibility: eligibility ? { ...eligibility, reasons: JSON.parse(eligibility.reasons || '[]') } : null,
      emi: emi || null,
      bank: bank || null,
      declaration: declaration || null,
      selfie: selfie ? { ...selfie, file_path: undefined, hasSelfie: true } : null,
    });
  } catch (e) { next(e); }
});

// --- Customer endpoint to fetch specific application by ID with strict ownership validation ---
router.get('/:id', async (req, res, next) => {
  try {
    const appId = req.params.id;
    const app = await db.prepare('SELECT * FROM applications WHERE id = ?').get(appId);
    if (!app) return res.status(404).json({ error: 'Application not found.' });

    // Strict ownership protection: Only owner customer or admin can access
    if (app.user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Forbidden', message: 'Access denied. You do not have permission to view this application.' });
    }

    const kyc = await db.prepare('SELECT * FROM kyc_details WHERE application_id = ?').get(appId);
    const eligibility = await db.prepare('SELECT * FROM eligibility_details WHERE application_id = ?').get(appId);
    const emi = await db.prepare('SELECT * FROM emi_selections WHERE application_id = ?').get(appId);
    const bank = await db.prepare('SELECT * FROM bank_accounts WHERE application_id = ?').get(appId);
    const declaration = await db.prepare('SELECT * FROM declarations WHERE application_id = ?').get(appId);
    const selfie = await db.prepare('SELECT * FROM selfies WHERE application_id = ?').get(appId);

    res.json({
      application: app,
      kyc: kyc || null,
      eligibility: eligibility ? { ...eligibility, reasons: JSON.parse(eligibility.reasons || '[]') } : null,
      emi: emi || null,
      bank: bank || null,
      declaration: declaration || null,
      selfie: selfie ? { ...selfie, file_path: undefined, hasSelfie: true } : null,
    });
  } catch (e) { next(e); }
});

// --- Step 3: KYC ---
router.post('/kyc', requireApp, requireVerified, async (req, res, next) => {
  try {
    const { fullName, dob, gender, address, idType, idNumber } = req.body;
    if (!fullName || !fullName.trim()) {
      return res.status(400).json({ error: 'Full legal name is required.' });
    }
    if (!/^[a-zA-Z\s.]{2,100}$/.test(fullName.trim())) {
      return res.status(400).json({ error: 'Full name must contain only letters and spaces (min 2 characters).' });
    }
    if (!address || address.trim().length < 10) {
      return res.status(400).json({ error: 'Please enter a complete residential address (min 10 characters).' });
    }
    if (!idType || !idNumber) {
      return res.status(400).json({ error: 'ID document type and ID number are required.' });
    }

    // Validate DOB (Applicant must be at least 18 years old)
    if (dob) {
      const birthDate = new Date(dob);
      if (isNaN(birthDate.getTime())) {
        return res.status(400).json({ error: 'Invalid date of birth format.' });
      }
      const today = new Date();
      let age = today.getFullYear() - birthDate.getFullYear();
      const m = today.getMonth() - birthDate.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        age--;
      }
      if (age < 18) {
        return res.status(400).json({ error: 'Applicant must be at least 18 years old to apply for a loan.' });
      }
      if (age > 100) {
        return res.status(400).json({ error: 'Please enter a valid date of birth.' });
      }
    }

    // Strict ID format validations
    const cleanIdNumber = idNumber.replace(/\s+/g, '').toUpperCase();
    if (idType === 'Aadhaar') {
      if (!/^\d{12}$/.test(cleanIdNumber)) {
        return res.status(400).json({ error: 'Aadhaar number must be exactly 12 numeric digits.' });
      }
    } else if (idType === 'PAN') {
      if (!/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(cleanIdNumber)) {
        return res.status(400).json({ error: 'PAN number must be in standard format (e.g. ABCDE1234F - 5 letters, 4 digits, 1 letter).' });
      }
    } else if (idType === 'Passport') {
      if (!/^[A-Z][0-9]{7}$/.test(cleanIdNumber)) {
        return res.status(400).json({ error: 'Passport number must be 1 letter followed by 7 digits (e.g. A1234567).' });
      }
    } else if (idType === 'Voter ID') {
      if (!/^[A-Z]{3}[0-9]{7}$/.test(cleanIdNumber)) {
        return res.status(400).json({ error: 'Voter ID must be 3 letters followed by 7 digits (e.g. ABC1234567).' });
      }
    }

    const appId = req.application.id;
    const existing = await db.prepare('SELECT application_id FROM kyc_details WHERE application_id = ?').get(appId);
    if (existing) {
      await db.prepare(
        'UPDATE kyc_details SET full_name=?, dob=?, gender=?, address=?, id_type=?, id_number=? WHERE application_id=?'
      ).run(fullName.trim(), dob || null, gender || null, address.trim(), idType, cleanIdNumber, appId);
    } else {
      await db.prepare(
        'INSERT INTO kyc_details (application_id, full_name, dob, gender, address, id_type, id_number) VALUES (?, ?, ?, ?, ?, ?, ?)'
      ).run(appId, fullName.trim(), dob || null, gender || null, address.trim(), idType, cleanIdNumber);
    }
    await touchApp(appId, 'eligibility');
    res.json({ message: 'KYC details saved.' });
  } catch (e) { next(e); }
});

// --- Step 4: Eligibility ---
router.post('/eligibility', requireApp, async (req, res, next) => {
  try {
    const { annualIncome, requestedAmount, creditScore, existingDebts, employerName, designation } = req.body;
    
    const incomeNum = Number(annualIncome);
    const amountNum = Number(requestedAmount);
    const scoreNum = Number(creditScore);
    const debtsNum = Number(existingDebts) || 0;

    if (isNaN(incomeNum) || incomeNum <= 0) {
      return res.status(400).json({ error: 'Annual income must be a positive number greater than 0.' });
    }
    if (isNaN(amountNum) || amountNum < 10000) {
      return res.status(400).json({ error: 'Requested loan amount must be at least ₹10,000.' });
    }
    if (amountNum > 2000000) {
      return res.status(400).json({ error: 'Requested loan amount cannot exceed ₹20,00,000.' });
    }
    if (isNaN(scoreNum) || scoreNum < 300 || scoreNum > 900) {
      return res.status(400).json({ error: 'CIBIL / Credit score must be a valid integer between 300 and 900.' });
    }
    if (debtsNum < 0) {
      return res.status(400).json({ error: 'Existing debts cannot be a negative number.' });
    }

    const evalResult = evaluateEligibility({
      annualIncome: incomeNum,
      requestedAmount: amountNum,
      creditScore: scoreNum,
      existingDebts: debtsNum,
    });

    const appId = req.application.id;
    const existing = await db.prepare('SELECT application_id FROM eligibility_details WHERE application_id = ?').get(appId);
    const reasonsJson = JSON.stringify(evalResult.reasons);

    if (existing) {
      await db.prepare(
        `UPDATE eligibility_details SET annual_income=?, requested_amount=?, credit_score=?, existing_debts=?,
         employer_name=?, designation=?, dti_ratio=?, result=?, max_eligible_amount=?, reasons=? WHERE application_id=?`
      ).run(incomeNum, amountNum, scoreNum, debtsNum, employerName?.trim() || null, designation?.trim() || null,
        evalResult.dtiRatio, evalResult.result, evalResult.maxEligibleAmount, reasonsJson, appId);
    } else {
      await db.prepare(
        `INSERT INTO eligibility_details (application_id, annual_income, requested_amount, credit_score, existing_debts,
         employer_name, designation, dti_ratio, result, max_eligible_amount, reasons)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(appId, incomeNum, amountNum, scoreNum, debtsNum, employerName?.trim() || null, designation?.trim() || null,
        evalResult.dtiRatio, evalResult.result, evalResult.maxEligibleAmount, reasonsJson);
    }

    if (evalResult.result !== 'Not Eligible') await touchApp(appId, 'emi');
    res.json({ ...evalResult });
  } catch (e) { next(e); }
});

// --- Step 5a: live EMI/IRR calculator preview (no persistence — used for "change and see updated calc") ---
router.post('/emi/preview', (req, res) => {
  const { loanAmount, tenureMonths } = req.body;
  const amountNum = Number(loanAmount);
  const tenureNum = Number(tenureMonths);

  if (isNaN(amountNum) || amountNum < 10000 || amountNum > 2000000) {
    return res.status(400).json({ error: 'Loan amount must be between ₹10,000 and ₹20,00,000.' });
  }
  if (![6, 12, 18, 24, 36].includes(tenureNum)) {
    return res.status(400).json({ error: 'Tenure must be one of 6, 12, 18, 24, or 36 months.' });
  }

  const rate = getInterestRateForTenure(tenureNum);
  const terms = computeFullLoanTerms({
    loanAmount: amountNum,
    tenureMonths: tenureNum,
    annualInterestRate: rate,
  });
  res.json(terms);
});

// --- Step 5b: confirm EMI selection ---
router.post('/emi/select', requireApp, async (req, res, next) => {
  try {
    const { loanAmount, tenureMonths } = req.body;
    const amountNum = Number(loanAmount);
    const tenureNum = Number(tenureMonths);

    if (isNaN(amountNum) || amountNum < 10000 || amountNum > 2000000) {
      return res.status(400).json({ error: 'Loan amount must be between ₹10,000 and ₹20,000,000.' });
    }
    if (![6, 12, 18, 24, 36].includes(tenureNum)) {
      return res.status(400).json({ error: 'Tenure must be one of 6, 12, 18, 24, or 36 months.' });
    }

    const rate = getInterestRateForTenure(tenureNum);
    const t = computeFullLoanTerms({ loanAmount: amountNum, tenureMonths: tenureNum, annualInterestRate: rate });

    const appId = req.application.id;
    const existing = await db.prepare('SELECT application_id FROM emi_selections WHERE application_id = ?').get(appId);
    const vals = [t.loanAmount, t.tenureMonths, t.annualInterestRate, t.processingFee, t.gstOnFee, t.otherCharges,
      t.finalPrincipal, t.emi, t.totalInterest, t.totalRepayment, t.totalCharges, t.netDisbursement, t.irr];

    if (existing) {
      await db.prepare(
        `UPDATE emi_selections SET loan_amount=?, tenure_months=?, annual_interest_rate=?, processing_fee=?, gst_on_fee=?,
         other_charges=?, final_principal=?, emi=?, total_interest=?, total_repayment=?, total_charges=?, net_disbursement=?, irr=?
         WHERE application_id=?`
      ).run(...vals, appId);
    } else {
      await db.prepare(
        `INSERT INTO emi_selections (application_id, loan_amount, tenure_months, annual_interest_rate, processing_fee, gst_on_fee,
         other_charges, final_principal, emi, total_interest, total_repayment, total_charges, net_disbursement, irr)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(appId, ...vals);
    }

    await touchApp(appId, 'bank');
    res.json(t);
  } catch (e) { next(e); }
});

// --- Step 6: Bank account ---
router.post(['/bank', '/bank-account'], requireApp, async (req, res, next) => {
  try {
    const { accountHolderName, accountNumber, ifscCode, bankName } = req.body;
    if (!accountHolderName || !accountHolderName.trim()) {
      return res.status(400).json({ error: 'Account holder name is required.' });
    }
    if (!/^[a-zA-Z\s.]{2,100}$/.test(accountHolderName.trim())) {
      return res.status(400).json({ error: 'Account holder name must contain only letters and spaces.' });
    }
    if (!accountNumber || !/^\d{9,18}$/.test(accountNumber.trim())) {
      return res.status(400).json({ error: 'Bank account number must be between 9 and 18 numeric digits.' });
    }
    if (!ifscCode || !/^[A-Z]{4}0[A-Z0-9]{6}$/i.test(ifscCode.trim())) {
      return res.status(400).json({ error: 'IFSC code must be 11 characters (e.g. HDFC0001234 - 4 letters, 0, 6 alphanumeric).' });
    }
    if (!bankName || bankName.trim().length < 2) {
      return res.status(400).json({ error: 'Bank name is required.' });
    }

    const appId = req.application.id;
    const existing = await db.prepare('SELECT application_id FROM bank_accounts WHERE application_id = ?').get(appId);
    if (existing) {
      await db.prepare('UPDATE bank_accounts SET account_holder_name=?, account_number=?, ifsc_code=?, bank_name=? WHERE application_id=?')
        .run(accountHolderName.trim(), accountNumber.trim(), ifscCode.trim().toUpperCase(), bankName.trim(), appId);
    } else {
      await db.prepare('INSERT INTO bank_accounts (application_id, account_holder_name, account_number, ifsc_code, bank_name) VALUES (?, ?, ?, ?, ?)')
        .run(appId, accountHolderName.trim(), accountNumber.trim(), ifscCode.trim().toUpperCase(), bankName.trim());
    }
    await touchApp(appId, 'declaration');
    res.json({ message: 'Bank account saved.' });
  } catch (e) { next(e); }
});

// --- Step 7: Declaration ---
router.post('/declaration', requireApp, async (req, res, next) => {
  try {
    const { accepted } = req.body;
    if (!accepted) return res.status(400).json({ error: 'You must accept the declaration to continue.' });

    const appId = req.application.id;
    const existing = await db.prepare('SELECT application_id FROM declarations WHERE application_id = ?').get(appId);
    if (existing) {
      await db.prepare("UPDATE declarations SET accepted=1, accepted_at=NOW() WHERE application_id=?").run(appId);
    } else {
      await db.prepare("INSERT INTO declarations (application_id, accepted, accepted_at) VALUES (?, 1, NOW())").run(appId);
    }
    await touchApp(appId, 'selfie');
    res.json({ message: 'Declaration accepted.' });
  } catch (e) { next(e); }
});

// --- Step 8: Selfie / photo verification (final step) ---
router.post('/selfie', requireApp, upload.single('selfie'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'A selfie image is required.' });

    const appId = req.application.id;
    const existing = await db.prepare('SELECT application_id FROM selfies WHERE application_id = ?').get(appId);
    if (existing) {
      await db.prepare("UPDATE selfies SET file_path=?, submitted_at=NOW(), review_status='pending', review_reason=NULL WHERE application_id=?")
        .run(req.file.filename, appId);
    } else {
      await db.prepare("INSERT INTO selfies (application_id, file_path) VALUES (?, ?)").run(appId, req.file.filename);
    }

    await db.prepare("UPDATE applications SET stage='review', status='waiting_review', updated_at=NOW() WHERE id=?").run(appId);
    res.json({ message: 'Selfie submitted. Your application is now waiting for admin review.' });
  } catch (e) { next(e); }
});

export default router;
