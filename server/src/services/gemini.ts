import { GoogleGenerativeAI } from '@google/generative-ai';
import { parseKeywords } from '../utils/keyword-parser.js';
import { analyzeImage as mockAnalyzeImage } from './gemini-mock.js';

// Re-export parseKeywords for backward compatibility with existing tests
export { parseKeywords } from '../utils/keyword-parser.js';

/** Timeout for Gemini API requests in milliseconds */
const REQUEST_TIMEOUT_MS = 30_000;

/** Prompt template for design terminology extraction */
const ANALYSIS_PROMPT = `Analyze this design screenshot and extract 5-10 professional design terminology keywords
that describe the visual techniques, styles, patterns, or principles shown.
Return ONLY a JSON array of keyword strings, each max 50 characters.
Focus on: typography, color theory, layout patterns, UI patterns, visual effects,
design movements, and compositional techniques.
Example: ["Glassmorphism", "Negative Space", "Grid System", "Warm Palette", "Card UI"]`;

/**
 * Determines whether to use the mock Gemini service.
 * Uses mock when USE_MOCK=true or when GEMINI_API_KEY is not set.
 */
function shouldUseMock(): boolean {
  if (process.env.USE_MOCK === 'true') return true;
  if (!process.env.GEMINI_API_KEY) return true;
  return false;
}

/**
 * Analyzes a design image using the Gemini API and extracts design terminology keywords.
 *
 * @param imageBuffer - The image file as a Buffer
 * @param mimeType - The MIME type of the image (e.g. "image/png", "image/jpeg")
 * @returns Array of design terminology keyword strings (5-10 items, each max 50 chars)
 * @throws Error if the API key is not configured, request times out, or API returns an error
 */
export async function analyzeImage(imageBuffer: Buffer, mimeType: string): Promise<string[]> {
  // Use mock service when in mock mode or when API key is missing
  if (shouldUseMock()) {
    console.log('[Gemini] Using mock service');
    return mockAnalyzeImage(imageBuffer, mimeType);
  }

  const apiKey = process.env.GEMINI_API_KEY!;

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel(
    { model: 'gemini-1.5-flash' },
    { timeout: REQUEST_TIMEOUT_MS }
  );

  // Convert buffer to base64 for the API
  const base64Image = imageBuffer.toString('base64');

  const imagePart = {
    inlineData: {
      data: base64Image,
      mimeType,
    },
  };

  const result = await model.generateContent({
    contents: [
      {
        role: 'user',
        parts: [imagePart, { text: ANALYSIS_PROMPT }],
      },
    ],
    generationConfig: {
      temperature: 0.4,
      maxOutputTokens: 256,
    },
  });

  const response = result.response;
  const text = response.text();

  return parseKeywords(text);
}
