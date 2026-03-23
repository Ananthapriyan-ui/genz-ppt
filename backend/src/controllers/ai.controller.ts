import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import prisma from '../config/database';
import { sendSuccess, sendError } from '../utils/response.utils';
import {
  improveSlideText,
  regenerateSlide as aiRegenerateSlide,
  generateSuggestions as aiGenerateSuggestions,
  generateSpeakerNotes as aiGenerateSpeakerNotes,
  chatWithAI as aiChatWithAI
} from '../services/gemini.service';

export const improveSlide = async (req: AuthRequest, res: Response) => {
  try {
    const { slideId, action, tone } = req.body;
    const slide = await prisma.slide.findUnique({ where: { id: slideId } });
    if (!slide) return sendError(res, 'Slide not found');

    const improved = await improveSlideText(slide.content.join('\n'), action);

    const updated = await prisma.slide.update({
      where: { id: slideId },
      data: {
        title: improved.title,
        content: improved.content,
      }
    });

    sendSuccess(res, updated, 'Slide improved');
  } catch (error) {
    sendError(res, 'Failed to improve slide', 400, error);
  }
};

export const regenerateSlide = async (req: AuthRequest, res: Response) => {
  try {
    const { slideId, presentationId } = req.body;
    
    // Pro only route via middleware, so we can just run it
    const slide = await prisma.slide.findUnique({ where: { id: slideId } });
    const presentation = await prisma.presentation.findUnique({ where: { id: presentationId } });

    if (!slide || !presentation) return sendError(res, 'Not found');

    const generated = await aiRegenerateSlide(slide.title, presentation.prompt || presentation.title, presentation.tone);

    const updated = await prisma.slide.update({
      where: { id: slideId },
      data: {
        title: generated.title,
        content: generated.content,
        speakerNotes: generated.speakerNotes,
        layout: generated.layout
      }
    });

    sendSuccess(res, updated, 'Slide regenerated successfully');
  } catch (error) {
    sendError(res, 'Failed to regenerate slide', 400, error);
  }
};

export const generateSuggestions = async (req: AuthRequest, res: Response) => {
  try {
    const { slideId } = req.body;
    const slide = await prisma.slide.findUnique({ 
      where: { id: slideId },
      include: { presentation: true }
    });
    
    if (!slide) return sendError(res, 'Slide not found');

    const suggestions = await aiGenerateSuggestions(
      slide.title, 
      slide.content.join('\n'), 
      slide.order + 1, 
      slide.presentation.slideCount
    );

    sendSuccess(res, suggestions, 'Suggestions generated');
  } catch (error) {
    sendError(res, 'Failed to generate suggestions', 400, error);
  }
};

export const generateSpeakerNotes = async (req: AuthRequest, res: Response) => {
  try {
    const { slideId } = req.body;
    const slide = await prisma.slide.findUnique({ 
      where: { id: slideId },
      include: { presentation: true }
    });
    
    if (!slide) return sendError(res, 'Slide not found');

    const notes = await aiGenerateSpeakerNotes(slide.title, slide.content.join('\n'), slide.presentation.tone);

    const updated = await prisma.slide.update({
      where: { id: slideId },
      data: { speakerNotes: notes }
    });

    sendSuccess(res, updated, 'Speaker notes generated');
  } catch (error) {
    sendError(res, 'Failed to generate notes', 400, error);
  }
};

export const chatWithAI = async (req: AuthRequest, res: Response) => {
  try {
    const { message, presentationId, history } = req.body;

    const presentation = await prisma.presentation.findUnique({ where: { id: presentationId } });
    const context = presentation?.prompt || presentation?.title || 'Unknown context';

    const responseText = await aiChatWithAI(message, context, history);

    sendSuccess(res, { reply: responseText }, 'AI Responded');
  } catch (error) {
    sendError(res, 'Chat failed', 400, error);
  }
};
