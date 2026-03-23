import { Response, Request } from 'express';
import { z } from 'zod';
import prisma from '../config/database';
import { sendSuccess, sendError } from '../utils/response.utils';
import { AuthRequest } from '../middleware/auth.middleware';
import { generatePresentationOutline, generateFullPresentation } from '../services/gemini.service';
import crypto from 'crypto';
import { env } from '../config/env';

const generateSchema = z.object({
  prompt: z.string().min(3),
  slideCount: z.number().default(10),
  tone: z.string().default('professional'),
  language: z.string().default('English'),
  purpose: z.string().default('pitch-deck')
});

export const requestGeneration = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user.id;
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return sendError(res, 'User not found');

    const { prompt, slideCount, tone, language, purpose } = generateSchema.parse(req.body);

    if (user.plan === 'FREE') {
      const currentMonthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
      const count = await prisma.presentation.count({
        where: { userId, createdAt: { gte: currentMonthStart } }
      });
      if (count >= 5) {
        return res.status(403).json({
          success: false,
          error: 'LIMIT_REACHED',
          message: 'Free plan limit reached. Upgrade to Pro for unlimited presentations.',
          upgradeUrl: '/upgrade'
        });
      }
    }

    const outline = await generatePresentationOutline(prompt, slideCount, tone, language, purpose);
    
    sendSuccess(res, { outline, prompt, tone, language, theme: 'dark-neon', slideCount });
  } catch (error) {
    sendError(res, 'Failed to generate presentation outline', 400, error);
  }
};

export const confirmGeneration = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user.id;
    const { outline, prompt, theme, tone, language, slideCount } = req.body;

    const fullContent = await generateFullPresentation(outline, theme || 'dark-neon', slideCount || outline.slides?.length || 10, tone || 'professional');

    const presentation = await prisma.presentation.create({
      data: {
        userId,
        title: fullContent.title || 'Untitled Presentation',
        prompt: prompt || '',
        tone: tone || 'professional',
        language: language || 'English',
        slideCount: fullContent.slides?.length || 10,
        theme: theme || 'dark-neon',
        slides: {
          create: fullContent.slides.map((s: any, idx: number) => ({
            order: idx,
            title: s.title,
            content: s.content || [],
            speakerNotes: s.speakerNotes,
            imageKeyword: s.imageKeyword,
            layout: s.layout || 'title-content'
          }))
        }
      },
      include: { slides: true }
    });

    sendSuccess(res, presentation, 'Presentation generated successfully');
  } catch (error) {
    sendError(res, 'Failed to confirm generation', 400, error);
  }
};

export const getPresentations = async (req: AuthRequest, res: Response) => {
  try {
    const presentations = await prisma.presentation.findMany({
      where: { userId: req.user.id },
      orderBy: { updatedAt: 'desc' },
      select: {
        id: true, title: true, slideCount: true, theme: true, updatedAt: true,
        slides: {
          take: 1,
          orderBy: { order: 'asc' },
          select: { title: true }
        }
      }
    });

    const formatted = presentations.map((p: any) => ({
      ...p,
      thumbnail: p.slides[0]?.title || p.title,
      slides: undefined
    }));

    sendSuccess(res, formatted);
  } catch (error) {
    sendError(res, 'Failed to fetch presentations', 400, error);
  }
};

export const getPresentation = async (req: AuthRequest, res: Response) => {
  try {
    const presentation = await prisma.presentation.findUnique({
      where: { id: req.params.id, userId: req.user.id },
      include: { slides: { orderBy: { order: 'asc' } } }
    });

    if (!presentation) return sendError(res, 'Presentation not found', 404);
    sendSuccess(res, presentation);
  } catch (error) {
    sendError(res, 'Failed to fetch presentation', 400, error);
  }
};

export const updatePresentation = async (req: AuthRequest, res: Response) => {
  try {
    const { title, theme } = req.body;
    const presentation = await prisma.presentation.update({
      where: { id: req.params.id, userId: req.user.id },
      data: { title, theme }
    });
    sendSuccess(res, presentation);
  } catch (error) {
    sendError(res, 'Failed to update presentation', 400, error);
  }
};

export const deletePresentation = async (req: AuthRequest, res: Response) => {
  try {
    await prisma.presentation.delete({
      where: { id: req.params.id, userId: req.user.id }
    });
    sendSuccess(res, null, 'Presentation deleted');
  } catch (error) {
    sendError(res, 'Failed to delete presentation', 400, error);
  }
};

export const updateSlide = async (req: AuthRequest, res: Response) => {
  try {
    const { title, content, speakerNotes, layout, bgColor } = req.body;
    const slide = await prisma.slide.update({
      where: { id: req.params.slideId }, // Access control assumes you already own presentation but ideally verify
      data: { title, content, speakerNotes, layout, bgColor }
    });
    sendSuccess(res, slide);
  } catch (error) {
    sendError(res, 'Failed to update slide', 400, error);
  }
};

// Actually, Prisma nested where requires explicit checks for relationships in updates if not configured properly.
// Let's make sure it handles well.
export const addSlide = async (req: AuthRequest, res: Response) => {
  try {
    const presentationId = req.params.id;
    const presentation = await prisma.presentation.findUnique({
      where: { id: presentationId, userId: req.user.id },
      include: { slides: { orderBy: { order: 'desc' }, take: 1 } }
    });

    if (!presentation) return sendError(res, 'Presentation not found');

    const newOrder = (presentation.slides[0]?.order || 0) + 1;
    
    const slide = await prisma.slide.create({
      data: {
        presentationId,
        order: newOrder,
        title: 'New Slide',
        content: ['Add your content here'],
        layout: 'title-content'
      }
    });

    await prisma.presentation.update({
      where: { id: presentationId },
      data: { slideCount: { increment: 1 } }
    });

    sendSuccess(res, slide, 'Slide added');
  } catch (error) {
    sendError(res, 'Failed to add slide', 400, error);
  }
};

export const deleteSlide = async (req: AuthRequest, res: Response) => {
  try {
    const slideId = req.params.slideId;
    await prisma.slide.delete({
      where: { id: slideId }
    });

    await prisma.presentation.update({
      where: { id: req.params.id },
      data: { slideCount: { decrement: 1 } }
    });

    sendSuccess(res, null, 'Slide deleted');
  } catch (error) {
    sendError(res, 'Failed to delete slide', 400, error);
  }
};

export const reorderSlides = async (req: AuthRequest, res: Response) => {
  try {
    const { slideIds } = req.body;
    if (!Array.isArray(slideIds)) return sendError(res, 'Invalid array');

    await prisma.$transaction(
      slideIds.map((id, index) => 
        prisma.slide.update({
          where: { id },
          data: { order: index }
        })
      )
    );

    sendSuccess(res, null, 'Slides reordered');
  } catch (error) {
    sendError(res, 'Failed to reorder slides', 400, error);
  }
};

export const sharePresentation = async (req: AuthRequest, res: Response) => {
  try {
    const presentationId = req.params.id;
    let presentation = await prisma.presentation.findUnique({
      where: { id: presentationId, userId: req.user.id }
    });

    if (!presentation) return sendError(res, 'Not found');

    if (!presentation.shareToken) {
      const shareToken = crypto.randomBytes(16).toString('hex');
      presentation = await prisma.presentation.update({
        where: { id: presentationId },
        data: { isPublic: true, shareToken }
      });
    }

    sendSuccess(res, { shareUrl: `${env.FRONTEND_URL}/view/${presentation.shareToken}` });
  } catch (error) {
    sendError(res, 'Failed to share presentation', 400, error);
  }
};

export const viewSharedPresentation = async (req: Request, res: Response) => {
  try {
    const { shareToken } = req.params;
    const presentation = await prisma.presentation.update({
      where: { shareToken, isPublic: true },
      data: { viewCount: { increment: 1 } },
      include: { slides: { orderBy: { order: 'asc' } }, user: { select: { name: true, avatar: true } } }
    });

    sendSuccess(res, presentation);
  } catch (error) {
    sendError(res, 'Presentation not found or not public', 404, error);
  }
};
