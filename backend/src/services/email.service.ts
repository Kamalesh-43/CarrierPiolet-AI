import nodemailer from 'nodemailer';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Configure Nodemailer transporter
// In production, configure SMTP details in environment variables
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.example.com',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER || 'user@example.com',
    pass: process.env.SMTP_PASS || 'password',
  },
});

export const sendEmail = async (to: string, subject: string, html: string) => {
  try {
    const info = await transporter.sendMail({
      from: `"CareerPilot AI" <${process.env.SMTP_FROM || 'noreply@careerpilot.ai'}>`,
      to,
      subject,
      html,
    });
    console.log('Message sent: %s', info.messageId);
    return true;
  } catch (error) {
    console.error('Error sending email:', error);
    return false;
  }
};

export const sendWelcomeEmail = async (to: string, name: string) => {
  const subject = 'Welcome to CareerPilot AI!';
  const clientUrl = process.env.CLIENT_URL || 'http://localhost:3000';
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #ddd; border-radius: 8px;">
      <h2 style="color: #4F46E5;">Welcome to CareerPilot AI, ${name}!</h2>
      <p>We're thrilled to have you on board. CareerPilot AI is your ultimate platform to bridge your skill gaps and land your dream job.</p>
      <p>Here are a few things you can do to get started:</p>
      <ul>
        <li>Upload your Resume for AI Analysis</li>
        <li>Connect your GitHub account</li>
        <li>Generate your personalized Learning Roadmap</li>
      </ul>
      <a href="${clientUrl}/dashboard" style="display: inline-block; padding: 10px 20px; background-color: #4F46E5; color: #fff; text-decoration: none; border-radius: 5px;">Go to Dashboard</a>
      <p>Best regards,<br/>The CareerPilot AI Team</p>
    </div>
  `;
  return sendEmail(to, subject, html);
};

export const sendPasswordResetEmail = async (to: string, token: string) => {
  const subject = 'Password Reset - CareerPilot AI';
  const clientUrl = process.env.CLIENT_URL || 'http://localhost:3000';
  const resetLink = `${clientUrl}/reset-password?token=${token}`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #ddd; border-radius: 8px;">
      <h2 style="color: #4F46E5;">Password Reset Request</h2>
      <p>You requested a password reset. Click the button below to reset your password:</p>
      <a href="${resetLink}" style="display: inline-block; padding: 10px 20px; background-color: #4F46E5; color: #fff; text-decoration: none; border-radius: 5px;">Reset Password</a>
      <p>If you didn't request this, please ignore this email.</p>
      <p>Best regards,<br/>The CareerPilot AI Team</p>
    </div>
  `;
  return sendEmail(to, subject, html);
};

export const sendWeeklyReportEmail = async (to: string, name: string, reportId: string) => {
  const subject = 'Your Weekly Progress Report is Ready!';
  const clientUrl = process.env.CLIENT_URL || 'http://localhost:3000';
  const reportLink = `${clientUrl}/reports/weekly/${reportId}`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #ddd; border-radius: 8px;">
      <h2 style="color: #4F46E5;">Weekly Progress Report</h2>
      <p>Hi ${name}, your AI-powered weekly report is ready!</p>
      <p>Discover your learning progress, resume score changes, and new recommendations.</p>
      <a href="${reportLink}" style="display: inline-block; padding: 10px 20px; background-color: #4F46E5; color: #fff; text-decoration: none; border-radius: 5px;">View Report</a>
      <p>Keep up the great work!<br/>The CareerPilot AI Team</p>
    </div>
  `;
  return sendEmail(to, subject, html);
};
