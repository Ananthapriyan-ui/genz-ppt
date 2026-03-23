import { Response } from 'express';
import prisma from '../config/database';
import { sendSuccess, sendError } from '../utils/response.utils';
import { AuthRequest } from '../middleware/auth.middleware';
import { createOrder as razorpayCreateOrder, verifyPaymentSignature } from '../services/payment.service';
import { sendProUpgradeEmail } from '../services/email.service';

export const createOrder = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user.id;
    const amount = 10000; // ₹100
    const currency = 'INR';

    const order = await razorpayCreateOrder(amount, currency);

    const payment = await prisma.payment.create({
      data: {
        userId,
        razorpayOrderId: order.id,
        amount,
        currency,
        status: 'pending'
      }
    });

    sendSuccess(res, { 
      orderId: order.id, 
      amount, 
      currency,
      paymentId: payment.id
    }, 'Order created');
  } catch (error) {
    sendError(res, 'Failed to create order', 400, error);
  }
};

export const verifyPayment = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user.id;
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;

    const isValid = verifyPaymentSignature(razorpayOrderId, razorpayPaymentId, razorpaySignature);

    if (!isValid) return sendError(res, 'Invalid payment signature');

    await prisma.payment.updateMany({
      where: { razorpayOrderId },
      data: { razorpayPaymentId, status: 'success' }
    });

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30);

    await prisma.user.update({
      where: { id: userId },
      data: { plan: 'PRO', planExpiresAt: expiresAt }
    });

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (user?.email) {
      await sendProUpgradeEmail(user.email);
    }

    sendSuccess(res, null, 'Payment verified and upgraded to Pro');
  } catch (error) {
    sendError(res, 'Failed to verify payment', 400, error);
  }
};

export const getPaymentHistory = async (req: AuthRequest, res: Response) => {
  try {
    const payments = await prisma.payment.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' }
    });
    sendSuccess(res, payments);
  } catch (error) {
    sendError(res, 'Failed to fetch history', 400, error);
  }
};

export const cancelSubscription = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user.id;
    
    await prisma.user.update({
      where: { id: userId },
      data: { planExpiresAt: new Date() } 
    });
    
    sendSuccess(res, null, 'Subscription cancelled successfully');
  } catch (error) {
    sendError(res, 'Failed to cancel subscription', 400, error);
  }
};
