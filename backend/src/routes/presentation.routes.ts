import { Router } from 'express';
import {
  requestGeneration,
  confirmGeneration,
  getPresentations,
  getPresentation,
  updatePresentation,
  deletePresentation,
  updateSlide,
  addSlide,
  deleteSlide,
  reorderSlides,
  sharePresentation,
  viewSharedPresentation
} from '../controllers/presentation.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

// Public route for viewing shared
router.get('/view/:shareToken', viewSharedPresentation);

router.use(authenticate);

router.post('/generate', requestGeneration);
router.post('/confirm', confirmGeneration);
router.get('/', getPresentations);
router.get('/:id', getPresentation);
router.put('/:id', updatePresentation);
router.delete('/:id', deletePresentation);

// Slide ops
router.put('/:id/slides/:slideId', updateSlide);
router.post('/:id/slides', addSlide);
router.delete('/:id/slides/:slideId', deleteSlide);
router.put('/:id/reorder', reorderSlides);

// Share
router.post('/:id/share', sharePresentation);

export default router;
