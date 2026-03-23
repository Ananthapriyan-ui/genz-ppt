import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import prisma from '../config/database';
import redisClient from '../config/redis';
import { generateOTP, getOTPExpiry } from '../utils/otp.utils';
import { sendOTPEmail, sendPasswordResetEmail, sendWelcomeEmail } from '../services/email.service';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../utils/jwt.utils';
import { sendSuccess, sendError } from '../utils/response.utils';
import { env } from '../config/env';

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
});

export const register = async (req: Request, res: Response) => {
  try {
    const { name, email, password } = registerSchema.parse(req.body);

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) return sendError(res, 'Email already exists');

    const hashedPassword = await bcrypt.hash(password, env.BCRYPT_ROUNDS);
    const otp = generateOTP();
    const otpExpiry = getOTPExpiry();

    await prisma.user.create({
      data: { name, email, password: hashedPassword, otpCode: otp, otpExpiry },
    });

    await sendOTPEmail(email, otp);
    sendSuccess(res, null, 'OTP sent to your email');
  } catch (error) {
    sendError(res, 'Registration failed', 400, error);
  }
};

export const verifyOTP = async (req: Request, res: Response) => {
  try {
    const { email, otp } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user || user.otpCode !== otp) {
      return sendError(res, 'Invalid OTP');
    }

    if (user.otpExpiry && new Date() > user.otpExpiry) {
      return sendError(res, 'OTP has expired');
    }

    await prisma.user.update({
      where: { email },
      data: { isVerified: true, otpCode: null, otpExpiry: null },
    });

    await sendWelcomeEmail(user.email, user.name);

    const accessToken = generateAccessToken(user.id);
    const refreshToken = generateRefreshToken(user.id);

    await redisClient.setex(`refresh_token:${user.id}`, 604800, refreshToken);

    sendSuccess(res, { tokens: { accessToken, refreshToken }, user: { id: user.id, name: user.name, email: user.email, plan: user.plan } }, 'Verified successfully');
  } catch (error) {
    sendError(res, 'Verification failed', 400, error);
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const rateLimitKey = `login_attempts:${ip}`;
    const attempts = await redisClient.incr(rateLimitKey);
    if (attempts === 1) await redisClient.expire(rateLimitKey, 15 * 60);

    if (attempts > 5) {
      return sendError(res, 'Too many login attempts, please try again after 15 minutes', 429);
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !user.password) return sendError(res, 'Invalid credentials');

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) return sendError(res, 'Invalid credentials');

    if (!user.isVerified) {
      const otp = generateOTP();
      await prisma.user.update({
        where: { id: user.id },
        data: { otpCode: otp, otpExpiry: getOTPExpiry() }
      });
      await sendOTPEmail(email, otp);
      return sendError(res, 'Account not verified. New OTP sent', 403, { requiresVerification: true });
    }

    await redisClient.del(rateLimitKey);

    const accessToken = generateAccessToken(user.id);
    const refreshToken = generateRefreshToken(user.id);

    await redisClient.setex(`refresh_token:${user.id}`, 604800, refreshToken);

    sendSuccess(res, { tokens: { accessToken, refreshToken }, user: { id: user.id, name: user.name, email: user.email, plan: user.plan } }, 'Login successful');
  } catch (error) {
    sendError(res, 'Login failed', 400, error);
  }
};

export const refreshToken = async (req: Request, res: Response) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return sendError(res, 'Refresh token required');

    const decoded = verifyRefreshToken(refreshToken);
    const storedToken = await redisClient.get(`refresh_token:${decoded.id}`);

    if (!storedToken || storedToken !== refreshToken) {
       return sendError(res, 'Invalid or expired refresh token', 401);
    }

    const newAccessToken = generateAccessToken(decoded.id);
    const newRefreshToken = generateRefreshToken(decoded.id);

    await redisClient.setex(`refresh_token:${decoded.id}`, 604800, newRefreshToken);

    sendSuccess(res, { tokens: { accessToken: newAccessToken, refreshToken: newRefreshToken } }, 'Token refreshed');
  } catch (error) {
    sendError(res, 'Token refresh failed', 401, error);
  }
};

export const logout = async (req: Request, res: Response) => {
  try {
    const { refreshToken } = req.body;
    if (refreshToken) {
      try {
        const decoded = verifyRefreshToken(refreshToken);
        await redisClient.del(`refresh_token:${decoded.id}`);
      } catch (e) {
      }
    }
    sendSuccess(res, null, 'Logged out successfully');
  } catch (error) {
    sendError(res, 'Logout failed', 400, error);
  }
};

export const forgotPassword = async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return sendError(res, 'User not found');

    const otp = generateOTP();
    await redisClient.setex(`reset_otp:${email}`, 600, otp);

    await sendPasswordResetEmail(email, otp);
    sendSuccess(res, null, 'Password reset instructions sent');
  } catch (error) {
    sendError(res, 'Failed to process forgot password', 400, error);
  }
};

export const resetPassword = async (req: Request, res: Response) => {
  try {
    const { email, otp, newPassword } = req.body;

    const storedOtp = await redisClient.get(`reset_otp:${email}`);
    if (!storedOtp || storedOtp !== otp) {
      return sendError(res, 'Invalid or expired OTP');
    }

    const hashedPassword = await bcrypt.hash(newPassword, env.BCRYPT_ROUNDS);

    const user = await prisma.user.update({
      where: { email },
      data: { password: hashedPassword },
    });

    await redisClient.del(`reset_otp:${email}`);
    await redisClient.del(`refresh_token:${user.id}`);

    sendSuccess(res, null, 'Password reset successfully');
  } catch (error) {
    sendError(res, 'Password reset failed', 400, error);
  }
};
