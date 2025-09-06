import { createTransport } from 'nodemailer';
// src/lib/otp.ts

import { db } from '@/db'
import { otpVerifications } from '@/db/schema'
import { eq, and, gt } from 'drizzle-orm'

export function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString()
}

export async function createOTP(userId: bigint): Promise<string> {
  const otp = generateOTP()
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000) // 10 minutes

  await db.insert(otpVerifications).values({
    userId,
    otp,
    expiresAt,
  })

  return otp
}

export async function verifyOTP(userId: bigint, otp: string): Promise<boolean> {
  const verification = await db
    .select()
    .from(otpVerifications)
    .where(
      and(
        eq(otpVerifications.userId, userId),
        eq(otpVerifications.otp, otp),
        eq(otpVerifications.isUsed, false),
        gt(otpVerifications.expiresAt, new Date())
      )
    )
    .limit(1)

  if (verification.length === 0) {
    return false
  }

  // Mark OTP as used
  await db
    .update(otpVerifications)
    .set({ isUsed: true })
    .where(eq(otpVerifications.id, verification[0].id))

  return true
}


const transporter = createTransport({
  host: process.env.NODEMAILER_HOST,
  port: parseInt(process.env.NODEMAILER_PORT as string, 10),
  secure: true,
  auth: {
    user: process.env.NODEMAILER_EMAIL_USER,
    pass: process.env.NODEMAILER_EMAIL_PASSWORD,
  },
});


export async function sendOTPEmail(email: string, otp: string): Promise<void> {


  // Define the email content
  const mailOptions = {
    from: process.env.FROM_EMAIL,
    to: email,
    subject: 'OTP Verification - Wholesale Jeans System',
    html: `
      <h2>Email Verification</h2>
      <p>Your One-Time Password (OTP) for email verification is: <strong>${otp}</strong></p>
      <p>This OTP will expire in 10 minutes. Do not share it with anyone.</p>
    `,
  };

  try {
    // Send the email
    await transporter.sendMail(mailOptions);
    console.log(`Successfully sent OTP to ${email}`);
  } catch (error) {
    console.error(`Failed to send email to ${email}:`, error);
  }
}


export async function sendWelcomeEmail(email: string, tempPassword: string): Promise<void> {
  const mailOptions = {
    from: process.env.FROM_EMAIL,
    to: email,
    subject: 'Welcome to Wholesale Jeans System!',
    html: `
      <h2>Welcome, Salesperson! 👋</h2>
      <p>A new account has been created for you. Here are your login details:</p>
      <ul>
        <li><strong>Username:</strong> ${email}</li>
        <li><strong>Temporary Password:</strong> <strong>${tempPassword}</strong></li>
      </ul>
      <p><strong>Instructions:</strong></p>
      <ol>
        <li>Log in with the username and temporary password provided above.</li>
        <li>You will be prompted to verify your email address.</li>
        <li>You will be required to change your password upon your first login.</li>
      </ol>
      <p>Thank you!</p>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`Successfully sent welcome email to ${email}`);
  } catch (error) {
    console.error(`Failed to send welcome email to ${email}:`, error);
    throw new Error('Failed to send welcome email.');
  }
}