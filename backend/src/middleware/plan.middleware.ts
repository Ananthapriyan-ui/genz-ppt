import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth.middleware';

export const checkProPlan = (req: AuthRequest, res: Response, next: NextFunction) => {
  const user = req.user;

  if (!user) {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }

  const isPro = user.plan === 'PRO' && user.planExpiresAt && new Date(user.planExpiresAt) > new Date();

  if (!isPro) {
    return res.status(403).json({
      success: false,
      error: 'PRO_REQUIRED',
      message: 'Upgrade to Pro for ₹100/month to unlock this feature',
      upgradeUrl: '/upgrade'
    });
  }

  next();
};
