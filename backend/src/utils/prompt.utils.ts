export const getOutlinePrompt = (prompt: string, slideCount: number, tone: string, language: string, purpose: string) => `
You are an expert presentation designer. Create a detailed presentation outline based on this request: ${prompt}

Requirements:
- Total slides: ${slideCount}
- Tone: ${tone} (professional/creative/academic/casual/bold)
- Language: ${language}
- Purpose: ${purpose}

Return ONLY a valid JSON object with this exact structure:
{
  "title": "presentation title",
  "summary": "2 sentence overview",
  "slides": [
    {
      "order": 1,
      "title": "slide title",
      "content": ["bullet point 1", "bullet point 2", "bullet point 3"],
      "speakerNotes": "what to say during this slide",
      "imageKeyword": "search keyword for relevant image",
      "layout": "title-hero",
      "suggestedChart": null
    }
  ],
  "suggestions": [
    "Add a competitor analysis slide?",
    "Include market size statistics?",
    "Add a timeline slide?"
  ]
}

Layouts available: title-hero, title-content, two-column, image-left, image-right, bullets-only, quote-slide, stats-highlight, thank-you, agenda

Do not include any text outside the JSON.
`;

export const getEnhanceOutlinePrompt = (tone: string) => `
Enhance this presentation outline into full slide content.
For each slide, expand bullet points to be more detailed and impactful.
Make the content engaging for a ${tone} audience.
Return the same JSON structure with enhanced content only.
`;

export const getImproveSlideContentPrompt = (slideContent: string, action: string) => `
You are an expert copywriter. Take this slide content and ${action} it.
Original content: ${slideContent}
Return ONLY a JSON object:
{
  "title": "improved title",
  "content": ["improved bullet 1", "improved bullet 2"]
}
Do not include text outside the JSON.
`;

export const getSuggestionsPrompt = (slideTitle: string, slideContent: string, slideIndex: number, totalSlides: number) => `
Analyze this presentation slide and give 3 specific improvement suggestions. Be concise and actionable.
Slide ${slideIndex} of ${totalSlides}: ${slideTitle}
Content: ${slideContent}

Return ONLY a JSON array:
["suggestion 1", "suggestion 2", "suggestion 3"]
`;

export const getRegenerateSlidePrompt = (slideTitle: string, presentationContext: string, tone: string) => `
Redesign this slide completely. Keep the core topic but rewrite all content fresh.
Topic: ${slideTitle}
Context: ${presentationContext}
Tone: ${tone}
Return JSON: { "title": "...", "content": ["..."], "speakerNotes": "...", "layout": "..." }
Do not include text outside the JSON.
`;

export const getSpeakerNotesPrompt = (slideTitle: string, slideContent: string, tone: string) => `
Write natural speaker notes for this slide.
Should sound like a real person talking, not reading.
Duration: approximately 1-2 minutes of speaking.
Slide: ${slideTitle} - a ${tone} presentation
Content: ${slideContent}
Return ONLY the speaker notes as plain text, no JSON.
`;
