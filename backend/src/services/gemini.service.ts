import geminiModel from '../config/gemini';
import {
  getOutlinePrompt,
  getEnhanceOutlinePrompt,
  getImproveSlideContentPrompt,
  getSuggestionsPrompt,
  getRegenerateSlidePrompt,
  getSpeakerNotesPrompt,
} from '../utils/prompt.utils';

const parseGeminiJSON = (text: string) => {
  try {
    const cleaned = text.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(cleaned);
  } catch (error) {
    throw new Error('Failed to parse AI response as JSON');
  }
};

export const generatePresentationOutline = async (prompt: string, slideCount: number, tone: string, language: string, purpose: string) => {
  const fullPrompt = getOutlinePrompt(prompt, slideCount, tone, language, purpose);
  const result = await geminiModel.generateContent(fullPrompt);
  return parseGeminiJSON(result.response.text());
};

export const generateFullPresentation = async (outline: any, theme: string, slideCount: number, tone: string = 'professional') => {
  const fullPrompt = getEnhanceOutlinePrompt(tone) + "\n\nOutline:\n" + JSON.stringify(outline);
  const result = await geminiModel.generateContent(fullPrompt);
  return parseGeminiJSON(result.response.text());
};

export const improveSlideText = async (slideContent: string, action: string) => {
  const fullPrompt = getImproveSlideContentPrompt(slideContent, action);
  const result = await geminiModel.generateContent(fullPrompt);
  return parseGeminiJSON(result.response.text());
};

export const generateSuggestions = async (slideTitle: string, slideContent: string, slideIndex: number, totalSlides: number) => {
  const fullPrompt = getSuggestionsPrompt(slideTitle, slideContent, slideIndex, totalSlides);
  const result = await geminiModel.generateContent(fullPrompt);
  return parseGeminiJSON(result.response.text());
};

export const regenerateSlide = async (slideTitle: string, presentationContext: string, tone: string) => {
  const fullPrompt = getRegenerateSlidePrompt(slideTitle, presentationContext, tone);
  const result = await geminiModel.generateContent(fullPrompt);
  return parseGeminiJSON(result.response.text());
};

export const generateSpeakerNotes = async (slideTitle: string, slideContent: string, tone: string) => {
  const fullPrompt = getSpeakerNotesPrompt(slideTitle, slideContent, tone);
  const result = await geminiModel.generateContent(fullPrompt);
  return result.response.text().trim();
};

export const chatWithAI = async (message: string, presentationContext: string, history: any[] = []) => {
  const formattedHistory = history.map(h => ({
    role: h.role === 'model' ? 'model' : 'user',
    parts: [{ text: h.content }]
  }));
  
  const chat = geminiModel.startChat({
    history: formattedHistory as any,
  });

  const fullPrompt = `You are an expert presentation coach helping someone create a presentation about: ${presentationContext}\nUser question: ${message}`;
  
  const result = await chat.sendMessage(fullPrompt);
  return result.response.text().trim();
};
