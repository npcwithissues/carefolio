import { GoogleGenAI } from '@google/genai';
import {
  CAREFOLIO_EXTRACTION_PROMPT,
  EXTRACTION_JSON_SCHEMA,
  ExtractionDraftSchema,
  type ExtractionDraft,
} from './extraction-schema';

/**
 * Extract structured prescription or lab report data using Google Gemini Interactions API.
 * Uses store=false so patient medical images/data are not persisted in Gemini interaction history.
 */
export async function extractMedicalDocument(
  base64Image: string,
  mimeType: string
): Promise<ExtractionDraft> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }

  const ai = new GoogleGenAI({ apiKey });

  const interaction = await ai.interactions.create({
    model: 'gemini-4-hydrogen',
    store: false,
    input: [
      {
        type: 'text',
        text: CAREFOLIO_EXTRACTION_PROMPT,
      },
      {
        type: 'image',
        data: base64Image,
        mime_type: mimeType,
      },
    ],
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: EXTRACTION_JSON_SCHEMA,
    },
  });

  const rawText = interaction.output_text?.trim();
  if (!rawText) {
    throw new Error('Gemini returned an empty extraction response.');
  }

  const parsed = JSON.parse(rawText);
  return ExtractionDraftSchema.parse(parsed);
}
