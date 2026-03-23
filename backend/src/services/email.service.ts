import nodemailer from 'nodemailer';
import { env } from '../config/env';

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: env.GMAIL_USER,
    pass: env.GMAIL_APP_PASSWORD,
  },
});

export const sendOTPEmail = async (email: string, otp: string) => {
  const html = `
    <div style="font-family: sans-serif; background: linear-gradient(to right, #2563eb, #7c3aed); padding: 20px; color: white; text-align: center;">
      <h1>GenZ PPT Authentication</h1>
    </div>
    <div style="padding: 20px; border: 1px solid #e5e7eb; border-radius: 8px; margin-top: 20px;">
      <h2>Your Verification Code</h2>
      <div style="font-size: 32px; font-weight: bold; background: #f3f4f6; padding: 10px; text-align: center; letter-spacing: 5px; border-radius: 8px;">
        ${otp}
      </div>
      <p style="color: #ef4444; font-weight: bold; margin-top: 20px;">This code expires in 10 minutes.</p>
    </div>
  `;
  await transporter.sendMail({
    from: `"GenZ PPT" <${env.GMAIL_USER}>`,
    to: email,
    subject: 'Your GenZ PPT Verification Code',
    html,
  });
};

export const sendWelcomeEmail = async (email: string, name: string) => {
  const html = `
    <div style="font-family: sans-serif; padding: 20px;">
      <h1>Welcome to GenZ PPT, ${name}! 🎉</h1>
      <p>Start creating amazing AI-powered presentations instantly.</p>
      <h3>Quick Start Guide:</h3>
      <ol>
        <li>Enter your presentation prompt</li>
        <li>Review the AI-generated outline</li>
        <li>Generate and edit your slides!</li>
      </ol>
      <a href="${env.FRONTEND_URL}/dashboard" style="display: inline-block; background: #2563eb; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Create Your First Presentation</a>
    </div>
  `;
  await transporter.sendMail({
    from: `"GenZ PPT" <${env.GMAIL_USER}>`,
    to: email,
    subject: 'Welcome to GenZ PPT! 🎉',
    html,
  });
};

export const sendProUpgradeEmail = async (email: string) => {
  const html = `
    <div style="font-family: sans-serif; padding: 20px;">
      <h1>Welcome to GenZ PPT Pro! 🚀</h1>
      <p>Your account has been upgraded successfully.</p>
      <ul>
        <li>Unlimited AI Generations</li>
        <li>Premium Export Options (PPTX, high-res PDF)</li>
        <li>Advanced slide regeneration</li>
      </ul>
      <p>Next billing cycle: 30 days from today (₹100)</p>
    </div>
  `;
  await transporter.sendMail({
    from: `"GenZ PPT" <${env.GMAIL_USER}>`,
    to: email,
    subject: 'GenZ PPT Pro Upgrade Confirmation',
    html,
  });
};

export const sendPasswordResetEmail = async (email: string, otp: string) => {
  const html = `
    <div style="font-family: sans-serif; padding: 20px;">
      <h2>Password Reset Request</h2>
      <p>Your password reset code is:</p>
      <div style="font-size: 24px; font-weight: bold; background: #f3f4f6; padding: 10px; width: fit-content; border-radius: 8px;">
        ${otp}
      </div>
      <p style="color: #6b7280; margin-top: 15px;">If you didn't request this, you can safely ignore this email.</p>
    </div>
  `;
  await transporter.sendMail({
    from: `"GenZ PPT" <${env.GMAIL_USER}>`,
    to: email,
    subject: 'Reset your GenZ PPT password',
    html,
  });
};
