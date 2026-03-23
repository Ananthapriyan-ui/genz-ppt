import { Router } from 'express';
import {
  exportPDF,
  exportPPTX,
  exportPNG
} from '../controllers/export.controller';
import { authenticate } from '../middleware/auth.middleware';
import { checkProPlan } from '../middleware/plan.middleware';

const router = Router();

router.use(authenticate);

router.post('/pdf', exportPDF);
router.post('/pptx', checkProPlan, exportPPTX);
router.post('/png', checkProPlan, exportPNG);

export default router;
