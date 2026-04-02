import { Router } from 'express';
import User from '../models/User.js';
import Order from '../models/Order.js';
import Cart from '../models/Cart.js';
import { auth, manager } from '../middleware/auth.js';
import { createNotification } from '../utils/notify.js';
import sendEmail from '../utils/sendEmail.js';

const router = Router();

// ─── GET ALL USERS (Manager) ──────────────────────────
router.get('/', auth, manager, async (req, res) => {
  try {
    const users = await User.find()
      .select('-verificationToken -resetPasswordToken -resetPasswordExpires')
      .sort({ createdAt: -1 })
      .lean();

    // Single aggregation instead of N+1 queries
    const orderStats = await Order.aggregate([
      { $group: { _id: '$user', orderCount: { $sum: 1 }, totalSpent: { $sum: '$total' } } },
    ]);
    const statsMap = Object.fromEntries(orderStats.map(s => [s._id.toString(), s]));

    const usersWithStats = users.map(user => ({
      ...user,
      orderCount: statsMap[user._id.toString()]?.orderCount || 0,
      totalSpent: statsMap[user._id.toString()]?.totalSpent || 0,
    }));

    res.json({ users: usersWithStats });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ message: 'Server error fetching users.' });
  }
});

// ─── GET USER DETAILS (Manager) ───────────────────────
router.get('/:id', auth, manager, async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-verificationToken -resetPasswordToken -resetPasswordExpires');
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    const orders = await Order.find({ user: user._id }).sort({ createdAt: -1 });

    res.json({ user, orders });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ message: 'Server error fetching user.' });
  }
});

// ─── UPDATE USER ROLE (Manager) ───────────────────────
router.put('/:id/role', auth, manager, async (req, res) => {
  try {
    const { role } = req.body;
    if (!['customer', 'manager'].includes(role)) {
      return res.status(400).json({ message: 'Role must be "customer" or "manager".' });
    }

    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot change your own role.' });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true }
    ).select('-verificationToken -resetPasswordToken -resetPasswordExpires');

    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    await createNotification({
      userId: user._id,
      type: 'general',
      title: 'Role Updated',
      message: `Your account role has been updated to: ${role.charAt(0).toUpperCase() + role.slice(1)}.`,
    });

    res.json({ user, message: `User role updated to ${role}.` });
  } catch (error) {
    console.error('Update role error:', error);
    res.status(500).json({ message: 'Server error updating user role.' });
  }
});

// ─── SEND CUSTOM EMAIL (Manager) ──────────────────────
router.post('/:id/email', auth, manager, async (req, res) => {
  try {
    const { subject, message } = req.body;
    if (!subject || !message) {
      return res.status(400).json({ message: 'Subject and message are required.' });
    }

    const user = await User.findById(req.params.id)
      .select('-verificationToken -resetPasswordToken -resetPasswordExpires');

    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    const emailHtml = `
      <div style="font-family:'Segoe UI',Arial,sans-serif;max-width:600px;margin:0 auto;background:#fbf9f8;padding:40px 20px;">
        <div style="background:white;border-radius:12px;padding:32px;box-shadow:0 4px 20px rgba(0,0,0,0.04);">
          <div style="text-align:center;margin-bottom:24px;">
            <h1 style="color:#003b93;font-size:26px;margin:0;">Demo<span style="color:#0088ff;">.</span></h1>
            <p style="color:#737785;font-size:10px;text-transform:uppercase;letter-spacing:3px;margin-top:6px;">Precision Engineering</p>
          </div>
          <hr style="border:none;border-top:1px solid #f0eded;margin:20px 0;"/>
          <h2 style="color:#1b1c1c;font-size:20px;margin-bottom:12px;">${subject}</h2>
          <p style="color:#434653;font-size:14px;line-height:1.6;white-space:pre-wrap;">${message}</p>
          <hr style="border:none;border-top:1px solid #f0eded;margin:32px 0 24px 0;"/>
          <p style="color:#737785;font-size:10px;text-align:center;text-transform:uppercase;letter-spacing:2px;">
            © ${new Date().getFullYear()} Demo Precision. All rights reserved.
          </p>
        </div>
      </div>
    `;

    await sendEmail({
      to: user.email,
      subject: `Demo Precision — ${subject}`,
      html: emailHtml,
    });

    res.json({ message: 'Email sent successfully.' });
  } catch (error) {
    console.error('Send custom email error:', error.message);
    res.status(500).json({ message: 'Server error sending email.' });
  }
});

// ─── DELETE USER (Manager) ────────────────────────────
router.delete('/:id', auth, manager, async (req, res) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot delete your own account.' });
    }

    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    await Cart.deleteOne({ user: req.params.id });

    res.json({ message: 'User deleted successfully.' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ message: 'Server error deleting user.' });
  }
});

export default router;
