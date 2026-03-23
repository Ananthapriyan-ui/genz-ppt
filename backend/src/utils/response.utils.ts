import { Response } from 'express';

export const sendSuccess = (res: Response, data: any, message: string = 'Success') => {
  return res.status(200).json({ success: true, data, message });
};

export const sendError = (res: Response, message: string, statusCode: number = 400, error?: any) => {
  return res.status(statusCode).json({ success: false, error, message });
};
