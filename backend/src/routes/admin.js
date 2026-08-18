import { Router } from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { db } from '../db/index.js';
import { requireAuth, requireRole, requireAdmin } from '../middleware/auth.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadsDir = path.join(__dirname, '..', 'uploads');

const router = Router();
// Protect ALL admin routes with token verification and admin role check
router.use(requireAuth, requireAdmin);

// --- 1. Dashboard: list all applications with comprehensive metrics ---
router.get('/applications', async (req, res, next) => {
  try {
    const rows = await db.prepare(`
      SELECT a.id, a.user_id, a.stage, a.status, a.decision, a.reviewed_by, a.reviewed_at, a.admin_remarks,
             a.rejection_reason, a.more_info_requested, a.created_at, a.updated_at,
             u.email, u.phone,
             k.full_name, k.id_type, k.id_number,
             e.annual_income, e.requested_amount, e.credit_score, e.dti_ratio, e.result AS eligibility_result,
             emi.loan_amount, emi.tenure_months, emi.annual_interest_rate, emi.emi, emi.net_disbursement,
             b.bank_name, b.account_number,
             s.review_status AS selfie_status
      FROM applications a
      JOIN users u ON u.id = a.user_id
      LEFT JOIN kyc_details k ON k.application_id = a.id
      LEFT JOIN eligibility_details e ON e.application_id = a.id
      LEFT JOIN emi_selections emi ON emi.application_id = a.id
      LEFT JOIN bank_accounts b ON b.application_id = a.id
      LEFT JOIN selfies s ON s.application_id = a.id
      ORDER BY a.updated_at DESC
    `).all();

    res.json({
      applications: rows.map(r => ({
        id: r.id,
        userId: r.user_id,
        applicantName: r.full_name || r.email || r.phone || 'Unnamed applicant',
        email: r.email,
        phone: r.phone,
        idType: r.id_type,
        idNumber: r.id_number,
        annualIncome: r.annual_income,
        creditScore: r.credit_score,
        dtiRatio: r.dti_ratio,
        eligibilityResult: r.eligibility_result,
        loanAmountRequested: r.loan_amount || r.requested_amount || null,
        tenure: r.tenure_months || null,
        annualInterestRate: r.annual_interest_rate || null,
        emi: r.emi || null,
        netDisbursement: r.net_disbursement || null,
        bankName: r.bank_name || null,
        accountNumber: r.account_number || null,
        stage: r.stage,
        status: r.status,
        decision: r.decision,
        reviewedBy: r.reviewed_by,
        reviewedAt: r.reviewed_at,
        adminRemarks: r.admin_remarks,
        rejectionReason: r.rejection_reason,
        moreInfoRequested: r.more_info_requested,
        selfieStatus: r.selfie_status || null,
        submittedAt: r.created_at,
        updatedAt: r.updated_at,
      })),
    });
  } catch (e) { next(e); }
});

// --- 2. Deep application dossier ---
router.get('/applications/:id', async (req, res, next) => {
  try {
    const appId = req.params.id;
    const application = await db.prepare(`
      SELECT a.*, u.email, u.phone, u.email_verified, u.phone_verified, u.oauth_provider, u.created_at AS user_created_at
      FROM applications a JOIN users u ON u.id = a.user_id WHERE a.id = ?
    `).get(appId);
    if (!application) return res.status(404).json({ error: 'Application not found.' });

    const kyc = await db.prepare('SELECT * FROM kyc_details WHERE application_id = ?').get(appId);
    const eligibility = await db.prepare('SELECT * FROM eligibility_details WHERE application_id = ?').get(appId);
    const emi = await db.prepare('SELECT * FROM emi_selections WHERE application_id = ?').get(appId);
    const bank = await db.prepare('SELECT * FROM bank_accounts WHERE application_id = ?').get(appId);
    const declaration = await db.prepare('SELECT * FROM declarations WHERE application_id = ?').get(appId);
    const selfie = await db.prepare('SELECT * FROM selfies WHERE application_id = ?').get(appId);

    // Encode selfie as base64 data URL if file exists on disk
    let selfieDataUrl = null;
    if (selfie && selfie.file_path) {
      try {
        const filePath = path.join(uploadsDir, selfie.file_path);
        if (fs.existsSync(filePath)) {
          const fileBuf = fs.readFileSync(filePath);
          const mimeType = selfie.file_path.toLowerCase().endsWith('.png') ? 'image/png' : 'image/jpeg';
          selfieDataUrl = `data:${mimeType};base64,${fileBuf.toString('base64')}`;
        }
      } catch (err) {
        console.warn('Could not read selfie file for base64 encoding:', err.message);
      }
    }

    // Retrieve reviewer name if available
    let reviewer = null;
    if (application.reviewed_by) {
      const revUser = await db.prepare('SELECT id, email FROM users WHERE id = ?').get(application.reviewed_by);
      if (revUser) reviewer = revUser.email;
    }

    res.json({
      application,
      reviewer,
      kyc: kyc || null,
      eligibility: eligibility ? { ...eligibility, reasons: JSON.parse(eligibility.reasons || '[]') } : null,
      emi: emi || null,
      bank: bank || null,
      declaration: declaration || null,
      selfie: selfie ? { 
        ...selfie, 
        imageUrl: `/api/admin/applications/${appId}/selfie-image`,
        fileUrl: `/uploads/${selfie.file_path}`,
        selfieDataUrl: selfieDataUrl 
      } : null,
    });
  } catch (e) { next(e); }
});

// --- 3. Serve selfie image ---
router.get('/applications/:id/selfie-image', async (req, res, next) => {
  try {
    const selfie = await db.prepare('SELECT * FROM selfies WHERE application_id = ?').get(req.params.id);
    if (!selfie) return res.status(404).json({ error: 'No selfie on file.' });
    const filePath = path.join(uploadsDir, selfie.file_path);
    if (!fs.existsSync(filePath)) return res.status(404).json({ error: 'Selfie file missing.' });
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.sendFile(filePath);
  } catch (e) { next(e); }
});

// --- 4. Approve Application ---
router.post('/applications/:id/approve', async (req, res, next) => {
  try {
    const appId = req.params.id;
    const { adminRemarks } = req.body;
    const application = await db.prepare('SELECT * FROM applications WHERE id = ?').get(appId);
    if (!application) return res.status(404).json({ error: 'Application not found.' });

    await db.prepare(`
      UPDATE applications 
      SET status = 'approved', stage = 'approved', decision = 'approved', 
          reviewed_by = ?, reviewed_at = NOW(), admin_remarks = ?, rejection_reason = NULL, more_info_requested = NULL, updated_at = NOW() 
      WHERE id = ?
    `).run(req.user.id, adminRemarks || 'Sanction criteria satisfied and approved by credit underwriting.', appId);

    // Update selfie review status if exists
    await db.prepare("UPDATE selfies SET review_status = 'approved', review_reason = NULL, reviewed_by = ?, reviewed_at = NOW() WHERE application_id = ?")
      .run(req.user.id, appId);

    const updated = await db.prepare('SELECT * FROM applications WHERE id = ?').get(appId);
    res.json({ message: 'Application approved successfully.', application: updated });
  } catch (e) { next(e); }
});

// --- 5. Reject Application ---
router.post('/applications/:id/reject', async (req, res, next) => {
  try {
    const appId = req.params.id;
    const { reason, rejectionReason, adminRemarks } = req.body;
    const finalReason = rejectionReason || reason || 'Does not meet credit underwriting policy criteria.';

    const application = await db.prepare('SELECT * FROM applications WHERE id = ?').get(appId);
    if (!application) return res.status(404).json({ error: 'Application not found.' });

    await db.prepare(`
      UPDATE applications 
      SET status = 'rejected', decision = 'rejected', 
          reviewed_by = ?, reviewed_at = NOW(), rejection_reason = ?, admin_remarks = ?, updated_at = NOW() 
      WHERE id = ?
    `).run(req.user.id, finalReason, adminRemarks || null, appId);

    // Update selfie review status
    await db.prepare("UPDATE selfies SET review_status = 'rejected', review_reason = ?, reviewed_by = ?, reviewed_at = NOW() WHERE application_id = ?")
      .run(finalReason, req.user.id, appId);

    const updated = await db.prepare('SELECT * FROM applications WHERE id = ?').get(appId);
    res.json({ message: 'Application marked as rejected.', application: updated });
  } catch (e) { next(e); }
});

// --- 6. Request More Information ---
router.post('/applications/:id/request-info', async (req, res, next) => {
  try {
    const appId = req.params.id;
    const { moreInfo, notes } = req.body;
    if (!moreInfo || !moreInfo.trim()) {
      return res.status(400).json({ error: 'Please specify the information or document required.' });
    }

    const application = await db.prepare('SELECT * FROM applications WHERE id = ?').get(appId);
    if (!application) return res.status(404).json({ error: 'Application not found.' });

    await db.prepare(`
      UPDATE applications 
      SET status = 'waiting_review', stage = 'review', decision = 'more_info_required',
          more_info_requested = ?, admin_remarks = ?, reviewed_by = ?, reviewed_at = NOW(), updated_at = NOW() 
      WHERE id = ?
    `).run(moreInfo.trim(), notes?.trim() || null, req.user.id, appId);

    const updated = await db.prepare('SELECT * FROM applications WHERE id = ?').get(appId);
    res.json({ message: 'Additional information requested from applicant.', application: updated });
  } catch (e) { next(e); }
});

// --- 7. Confirm Disbursement ---
router.post('/applications/:id/disburse', async (req, res, next) => {
  try {
    const appId = req.params.id;
    const application = await db.prepare('SELECT * FROM applications WHERE id = ?').get(appId);
    if (!application) return res.status(404).json({ error: 'Application not found.' });
    if (application.status !== 'approved') {
      return res.status(400).json({ error: 'Only approved applications can be authorized for disbursement.' });
    }

    await db.prepare(`
      UPDATE applications 
      SET status = 'disbursed', stage = 'disbursed', decision = 'disbursed', updated_at = NOW() 
      WHERE id = ?
    `).run(appId);

    const updated = await db.prepare('SELECT * FROM applications WHERE id = ?').get(appId);
    res.json({ message: 'Loan marked as disbursed. Electronic IMPS transfer completed.', application: updated });
  } catch (e) { next(e); }
});

// --- 8. Review Selfie (Unified review action for legacy and biometric cards) ---
router.post('/applications/:id/review-selfie', async (req, res, next) => {
  try {
    const appId = req.params.id;
    const { decision, reason } = req.body;
    if (decision === 'approve') {
      req.url = `/applications/${appId}/approve`;
      return router.handle(req, res, next);
    } else if (decision === 'reject') {
      req.body.reason = reason;
      req.url = `/applications/${appId}/reject`;
      return router.handle(req, res, next);
    } else {
      return res.status(400).json({ error: 'Invalid decision parameter.' });
    }
  } catch (e) { next(e); }
});

router.post('/applications/:id/selfie/approve', async (req, res, next) => {
  req.url = `/applications/${req.params.id}/approve`;
  router.handle(req, res, next);
});

router.post('/applications/:id/selfie/reject', async (req, res, next) => {
  req.url = `/applications/${req.params.id}/reject`;
  router.handle(req, res, next);
});

// --- 9. Customers List ---
router.get('/customers', async (req, res, next) => {
  try {
    const customers = await db.prepare(`
      SELECT u.id, u.role, u.email, u.phone, u.email_verified, u.phone_verified, u.oauth_provider, u.created_at,
             COUNT(a.id) AS total_applications,
             MAX(a.status) AS latest_application_status,
             MAX(k.full_name) AS full_name
      FROM users u
      LEFT JOIN applications a ON a.user_id = u.id
      LEFT JOIN kyc_details k ON k.application_id = a.id
      WHERE u.role = 'customer'
      GROUP BY u.id
      ORDER BY u.created_at DESC
    `).all();

    res.json({
      customers: customers.map(c => ({
        id: c.id,
        name: c.full_name || c.email?.split('@')[0] || 'Customer',
        email: c.email,
        phone: c.phone,
        emailVerified: !!c.email_verified,
        phoneVerified: !!c.phone_verified,
        oauthProvider: c.oauth_provider,
        totalApplications: c.total_applications || 0,
        latestStatus: c.latest_application_status || 'No Application',
        registeredAt: c.created_at,
      })),
    });
  } catch (e) { next(e); }
});

// --- 10. Active & Disbursed Loans Book ---
router.get('/loans', async (req, res, next) => {
  try {
    const loans = await db.prepare(`
      SELECT a.id AS application_id, a.status, a.updated_at AS disbursed_at,
             u.email, u.phone,
             k.full_name,
             emi.loan_amount, emi.tenure_months, emi.annual_interest_rate, emi.emi, emi.net_disbursement, emi.total_repayment,
             b.bank_name, b.account_number
      FROM applications a
      JOIN users u ON u.id = a.user_id
      LEFT JOIN kyc_details k ON k.application_id = a.id
      JOIN emi_selections emi ON emi.application_id = a.id
      LEFT JOIN bank_accounts b ON b.application_id = a.id
      WHERE a.status IN ('approved', 'disbursed')
      ORDER BY a.updated_at DESC
    `).all();

    res.json({
      loans: loans.map(l => ({
        applicationId: l.application_id,
        borrowerName: l.full_name || l.email || 'Borrower',
        email: l.email,
        phone: l.phone,
        loanAmount: l.loan_amount,
        tenureMonths: l.tenure_months,
        interestRate: l.annual_interest_rate,
        emi: l.emi,
        netDisbursement: l.net_disbursement,
        totalRepayment: l.total_repayment,
        bankName: l.bank_name,
        accountNumber: l.account_number,
        status: l.status,
        date: l.disbursed_at,
      })),
    });
  } catch (e) { next(e); }
});

export default router;

