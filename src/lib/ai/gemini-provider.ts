import { z } from 'zod';
import type { GeminiRoomSuggestion, SemanticCleanupProvider } from '@/lib/ai/provider';
import { stripMarkdownFences } from '@/lib/ai/json';

const suggestionSchema = z.array(
  z.object({
    id: z.string(),
    normalizedLabel: z.string(),
    type: z.enum(['care', 'nonCare', 'unknown']),
    confidence: z.number().min(0).max(1),
  }),
);

export class GeminiCleanupProvider implements SemanticCleanupProvider {
  constructor(
    private readonly apiKey: string,
    private readonly model = process.env.GEMINI_MODEL ?? 'gemini-2.5-flash',
  ) {}

  async enrich(input: { rooms: Array<{ id: string; label: string }> }): Promise<GeminiRoomSuggestion[] | null> {
    if (!this.apiKey || input.rooms.length === 0) {
      return null;
    }

    const prompt = [
      'You classify elderly-care floor-plan room labels.',
      'Return JSON only.',
      'Do not invent geometry.',
      'For each room id, normalize the label and classify as care, nonCare, or unknown.',
      JSON.stringify(input.rooms),
    ].join('\n');

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${this.model}:generateContent?key=${this.apiKey}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: 'application/json',
          },
        }),
      },
    );

    if (!response.ok) {
      return null;
    }

    const json = await response.json();
    const rawText = json.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      return null;
    }

    const parsed = JSON.parse(stripMarkdownFences(rawText));
    return suggestionSchema.parse(parsed);
  }
}
