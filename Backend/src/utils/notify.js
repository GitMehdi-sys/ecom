import Notification from '../models/Notification.js';
import User from '../models/User.js';
import sendEmail from './sendEmail.js';

/**
 * Create an in-app notification + optionally send email
 */
export const createNotification = async ({
  userId,
  type,
  title,
  message,
  htmlExtra = '',
  relatedOrder = null,
  sendEmailNotification = true,
}) => {
  try {
    // Create in-app notification
    const notification = await Notification.create({
      user: userId,
      type,
      title,
      message,
      relatedOrder,
    });

    // Send email notification
    if (sendEmailNotification) {
      const user = await User.findById(userId);
      if (user) {
        await sendEmail({
          to: user.email,
          subject: `Demo Precision — ${title}`,
          html: `
            <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #fbf9f8; padding: 40px 20px;">
              <div style="background: white; border-radius: 12px; padding: 32px; box-shadow: 0 4px 20px rgba(0,0,0,0.04);">
                <div style="text-align: center; margin-bottom: 24px;">
                  <h1 style="color: #003b93; font-size: 26px; margin: 0; letter-spacing: -0.5px;">Demo<span style="color: #0088ff;">.</span></h1>
                  <p style="color: #737785; font-size: 10px; text-transform: uppercase; letter-spacing: 3px; margin-top: 6px;">Precision Engineering</p>
                </div>
                <hr style="border: none; border-top: 1px solid #f0eded; margin: 20px 0;" />
                <h2 style="color: #1b1c1c; font-size: 20px; margin-bottom: 12px;">${title}</h2>
                <p style="color: #434653; font-size: 14px; line-height: 1.6;">${message}</p>
                ${htmlExtra}
                <hr style="border: none; border-top: 1px solid #f0eded; margin: 32px 0 24px 0;" />
                <p style="color: #737785; font-size: 10px; text-align: center; text-transform: uppercase; letter-spacing: 2px;">
                  © ${new Date().getFullYear()} Demo Precision. All rights reserved.<br/>
                  <a href="${process.env.FRONTEND_URL}" style="color: #003b93; text-decoration: none;">Visit Store</a>
                </p>
              </div>
            </div>
          `,
        });
      }
    }

    return notification;
  } catch (error) {
    console.error('❌ Notification error:', error.message);
    return null;
  }
};

/**
 * Notify all managers
 */
export const notifyManagers = async ({ type, title, message, relatedOrder = null }) => {
  try {
    const managers = await User.find({ role: 'manager' });
    const promises = managers.map(m =>
      createNotification({
        userId: m._id,
        type,
        title,
        message,
        relatedOrder,
      })
    );
    await Promise.all(promises);
  } catch (error) {
    console.error('❌ Manager notification error:', error.message);
  }
};
