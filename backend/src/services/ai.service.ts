import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

const API_KEY = process.env.GEMINI_API_KEY || '';
const genAI = new GoogleGenerativeAI(API_KEY);

export interface OutlineItem {
  id: string;
  title: string;
  description: string;
}

export interface SlideData {
  id: string;
  title: string;
  content: string;
  color?: string;
}

export class AIService {
  private static getModel() {
    if (!API_KEY || API_KEY === 'insert_your_gemini_api_key_here') {
        throw new Error("GEMINI_API_KEY is missing or invalid. Please set a valid key in backend/.env");
    }
    // Using gemini-1.5-flash as it's the recommended model for general text/chat tasks
    return genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
  }

  /**
   * Generates a structured outline for the presentation.
   */
  public static async generateOutline(prompt: string, slideCount: number, tone: string, language: string, purpose: string, theme: string): Promise<OutlineItem[]> {
    try {
      const model = this.getModel();
      
      // We request a strict JSON array response
      const systemInstruction = `
You are an expert presentation creator. Your task is to generate an outline for a PowerPoint presentation based on the user's prompt.
The user requested ${slideCount} slides.
Tone: ${tone}
Language: ${language}
Purpose: ${purpose}
Design Theme: ${theme}

Return ONLY a valid JSON array of objects. Each object must have:
- "id": a unique string ID (e.g. "1", "2")
- "title": A short, impactful, Gen-Z friendly slide title.
- "description": A 1-2 sentence description of what the slide will cover.

Make the outline logical, starting with an intro/title slide and ending with a conclusion/call to action.
Do not wrap the JSON in markdown blocks like \`\`\`json. Just raw text starting with [.
      `;

      const result = await model.generateContent(`${systemInstruction}\n\nUser Prompt: ${prompt}`);
      const responseText = result.response.text();
      
      let cleanedJSON = responseText.trim();
      if (cleanedJSON.startsWith("```json")) cleanedJSON = cleanedJSON.substring(7);
      if (cleanedJSON.startsWith("```")) cleanedJSON = cleanedJSON.substring(3);
      if (cleanedJSON.endsWith("```")) cleanedJSON = cleanedJSON.substring(0, cleanedJSON.length - 3);
      
      const outline: OutlineItem[] = JSON.parse(cleanedJSON);
      return outline;
    } catch (e: any) {
      console.warn("⚠️ Falling back to mock outline due to missing API Key or error:", e.message);
      
      const mockOutline: OutlineItem[] = Array.from({ length: slideCount }).map((_, i) => ({
        id: (i + 1).toString(),
        title: `Mock Slide ${i + 1} (${tone})`,
        description: `This is a generated placeholder description for slide ${i + 1} matching a ${purpose} style.`
      }));
      
      // Make the first and last slides look a bit more realistic
      if (mockOutline.length > 0) mockOutline[0].title = `Title: ${prompt.substring(0, 20)}...`;
      if (mockOutline.length > 1) mockOutline[mockOutline.length - 1].title = "Conclusion & Next Steps";
      
      return mockOutline;
    }
  }

  /**
   * Generates the actual rich text HTML content for the slides based on the outline.
   */
  public static async generateSlideContent(outline: OutlineItem[], tone: string, language: string, theme: string): Promise<SlideData[]> {
     try {
       const model = this.getModel();
       
       const instruction = `
You are an expert presentation copywriter. I will give you an outline of ${outline.length} slides.
Tone: ${tone}
Language: ${language}
Design Theme: ${theme}

For each slide, you need to generate the ACTUAL content that will go on the slide.
Return ONLY a valid JSON array of objects matching the input length. 
Each object must have:
- "id": (must match the outline item's id)
- "title": (the title of the slide)
- "content": HTML formatted text. Use <h2>, <p>, <ul>, <li>, <strong>, <em> to structure the slide content natively for a rich text editor. Keep the content concise and fit for a presentation slide (not an essay).
- "color": A hex color code (e.g. "#10B981" for nature/health, "#3B82F6" for tech/business, etc.) that visually matches the specific topic of this slide or the overall "course"/presentation theme.

Do not wrap the JSON in markdown blocks like \`\`\`json. Just raw text starting with [.
       `;

       const outlineInput = JSON.stringify(outline, null, 2);
       const result = await model.generateContent(`${instruction}\n\nOutline to process:\n${outlineInput}`);
       const responseText = result.response.text();

       let cleanedJSON = responseText.trim();
       if (cleanedJSON.startsWith("```json")) cleanedJSON = cleanedJSON.substring(7);
       if (cleanedJSON.startsWith("```")) cleanedJSON = cleanedJSON.substring(3);
       if (cleanedJSON.endsWith("```")) cleanedJSON = cleanedJSON.substring(0, cleanedJSON.length - 3);
       
       const slides: SlideData[] = JSON.parse(cleanedJSON);
       
       // Extract a dominant color if provided in the first slide to use as deck theme
       let deckThemeColor = slides[0]?.color || '#7C3AED';
       return slides.map(s => ({ ...s, color: s.color || deckThemeColor }));
     } catch (e: any) {
       console.warn("⚠️ Falling back to mock slide content due to missing API Key or error:", e.message);
       
       // Deterministic mock color based on requested theme
       let mockDeckColor = '#7C3AED'; // Default purple
       if (theme.includes('Professional')) mockDeckColor = '#3B82F6'; // Blue
       if (theme.includes('Nature')) mockDeckColor = '#10B981'; // Green
       if (theme.includes('Dark')) mockDeckColor = '#1F2937'; // Gray
       if (theme.includes('Vibrant') || theme.includes('Creative')) mockDeckColor = '#EC4899'; // Pink
       if (theme.includes('Minimalist')) mockDeckColor = '#64748B'; // Slate

       const mockSlides: SlideData[] = outline.map(item => ({
         id: item.id,
         title: item.title,
         content: `<h2>${item.title}</h2><p>${item.description}</p><ul class="list-disc pl-6 space-y-2 mt-4"><li class="text-xl">Demonstrating ${tone} style dummy bullet point 1</li><li class="text-xl">Placeholder content matching the outline context.</li></ul>`,
         color: mockDeckColor
       }));
       return mockSlides;
     }
  }
}
