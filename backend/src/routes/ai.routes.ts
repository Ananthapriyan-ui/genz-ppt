import { Router } from 'express';
import {
  improveSlide,
  regenerateSlide,
  generateSuggestions,
  generateSpeakerNotes,
  chatWithAI
} from '../controllers/ai.controller';
import { authenticate } from '../middleware/auth.middleware';
import { checkProPlan } from '../middleware/plan.middleware';

const router = Router();

router.use(authenticate);

router.post('/improve-slide', improveSlide);
router.post('/regenerate-slide', checkProPlan, regenerateSlide);
router.post('/suggestions', generateSuggestions);
router.post('/speaker-notes', generateSpeakerNotes);
router.post('/chat', chatWithAI);

export default router;
