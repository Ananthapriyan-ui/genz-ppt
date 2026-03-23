import { Response } from 'express';
import { sendSuccess, sendError } from '../utils/response.utils';
import { AuthRequest } from '../middleware/auth.middleware';
import { exportToPDF as pdfExport, exportToPPTX as pptxExport, exportToPNGs } from '../services/export.service';
import { env } from '../config/env';

export const exportPDF = async (req: AuthRequest, res: Response) => {
  try {
    const { presentationId } = req.body;
    const isFreePlan = req.user.plan === 'FREE';

    const url = await pdfExport(presentationId, isFreePlan, env.FRONTEND_URL);

    sendSuccess(res, { downloadUrl: url }, 'PDF exported');
  } catch (error) {
    sendError(res, 'Failed to export PDF', 400, error);
  }
};

export const exportPPTX = async (req: AuthRequest, res: Response) => {
  try {
    const { presentationId } = req.body;
    
    const url = await pptxExport(presentationId);

    sendSuccess(res, { downloadUrl: url }, 'PPTX exported');
  } catch (error) {
    sendError(res, 'Failed to export PPTX', 400, error);
  }
};

export const exportPNG = async (req: AuthRequest, res: Response) => {
  try {
    const { presentationId } = req.body;
    const isFreePlan = req.user.plan === 'FREE';

    const buffer = await exportToPNGs(presentationId, isFreePlan, env.FRONTEND_URL);

    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', `attachment; filename="export.zip"`);
    res.send(buffer);
  } catch (error) {
    sendError(res, 'Failed to export PNG screenshots', 400, error);
  }
};
