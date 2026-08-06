const nodemailer = require('nodemailer');
const config = require('../config');
const logger = require('../utils/logger');

let transporter = null;

/**
 * Get or create the email transporter.
 */
function getTransporter() {
  if (transporter) return transporter;

  if (!config.email.user || !config.email.pass) {
    logger.warn('SMTP credentials not configured. Email sending disabled.');
    return null;
  }

  transporter = nodemailer.createTransport({
    host: config.email.host,
    port: config.email.port,
    secure: config.email.port === 465,
    auth: {
      user: config.email.user,
      pass: config.email.pass,
    },
  });

  return transporter;
}

/**
 * Send an email.
 */
async function sendEmail(to, subject, html) {
  const transport = getTransporter();
  if (!transport) {
    logger.warn(`Email not sent (no SMTP config): ${subject} -> ${to}`);
    return;
  }

  await transport.sendMail({
    from: config.email.from,
    to,
    subject,
    html,
  });

  logger.info(`Email sent: ${subject} -> ${to}`);
}

/**
 * Send email verification link.
 */
async function sendVerificationEmail(email, token) {
  const verifyUrl = `${config.clientUrl}/verify-email?token=${token}`;

  const html = `
    <div style="font-family: 'Inter', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px;">
      <div style="text-align: center; margin-bottom: 32px;">
        <h1 style="color: #10b981; font-size: 28px; margin: 0;">Nexeon CRM</h1>
      </div>
      <div style="background: #f8fafc; border-radius: 12px; padding: 32px; border: 1px solid #e2e8f0;">
        <h2 style="color: #1e293b; margin-top: 0;">Verify Your Email</h2>
        <p style="color: #475569; line-height: 1.6;">
          Thanks for signing up! Please verify your email address by clicking the button below.
        </p>
        <div style="text-align: center; margin: 32px 0;">
          <a href="${verifyUrl}" style="background: #10b981; color: white; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: 600; display: inline-block;">
            Verify Email
          </a>
        </div>
        <p style="color: #94a3b8; font-size: 14px;">
          If the button doesn't work, copy and paste this link into your browser:<br/>
          <a href="${verifyUrl}" style="color: #10b981;">${verifyUrl}</a>
        </p>
      </div>
    </div>
  `;

  await sendEmail(email, 'Verify your Nexeon CRM email', html);
}

/**
 * Send password reset link.
 */
async function sendPasswordResetEmail(email, token) {
  const resetUrl = `${config.clientUrl}/reset-password?token=${token}`;

  const html = `
    <div style="font-family: 'Inter', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px;">
      <div style="text-align: center; margin-bottom: 32px;">
        <h1 style="color: #10b981; font-size: 28px; margin: 0;">Nexeon CRM</h1>
      </div>
      <div style="background: #f8fafc; border-radius: 12px; padding: 32px; border: 1px solid #e2e8f0;">
        <h2 style="color: #1e293b; margin-top: 0;">Reset Your Password</h2>
        <p style="color: #475569; line-height: 1.6;">
          We received a request to reset your password. Click the button below to set a new password.
        </p>
        <div style="text-align: center; margin: 32px 0;">
          <a href="${resetUrl}" style="background: #10b981; color: white; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: 600; display: inline-block;">
            Reset Password
          </a>
        </div>
        <p style="color: #94a3b8; font-size: 14px;">
          This link expires in 1 hour. If you didn't request this, you can safely ignore this email.
        </p>
      </div>
    </div>
  `;

  await sendEmail(email, 'Reset your Nexeon CRM password', html);
}

module.exports = {
  sendEmail,
  sendVerificationEmail,
  sendPasswordResetEmail,
};
