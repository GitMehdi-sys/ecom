import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import User from '../models/User.js';
import { auth } from '../middleware/auth.js';
import { createNotification, notifyManagers } from '../utils/notify.js';
import sendEmail from '../utils/sendEmail.js';

const router = Router();

// Simple RFC-5322-ish email check
const isValidEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(e).toLowerCase());

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { message: 'Too many attempts, please try again in 15 minutes.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// Generate JWT
const generateToken = (user) => {
  return jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

const serializeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  isVerified: user.isVerified,
  authProvider: user.authProvider || 'local',
  avatar: user.avatar || '',
});

const sanitizeName = (name = '') =>
  name.trim().replace(/[<>&"']/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&#x27;' }[c]));

const verifyGoogleToken = async (idToken) => {
  const res = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`);
  if (!res.ok) {
    throw new Error('Invalid Google token.');
  }
  const payload = await res.json();
  const allowedAudiences = [process.env.GOOGLE_CLIENT_ID, process.env.VITE_GOOGLE_CLIENT_ID].filter(Boolean);
  if (allowedAudiences.length > 0 && !allowedAudiences.includes(payload.aud)) {
    throw new Error('Google token audience mismatch.');
  }
  if (payload.iss !== 'https://accounts.google.com' && payload.iss !== 'accounts.google.com') {
    throw new Error('Invalid Google issuer.');
  }
  return payload;
};

// ─── REGISTER ─────────────────────────────────────────
router.post('/register', authLimiter, async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ message: 'Invalid email address.' });
    }

    if (password.length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters.' });
    }

    // Sanitize name to prevent XSS in email templates
    const safeName = sanitizeName(name);

    // Check if user exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ message: 'An account with this email already exists.' });
    }

    // Create verification token (store hash, send plain)
    const verificationTokenPlain = crypto.randomBytes(32).toString('hex');
    const verificationToken = crypto.createHash('sha256').update(verificationTokenPlain).digest('hex');

    // Create user
    const user = await User.create({
      name: safeName,
      email: email.toLowerCase(),
      password,
      verificationToken,
    });

    // Send verification email (non-blocking)
    const verifyUrl = `${process.env.FRONTEND_URL}/verify/${verificationTokenPlain}`;
    sendEmail({
      to: user.email,
      subject: 'Demo Precision — Verify Your Email',
      html: `
        <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #fbf9f8; padding: 40px 20px;">
          <div style="background: white; border-radius: 12px; padding: 32px; box-shadow: 0 2px 8px rgba(0,0,0,0.06);">
            <div style="text-align: center; margin-bottom: 24px;">
              <h1 style="color: #003b93; font-size: 24px; margin: 0;">Demo<span style="color: #0051c3;">.</span></h1>
              <p style="color: #737785; font-size: 10px; text-transform: uppercase; letter-spacing: 3px; margin-top: 4px;">Precision Engineering</p>
            </div>
            <hr style="border: none; border-top: 1px solid #f0eded; margin: 20px 0;" />
            <h2 style="color: #1b1c1c; font-size: 20px;">Welcome, ${safeName}!</h2>
            <p style="color: #434653; font-size: 14px; line-height: 1.6;">Click the button below to verify your email address:</p>
            <div style="text-align: center; margin: 30px 0;">
              <a href="${verifyUrl}" style="background: linear-gradient(135deg, #003b93, #0051c3); color: white; padding: 14px 32px; text-decoration: none; border-radius: 4px; font-size: 12px; font-weight: bold; text-transform: uppercase; letter-spacing: 2px;">Verify Email</a>
            </div>
            <p style="color: #737785; font-size: 12px;">Or copy this link: <br/><a href="${verifyUrl}" style="color: #003b93;">${verifyUrl}</a></p>
          </div>
        </div>
      `,
    }).catch(err => console.error('Verification email failed:', err.message));

    // Notify managers (non-blocking)
    notifyManagers({
      type: 'new_user',
      title: 'New User Registration',
      message: `A new user has registered: ${safeName} (${email})`,
    }).catch(() => {});

    const token = generateToken(user);

    res.status(201).json({
      token,
      user: serializeUser(user),
    });
  } catch (error) {
    console.error('Register error:', error);
    // Distinguish between connection errors and other server errors
    if (error.name === 'MongoNetworkTimeoutError' || error.name === 'MongoServerSelectionError') {
      return res.status(503).json({ message: 'Database temporarily unavailable. Please try again in a few moments.' });
    }
    if (error.code === 11000) {
      return res.status(400).json({ message: 'An account with this email already exists.' });
    }
    res.status(500).json({ message: 'Server error during registration. Please try again.' });
  }
});

// ─── LOGIN ────────────────────────────────────────────
router.post('/login', authLimiter, async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ message: 'Invalid email address.' });
    }

    // Find user with password
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }
    if (!user.password) {
      return res.status(400).json({ message: 'This account uses Google sign-in. Please continue with Google.' });
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = generateToken(user);

    res.json({
      token,
      user: serializeUser(user),
    });
  } catch (error) {
    console.error('Login error:', error);
    // Distinguish between connection errors and other server errors
    if (error.name === 'MongoNetworkTimeoutError' || error.name === 'MongoServerSelectionError') {
      return res.status(503).json({ message: 'Database temporarily unavailable. Please try again in a few moments.' });
    }
    res.status(500).json({ message: 'Server error during login. Please try again.' });
  }
});

// Google Sign-In
router.post('/google', authLimiter, async (req, res) => {
  try {
    const { credential } = req.body;
    if (!credential) {
      return res.status(400).json({ message: 'Google credential is required.' });
    }
    if (!process.env.GOOGLE_CLIENT_ID && !process.env.VITE_GOOGLE_CLIENT_ID) {
      return res.status(500).json({ message: 'Google sign-in is not configured on the server.' });
    }

    const googleUser = await verifyGoogleToken(credential);
    if (!googleUser.email || googleUser.email_verified !== 'true') {
      return res.status(400).json({ message: 'Google account email is not verified.' });
    }

    const email = googleUser.email.toLowerCase();
    const safeName = sanitizeName(googleUser.name || email.split('@')[0]);
    const avatar = googleUser.picture || '';
    let user = await User.findOne({
      $or: [
        { email },
        { googleId: googleUser.sub },
      ],
    });
    const isNewUser = !user;

    if (!user) {
      user = await User.create({
        name: safeName,
        email,
        googleId: googleUser.sub,
        avatar,
        authProvider: 'google',
        isVerified: true,
      });

      notifyManagers({
        type: 'new_user',
        title: 'New Google User Registration',
        message: `A new user has registered with Google: ${safeName} (${email})`,
      }).catch(() => {});
    } else {
      let changed = false;
      if (user.googleId !== googleUser.sub) { user.googleId = googleUser.sub; changed = true; }
      if (user.authProvider !== 'google') { user.authProvider = 'google'; changed = true; }
      if (user.avatar !== avatar) { user.avatar = avatar; changed = true; }
      if (safeName && user.name !== safeName) { user.name = safeName; changed = true; }
      if (!user.isVerified) { user.isVerified = true; changed = true; }
      if (changed) await user.save();
    }

    const token = generateToken(user);
    res.json({
      token,
      user: serializeUser(user),
      isNewUser,
    });
  } catch (error) {
    console.error('Google login error:', error);
    res.status(400).json({ message: error.message || 'Google sign-in failed.' });
  }
});

// ─── GET CURRENT USER ─────────────────────────────────
router.get('/me', auth, async (req, res) => {
  res.json({
    user: {
      ...serializeUser(req.user),
      createdAt: req.user.createdAt,
    },
  });
});

// ─── VERIFY EMAIL ─────────────────────────────────────
router.get('/verify/:token', async (req, res) => {
  try {
    // Scope query to unverified users only to avoid matching wrong user
    const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');
    const user = await User.findOne({ isVerified: false, verificationToken: { $exists: true } }).select('+verificationToken');
    if (!user || !user.verificationToken) {
      return res.status(400).json({ message: 'Invalid or expired verification token.' });
    }
    const trusted = Buffer.from(user.verificationToken);
    const provided = Buffer.from(hashedToken);
    if (trusted.length !== provided.length || !crypto.timingSafeEqual(trusted, provided)) {
      return res.status(400).json({ message: 'Invalid or expired verification token.' });
    }

    user.isVerified = true;
    user.verificationToken = undefined;
    await user.save();

    await createNotification({
      userId: user._id,
      type: 'account_verified',
      title: 'Email Verified!',
      message: 'Your email has been verified successfully. Welcome to Demo Precision!',
      sendEmailNotification: false,
    });

    res.json({ message: 'Email verified successfully!' });
  } catch (error) {
    console.error('Verify error:', error);
    res.status(500).json({ message: 'Server error during verification.' });
  }
});

// ─── FORGOT PASSWORD ──────────────────────────────────
router.post('/forgot-password', authLimiter, async (req, res) => {
  try {
    const { email } = req.body;
    if (!email || !isValidEmail(email)) {
      return res.json({ message: 'If an account with that email exists, a reset link has been sent.' });
    }
    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      return res.json({ message: 'If an account with that email exists, a reset link has been sent.' });
    }

    // Store hash, send plain token
    const resetTokenPlain = crypto.randomBytes(32).toString('hex');
    user.resetPasswordToken = crypto.createHash('sha256').update(resetTokenPlain).digest('hex');
    user.resetPasswordExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
    await user.save();

    const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${resetTokenPlain}`;
    sendEmail({
      to: user.email,
      subject: 'Demo Precision — Reset Your Password',
      html: `
        <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #fbf9f8; padding: 40px 20px;">
          <div style="background: white; border-radius: 12px; padding: 32px; box-shadow: 0 2px 8px rgba(0,0,0,0.06);">
            <div style="text-align: center; margin-bottom: 24px;">
              <h1 style="color: #003b93; font-size: 24px; margin: 0;">Demo<span style="color: #0051c3;">.</span></h1>
            </div>
            <h2 style="color: #1b1c1c; font-size: 20px;">Password Reset</h2>
            <p style="color: #434653; font-size: 14px; line-height: 1.6;">Click below to reset your password. This link expires in 1 hour.</p>
            <div style="text-align: center; margin: 30px 0;">
              <a href="${resetUrl}" style="background: linear-gradient(135deg, #003b93, #0051c3); color: white; padding: 14px 32px; text-decoration: none; border-radius: 4px; font-size: 12px; font-weight: bold; text-transform: uppercase; letter-spacing: 2px;">Reset Password</a>
            </div>
          </div>
        </div>
      `,
    }).catch(err => console.error('Reset email failed:', err.message));

    res.json({ message: 'If an account with that email exists, a reset link has been sent.' });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
});

// ─── RESET PASSWORD ───────────────────────────────────
router.post('/reset-password/:token', authLimiter, async (req, res) => {
  try {
    const { password } = req.body;
    if (!password || password.length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters.' });
    }

    const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');
    const user = await User.findOne({
      resetPasswordExpires: { $gt: Date.now() },
      resetPasswordToken: { $exists: true },
    }).select('+resetPasswordToken');

    if (!user || !user.resetPasswordToken) {
      return res.status(400).json({ message: 'Invalid or expired reset token.' });
    }
    const trusted = Buffer.from(user.resetPasswordToken);
    const provided = Buffer.from(hashedToken);
    if (trusted.length !== provided.length || !crypto.timingSafeEqual(trusted, provided)) {
      return res.status(400).json({ message: 'Invalid or expired reset token.' });
    }

    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    res.json({ message: 'Password has been reset successfully.' });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
});

export default router;
