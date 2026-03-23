import { Response } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import prisma from '../config/database';
import { sendSuccess, sendError } from '../utils/response.utils';
import { AuthRequest } from '../middleware/auth.middleware';
import { env } from '../config/env';

export const getProfile = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user.id;
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, email: true, avatar: true, plan: true, planExpiresAt: true }
    });

    if (!user) return sendError(res, 'User not found', 404);

    const now = new Date();
    const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const stats = {
      totalPresentations: await prisma.presentation.count({ where: { userId } }),
      totalSlides: await prisma.slide.count({ where: { presentation: { userId } } }),
      presentationsThisMonth: await prisma.presentation.count({
        where: { userId, createdAt: { gte: currentMonthStart } }
      }),
    };

    const remainingFree = user.plan === 'FREE' ? Math.max(0, 5 - stats.presentationsThisMonth) : 'unlimited';

    sendSuccess(res, { user, stats: { ...stats, remainingFree } });
  } catch (error) {
    sendError(res, 'Failed to fetch profile', 400, error);
  }
};

const updateProfileSchema = z.object({
  name: z.string().min(2).optional(),
  avatar: z.string().url().optional(),
});

export const updateProfile = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user.id;
    const updates = updateProfileSchema.parse(req.body);

    const user = await prisma.user.update({
      where: { id: userId },
      data: updates,
      select: { id: true, name: true, email: true, avatar: true, plan: true }
    });

    sendSuccess(res, { user }, 'Profile updated');
  } catch (error) {
    sendError(res, 'Failed to update profile', 400, error);
  }
};

export const changePassword = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user.id;
    const { currentPassword, newPassword } = req.body;

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user || !user.password) return sendError(res, 'User not found');

    const isValid = await bcrypt.compare(currentPassword, user.password);
    if (!isValid) return sendError(res, 'Incorrect current password');

    const hashedPassword = await bcrypt.hash(newPassword, env.BCRYPT_ROUNDS);
    await prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword }
    });

    sendSuccess(res, null, 'Password changed successfully');
  } catch (error) {
    sendError(res, 'Failed to change password', 400, error);
  }
};

export const deleteAccount = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user.id;
    const { password } = req.body;

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user || !user.password) return sendError(res, 'User not found');

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) return sendError(res, 'Incorrect password');

    await prisma.user.delete({ where: { id: userId } });

    sendSuccess(res, null, 'Account deleted');
  } catch (error) {
    sendError(res, 'Failed to delete account', 400, error);
  }
};
