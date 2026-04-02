import { Router } from 'express';
import User from '../models/User.js';
import { auth } from '../middleware/auth.js';
import { createNotification } from '../utils/notify.js';
import sendEmail from '../utils/sendEmail.js';

const router = Router();

const profileEmailHtml = (title, message) => `
  <div style="font-family:'Segoe UI',Arial,sans-serif;max-width:600px;margin:0 auto;background:#fbf9f8;padding:40px 20px;">
    <div style="background:white;border-radius:12px;padding:32px;box-shadow:0 4px 20px rgba(0,0,0,0.04);">
      <div style="text-align:center;margin-bottom:24px;">
        <h1 style="color:#003b93;font-size:26px;margin:0;">Demo<span style="color:#0088ff;">.</span></h1>
        <p style="color:#737785;font-size:10px;text-transform:uppercase;letter-spacing:3px;margin-top:6px;">Precision Engineering</p>
      </div>
      <hr style="border:none;border-top:1px solid #f0eded;margin:20px 0;"/>
      <h2 style="color:#1b1c1c;font-size:20px;margin-bottom:12px;">${title}</h2>
      <p style="color:#434653;font-size:14px;line-height:1.6;">${message}</p>
      <hr style="border:none;border-top:1px solid #f0eded;margin:32px 0 24px 0;"/>
      <p style="color:#737785;font-size:10px;text-align:center;text-transform:uppercase;letter-spacing:2px;">
        © ${new Date().getFullYear()} Demo Precision. All rights reserved.
      </p>
    </div>
  </div>
`;

// ─── UPDATE PROFILE (name + email) ────────────────────
router.put('/', auth, async (req, res) => {
  try {
    const { name, email } = req.body;
    const updates = {};
    const changes = [];

    const oldEmail = req.user.email;
    let emailChanged = false;

    if (name && name !== req.user.name) { updates.name = name; changes.push('name'); }
    if (email && email.toLowerCase() !== oldEmail) {
      const exists = await User.findOne({ email: email.toLowerCase(), _id: { $ne: req.user._id } });
      if (exists) return res.status(400).json({ message: 'Email already in use.' });
      updates.email = email.toLowerCase();
      changes.push('email');
      emailChanged = true;
    }

    if (changes.length === 0) return res.status(400).json({ message: 'No changes detected.' });

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    const changeLabel = changes.join(' and ');
    const title = 'Profile Updated';
    const message = `Your ${changeLabel} has been updated successfully.`;

    await createNotification({
      userId: user._id,
      type: 'profile_updated',
      title,
      message,
      sendEmailNotification: false,
    });

    // Notify new email
    await sendEmail({
      to: user.email,
      subject: `Demo Precision — ${title}`,
      html: profileEmailHtml(title, message),
    });

    // Security alert to old email if email changed
    if (emailChanged) {
      await sendEmail({
        to: oldEmail,
        subject: 'Demo Precision — Security Alert: Email Address Changed',
        html: profileEmailHtml(
          '⚠️ Email Address Changed',
          `Your account email was changed to <strong>${user.email}</strong>. If you did not make this change, please contact our support team immediately as your account may be compromised.`
        ),
      });
    }

    res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
        authProvider: user.authProvider || 'local',
        avatar: user.avatar || '',
      },
      message: 'Profile updated successfully.',
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ message: 'Server error updating profile.' });
  }
});

// ─── CHANGE PASSWORD ──────────────────────────────────
router.put('/password', auth, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword)
      return res.status(400).json({ message: 'Current and new passwords are required.' });
    if (newPassword.length < 8)
      return res.status(400).json({ message: 'New password must be at least 8 characters.' });

    const user = await User.findById(req.user._id).select('+password');
    if (!user) return res.status(404).json({ message: 'User not found.' });
    if (!user.password) return res.status(400).json({ message: 'Password login is not enabled for this account.' });

    let isMatch = false;
    try {
      isMatch = await user.comparePassword(currentPassword);
    } catch (compareErr) {
      console.error('comparePassword error:', compareErr);
      return res.status(500).json({ message: 'Error verifying password. Please try again.' });
    }
    if (!isMatch) return res.status(400).json({ message: 'Current password is incorrect.' });

    user.password = newPassword;
    await user.save();

    const title = 'Password Changed';
    const message = 'Your account password has been changed successfully. If you did not make this change, please contact support immediately.';

    await createNotification({
      userId: user._id,
      type: 'password_changed',
      title,
      message,
      sendEmailNotification: false,
    });

    try {
      await sendEmail({
        to: user.email,
        subject: `Demo Precision — ${title}`,
        html: profileEmailHtml(title, message),
      });
    } catch (emailError) {
      console.error('Password change email failed:', emailError.message);
      // Don't fail the password change if email fails
    }

    res.json({ message: 'Password changed successfully.' });
  } catch (error) {
    console.error('Change password error:', error.message, error.stack);
    res.status(500).json({ message: `Server error changing password: ${error.message}` });
  }
});

export default router;
