import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { db } from '../db/index.js';
import { newId, signToken, generateOtp, nowPlusMinutes, isExpired, logMockNotification } from '../utils/helpers.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

function publicUser(u) {
  return {
    id: u.id,
    role: u.role,
    email: u.email,
    phone: u.phone,
    emailVerified: !!u.email_verified,
    phoneVerified: !!u.phone_verified,
  };
}

async function getOrCreateApplication(userId) {
  let app = await db.prepare('SELECT * FROM applications WHERE user_id = ? ORDER BY created_at DESC LIMIT 1').get(userId);
  if (!app) {
    const id = newId();
    await db.prepare('INSERT INTO applications (id, user_id) VALUES (?, ?)').run(id, userId);
    app = await db.prepare('SELECT * FROM applications WHERE id = ?').get(id);
  }
  return app;
}

// --- Email + Password signup ---
router.post('/signup', async (req, res, next) => {
  try {
    const { email, password, phone } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password are required.' });
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      return res.status(400).json({ error: 'Please enter a valid email address (e.g. name@example.com).' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }
    if (phone) {
      const cleanPhone = phone.replace(/\D/g, '');
      if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
        return res.status(400).json({ error: 'Phone number must be a valid 10-digit Indian mobile number starting with 6-9.' });
      }
    }

    const cleanEmail = email.trim().toLowerCase();
    const existing = await db.prepare('SELECT id FROM users WHERE email = ?').get(cleanEmail);
    if (existing) return res.status(409).json({ error: 'An account with this email already exists.' });

    const id = newId();
    const passwordHash = bcrypt.hashSync(password, 10);
    const cleanPhone = phone ? phone.replace(/\D/g, '') : null;

    await db.prepare('INSERT INTO users (id, role, email, phone, password_hash) VALUES (?, ?, ?, ?, ?)')
      .run(id, 'customer', cleanEmail, cleanPhone, passwordHash);

    const user = await db.prepare('SELECT * FROM users WHERE id = ?').get(id);
    await getOrCreateApplication(id);
    const token = signToken(user);
    res.status(201).json({ token, user: publicUser(user) });
  } catch (e) { next(e); }
});

// Alias for registration
router.post('/register', async (req, res, next) => {
  req.url = '/signup';
  router.handle(req, res, next);
});

// --- Email + Password login ---
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }
    const cleanEmail = email.trim().toLowerCase();
    const user = await db.prepare('SELECT * FROM users WHERE email = ?').get(cleanEmail);
    if (!user || !user.password_hash || !bcrypt.compareSync(password, user.password_hash)) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    const token = signToken(user);
    res.json({ token, user: publicUser(user) });
  } catch (e) { next(e); }
});

// --- Phone signup/login (OTP-based, passwordless) ---
router.post('/phone/start', async (req, res, next) => {
  try {
    const { phone } = req.body;
    if (!phone) return res.status(400).json({ error: 'Phone number is required.' });

    const cleanPhone = phone.replace(/\D/g, '');
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      return res.status(400).json({ error: 'Phone number must be a valid 10-digit Indian mobile number (e.g. 9876543210).' });
    }

    let user = await db.prepare('SELECT * FROM users WHERE phone = ?').get(cleanPhone);
    if (!user) {
      const id = newId();
      await db.prepare('INSERT INTO users (id, role, phone) VALUES (?, ?, ?)').run(id, 'customer', cleanPhone);
      user = await db.prepare('SELECT * FROM users WHERE id = ?').get(id);
      await getOrCreateApplication(id);
    }

    const code = generateOtp();
    await db.prepare('INSERT INTO otps (id, user_id, channel, code, expires_at) VALUES (?, ?, ?, ?, ?)')
      .run(newId(), user.id, 'phone', code, nowPlusMinutes(5));
    logMockNotification('sms', cleanPhone, `Your EZFINANZ login OTP is ${code}`);

    // Mock provider: OTP is echoed back so the flow can be tested without a real SMS gateway.
    res.json({ message: 'OTP sent to phone.', devOtp: code });
  } catch (e) { next(e); }
});

router.post('/phone/verify', async (req, res, next) => {
  try {
    const { phone, code } = req.body;
    const cleanPhone = phone ? phone.replace(/\D/g, '') : '';
    const cleanCode = code ? code.trim() : '';

    if (!cleanPhone || !cleanCode) {
      return res.status(400).json({ error: 'Phone number and 6-digit OTP code are required.' });
    }
    if (!/^\d{6}$/.test(cleanCode)) {
      return res.status(400).json({ error: 'OTP must be exactly 6 numeric digits.' });
    }

    const user = await db.prepare('SELECT * FROM users WHERE phone = ?').get(cleanPhone);
    if (!user) return res.status(404).json({ error: 'No account found for this phone number.' });

    const otp = await db.prepare(
      'SELECT * FROM otps WHERE user_id = ? AND channel = ? AND consumed = 0 ORDER BY created_at DESC LIMIT 1'
    ).get(user.id, 'phone');

    if (!otp || otp.code !== cleanCode) return res.status(400).json({ error: 'Incorrect OTP.' });
    if (isExpired(otp.expires_at)) return res.status(400).json({ error: 'OTP has expired. Please request a new one.' });

    await db.prepare('UPDATE otps SET consumed = 1 WHERE id = ?').run(otp.id);
    await db.prepare('UPDATE users SET phone_verified = 1 WHERE id = ?').run(user.id);

    const updated = await db.prepare('SELECT * FROM users WHERE id = ?').get(user.id);
    const token = signToken(updated);
    res.json({ token, user: publicUser(updated) });
  } catch (e) { next(e); }
});

// --- OAuth (Google login / One-Tap) ---
router.post('/oauth/google', async (req, res, next) => {
  try {
    let { email, name, credential } = req.body;

    // Decode Google ID Token if passed from Google Identity Services
    if (credential) {
      try {
        const parts = credential.split('.');
        if (parts.length === 3) {
          const payloadJson = Buffer.from(parts[1], 'base64url').toString('utf-8');
          const googleData = JSON.parse(payloadJson);
          if (googleData.email) {
            email = googleData.email;
            name = googleData.name || name;
          }
        }
      } catch (err) {
        console.warn('Failed to parse Google credential token:', err);
      }
    }

    if (!email || !email.trim()) {
      return res.status(400).json({ error: 'A valid Google email address is required.' });
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      return res.status(400).json({ error: 'Please enter a valid Google email address.' });
    }

    const cleanEmail = email.trim().toLowerCase();
    let user = await db.prepare('SELECT * FROM users WHERE email = ?').get(cleanEmail);
    if (!user) {
      const id = newId();
      await db.prepare('INSERT INTO users (id, role, email, oauth_provider, email_verified) VALUES (?, ?, ?, ?, 1)')
        .run(id, 'customer', cleanEmail, 'google');
      user = await db.prepare('SELECT * FROM users WHERE id = ?').get(id);
      await getOrCreateApplication(id);
    } else {
      // Ensure email_verified is true for Google authenticated accounts
      await db.prepare('UPDATE users SET email_verified = 1, oauth_provider = COALESCE(oauth_provider, "google") WHERE id = ?').run(user.id);
      await getOrCreateApplication(user.id);
    }

    const updatedUser = await db.prepare('SELECT * FROM users WHERE id = ?').get(user.id);
    const token = signToken(updatedUser);
    res.json({ 
      token, 
      user: publicUser(updatedUser), 
      profile: { name: name || cleanEmail.split('@')[0], email: cleanEmail },
      note: `Authenticated via Google as ${name || cleanEmail}` 
    });
  } catch (e) { next(e); }
});

// --- Send / verify email OTP ---
router.post('/email/send-otp', requireAuth, async (req, res, next) => {
  try {
    const user = req.user;
    if (!user.email) return res.status(400).json({ error: 'No email on file for this account.' });

    const code = generateOtp();
    await db.prepare('INSERT INTO otps (id, user_id, channel, code, expires_at) VALUES (?, ?, ?, ?, ?)')
      .run(newId(), user.id, 'email', code, nowPlusMinutes(5));
    logMockNotification('email', user.email, `Your EZFINANZ verification code is ${code}`);

    res.json({ message: 'Verification code sent to email.', devOtp: code });
  } catch (e) { next(e); }
});

router.post('/email/verify-otp', requireAuth, async (req, res, next) => {
  try {
    const { code } = req.body;
    const cleanCode = code ? code.trim() : '';
    if (!/^\d{6}$/.test(cleanCode)) {
      return res.status(400).json({ error: 'Verification code must be exactly 6 numeric digits.' });
    }

    const otp = await db.prepare(
      'SELECT * FROM otps WHERE user_id = ? AND channel = ? AND consumed = 0 ORDER BY created_at DESC LIMIT 1'
    ).get(req.user.id, 'email');

    if (!otp || otp.code !== cleanCode) return res.status(400).json({ error: 'Incorrect verification code.' });
    if (isExpired(otp.expires_at)) return res.status(400).json({ error: 'Code has expired. Please request a new one.' });

    await db.prepare('UPDATE otps SET consumed = 1 WHERE id = ?').run(otp.id);
    await db.prepare('UPDATE users SET email_verified = 1 WHERE id = ?').run(req.user.id);
    res.json({ message: 'Email verified.' });
  } catch (e) { next(e); }
});

// --- Send / verify phone OTP (for users who signed up via email but still need phone verification) ---
router.post('/phone/send-otp', requireAuth, async (req, res, next) => {
  try {
    const { phone } = req.body;
    if (!phone) return res.status(400).json({ error: 'Phone number is required.' });

    const cleanPhone = phone.replace(/\D/g, '');
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      return res.status(400).json({ error: 'Phone number must be a valid 10-digit Indian mobile number.' });
    }

    const conflict = await db.prepare('SELECT id FROM users WHERE phone = ? AND id != ?').get(cleanPhone, req.user.id);
    if (conflict) return res.status(409).json({ error: 'This phone number is already linked to another account.' });

    await db.prepare('UPDATE users SET phone = ? WHERE id = ?').run(cleanPhone, req.user.id);

    const code = generateOtp();
    await db.prepare('INSERT INTO otps (id, user_id, channel, code, expires_at) VALUES (?, ?, ?, ?, ?)')
      .run(newId(), req.user.id, 'phone', code, nowPlusMinutes(5));
    logMockNotification('sms', cleanPhone, `Your EZFINANZ verification code is ${code}`);

    res.json({ message: 'OTP sent to phone.', devOtp: code });
  } catch (e) { next(e); }
});

router.post('/phone/verify-otp', requireAuth, async (req, res, next) => {
  try {
    const { code } = req.body;
    const cleanCode = code ? code.trim() : '';
    if (!/^\d{6}$/.test(cleanCode)) {
      return res.status(400).json({ error: 'OTP must be exactly 6 numeric digits.' });
    }

    const otp = await db.prepare(
      'SELECT * FROM otps WHERE user_id = ? AND channel = ? AND consumed = 0 ORDER BY created_at DESC LIMIT 1'
    ).get(req.user.id, 'phone');

    if (!otp || otp.code !== cleanCode) return res.status(400).json({ error: 'Incorrect OTP.' });
    if (isExpired(otp.expires_at)) return res.status(400).json({ error: 'OTP has expired. Please request a new one.' });

    await db.prepare('UPDATE otps SET consumed = 1 WHERE id = ?').run(otp.id);
    await db.prepare('UPDATE users SET phone_verified = 1 WHERE id = ?').run(req.user.id);
    res.json({ message: 'Phone verified.' });
  } catch (e) { next(e); }
});

router.get('/me', requireAuth, async (req, res) => {
  res.json({ user: publicUser(req.user) });
});

export default router;
