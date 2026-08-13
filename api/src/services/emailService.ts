import { Resend } from 'resend';
import dotenv from 'dotenv';
import { escapeHtml, maskEmail } from '../lib/pii.js';
import { loadSmtpConfig, sendViaSmtp } from './smtpService.js';

dotenv.config();

const resend = new Resend(process.env.RESEND_API_KEY || 'placeholder');
const fromEmail = process.env.FROM_EMAIL || 'noreply@nexpert.co.nz';
const fromName = 'Nexpert';

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

/**
 * Delivery order: an admin-configured default SMTP profile wins, then the
 * Resend API, then a redacted dev-mode log. Every template below escapes the
 * user-supplied values it interpolates — a display name is untrusted markup.
 */
async function sendEmail(options: EmailOptions) {
  const smtpConfig = await loadSmtpConfig().catch((err) => {
    console.error('Failed to load SMTP profile, falling back to Resend:', err);
    return null;
  });

  if (smtpConfig) {
    try {
      await sendViaSmtp(smtpConfig, options);
      return { success: true, transport: 'smtp' as const };
    } catch (error) {
      console.error(`SMTP delivery failed for ${maskEmail(options.to)}, falling back to Resend:`, error);
    }
  }

  if (!process.env.RESEND_API_KEY) {
    // Redact PII in dev logs: do not log recipient or full body
    console.log('Email would be sent (dev mode):', {
      to: maskEmail(options.to),
      subject: options.subject,
      bodyLength: options.html?.length ?? 0,
    });
    return { success: true, dev: true };
  }

  try {
    const result = await resend.emails.send({
      from: `${fromName} <${fromEmail}>`,
      to: options.to,
      subject: options.subject,
      html: options.html,
      text: options.text,
    });

    return { success: true, id: result.data?.id, transport: 'resend' as const };
  } catch (error) {
    console.error('Failed to send email:', error);
    return { success: false, error };
  }
}

/** Exposed so the admin console can send a test message through a profile. */
export async function sendRawEmail(options: EmailOptions) {
  return sendEmail(options);
}

// Email templates
export async function sendWelcomeEmail(email: string, name: string) {
  const subject = 'Welcome to Nexpert!';
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .header h1 { color: white; margin: 0; }
        .content { background: #fff; padding: 30px; border: 1px solid #e2e8f0; border-radius: 0 0 10px 10px; }
        .button { display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
        .footer { text-align: center; color: #718096; font-size: 12px; margin-top: 20px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Welcome to Nexpert!</h1>
        </div>
        <div class="content">
          <p>Hi ${escapeHtml(name)},</p>
          <p>Thank you for joining Nexpert! We're excited to help you plan your academic journey and achieve your university goals.</p>
          <p>Here's what you can do next:</p>
          <ul>
            <li>Complete your student profile</li>
            <li>Take our career assessment</li>
            <li>Explore university options</li>
            <li>Chat with our AI counselor</li>
          </ul>
          <p style="text-align: center;">
            <a href="${process.env.FRONTEND_URL}/dashboard" class="button">Get Started</a>
          </p>
          <p>If you have any questions, just reply to this email!</p>
          <p>Best regards,<br>The Nexpert Team</p>
        </div>
        <div class="footer">
          <p>Nexpert - Your Academic Journey Starts Here</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({ to: email, subject, html });
}

export async function sendPasswordResetEmail(email: string, name: string, resetToken: string) {
  const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;
  const subject = 'Reset Your Nexpert Password';
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .header h1 { color: white; margin: 0; }
        .content { background: #fff; padding: 30px; border: 1px solid #e2e8f0; border-radius: 0 0 10px 10px; }
        .button { display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
        .footer { text-align: center; color: #718096; font-size: 12px; margin-top: 20px; }
        .warning { background: #fff5f5; border: 1px solid #feb2b2; padding: 15px; border-radius: 6px; color: #c53030; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Password Reset</h1>
        </div>
        <div class="content">
          <p>Hi ${escapeHtml(name)},</p>
          <p>We received a request to reset your Nexpert password. Click the button below to create a new password:</p>
          <p style="text-align: center;">
            <a href="${resetUrl}" class="button">Reset Password</a>
          </p>
          <p class="warning">
            This link will expire in 1 hour. If you didn't request a password reset, please ignore this email or contact support if you're concerned about your account security.
          </p>
          <p>Best regards,<br>The Nexpert Team</p>
        </div>
        <div class="footer">
          <p>Nexpert - Your Academic Journey Starts Here</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({ to: email, subject, html });
}

export async function sendReferralRewardEmail(
  email: string,
  name: string,
  referredName: string,
  rewardMonths: number
) {
  const subject = `You earned ${rewardMonths} free month${rewardMonths > 1 ? 's' : ''}!`;
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #48bb78 0%, #38a169 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .header h1 { color: white; margin: 0; }
        .content { background: #fff; padding: 30px; border: 1px solid #e2e8f0; border-radius: 0 0 10px 10px; }
        .reward-box { background: #f0fff4; border: 2px solid #48bb78; padding: 20px; border-radius: 10px; text-align: center; margin: 20px 0; }
        .reward-box h2 { color: #22543d; margin: 0; }
        .button { display: inline-block; background: #48bb78; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
        .footer { text-align: center; color: #718096; font-size: 12px; margin-top: 20px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Referral Reward!</h1>
        </div>
        <div class="content">
          <p>Hi ${escapeHtml(name)},</p>
          <p>Great news! ${escapeHtml(referredName)} just subscribed using your referral link.</p>
          <div class="reward-box">
            <h2>${rewardMonths} Free Month${rewardMonths > 1 ? 's' : ''}</h2>
            <p>Added to your subscription!</p>
          </div>
          <p>Keep sharing your referral link to earn more rewards:</p>
          <p style="text-align: center;">
            <a href="${process.env.FRONTEND_URL}/referrals" class="button">View Your Referrals</a>
          </p>
          <p>Best regards,<br>The Nexpert Team</p>
        </div>
        <div class="footer">
          <p>Nexpert - Your Academic Journey Starts Here</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({ to: email, subject, html });
}

export async function sendSubscriptionConfirmationEmail(
  email: string,
  name: string,
  tier: string,
  endDate: string
) {
  const subject = `Welcome to Nexpert ${tier}!`;
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .header h1 { color: white; margin: 0; }
        .content { background: #fff; padding: 30px; border: 1px solid #e2e8f0; border-radius: 0 0 10px 10px; }
        .subscription-box { background: #ebf8ff; border: 2px solid #4299e1; padding: 20px; border-radius: 10px; margin: 20px 0; }
        .button { display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
        .footer { text-align: center; color: #718096; font-size: 12px; margin-top: 20px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Subscription Confirmed!</h1>
        </div>
        <div class="content">
          <p>Hi ${escapeHtml(name)},</p>
          <p>Thank you for subscribing to Nexpert ${escapeHtml(tier)}!</p>
          <div class="subscription-box">
            <p><strong>Plan:</strong> Nexpert ${escapeHtml(tier)}</p>
            <p><strong>Next billing date:</strong> ${escapeHtml(endDate)}</p>
          </div>
          <p>You now have access to all ${escapeHtml(tier)} features. Here's what you can do:</p>
          <ul>
            <li>Unlimited AI chatbot conversations</li>
            <li>Strategic plan generation</li>
            <li>Assessment-based recommendations</li>
            <li>Export to PDF</li>
            <li>And much more!</li>
          </ul>
          <p style="text-align: center;">
            <a href="${process.env.FRONTEND_URL}/dashboard" class="button">Go to Dashboard</a>
          </p>
          <p>Best regards,<br>The Nexpert Team</p>
        </div>
        <div class="footer">
          <p>Nexpert - Your Academic Journey Starts Here</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({ to: email, subject, html });
}

export async function sendEmailVerificationEmail(email: string, name: string, verificationToken: string) {
  const verifyUrl = `${process.env.FRONTEND_URL}/verify-email?token=${verificationToken}`;
  const subject = 'Verify Your Nexpert Email';
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .header h1 { color: white; margin: 0; }
        .content { background: #fff; padding: 30px; border: 1px solid #e2e8f0; border-radius: 0 0 10px 10px; }
        .button { display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
        .footer { text-align: center; color: #718096; font-size: 12px; margin-top: 20px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Verify Your Email</h1>
        </div>
        <div class="content">
          <p>Hi ${escapeHtml(name)},</p>
          <p>Please verify your email address by clicking the button below:</p>
          <p style="text-align: center;">
            <a href="${verifyUrl}" class="button">Verify Email</a>
          </p>
          <p>This link will expire in 24 hours.</p>
          <p>If you didn't create a Nexpert account, you can safely ignore this email.</p>
          <p>Best regards,<br>The Nexpert Team</p>
        </div>
        <div class="footer">
          <p>Nexpert - Your Academic Journey Starts Here</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({ to: email, subject, html });
}

// GDPR Email Templates

export async function sendDataExportReady(email: string, name: string) {
  const subject = 'Your Nexpert Data Export is Ready';
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .header h1 { color: white; margin: 0; }
        .content { background: #fff; padding: 30px; border: 1px solid #e2e8f0; border-radius: 0 0 10px 10px; }
        .button { display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
        .footer { text-align: center; color: #718096; font-size: 12px; margin-top: 20px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Data Export Ready</h1>
        </div>
        <div class="content">
          <p>Hi ${escapeHtml(name)},</p>
          <p>Your data export is ready. Download link expires in 7 days.</p>
          <p style="text-align: center;">
            <a href="${process.env.FRONTEND_URL}/settings/privacy" class="button">Download Data</a>
          </p>
          <p>GDPR Article 20 - Right to Data Portability</p>
        </div>
        <div class="footer">
          <p>Nexpert</p>
        </div>
      </div>
    </body>
    </html>
  `;
  return sendEmail({ to: email, subject, html });
}

export async function sendDeletionConfirmation(email: string, verificationToken: string) {
  const confirmUrl = `${process.env.FRONTEND_URL}/confirm-deletion?token=${verificationToken}`;
  const subject = 'Confirm Account Deletion - Nexpert';
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #e53e3e; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .header h1 { color: white; margin: 0; }
        .content { background: #fff; padding: 30px; border: 1px solid #e2e8f0; border-radius: 0 0 10px 10px; }
        .button { display: inline-block; background: #e53e3e; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Account Deletion</h1>
        </div>
        <div class="content">
          <p>Click below to confirm account deletion. This link expires in 24 hours.</p>
          <p style="text-align: center;">
            <a href="${confirmUrl}" class="button">Confirm Deletion</a>
          </p>
          <p><strong>Warning: This is irreversible!</strong></p>
        </div>
      </div>
    </body>
    </html>
  `;
  return sendEmail({ to: email, subject, html });
}

export async function sendDeletionComplete(email: string) {
  const subject = 'Account Deleted - Nexpert';
  const html = `
    <!DOCTYPE html>
    <html>
    <body style="font-family: sans-serif; padding: 20px;">
      <h1>Account Deleted</h1>
      <p>Your Nexpert account has been deleted. Some anonymized records retained for legal compliance.</p>
      <p>Thank you for using Nexpert.</p>
    </body>
    </html>
  `;
  return sendEmail({ to: email, subject, html });
}

export async function sendSubscriptionConfirmation(
  email: string, name: string, tier: string, endDate: string
) {
  return sendSubscriptionConfirmationEmail(email, name, tier, endDate);
}

// Export service object
export const emailService = {
  sendWelcomeEmail,
  sendPasswordResetEmail,
  sendReferralRewardEmail,
  sendSubscriptionConfirmationEmail,
  sendEmailVerificationEmail,
  sendDataExportReady,
  sendDeletionConfirmation,
  sendDeletionComplete,
  sendSubscriptionConfirmation,
};

export default emailService;
