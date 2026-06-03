/**
 * Multi-provider AI service for design terminology extraction.
 * Supports: Gemini, OpenAI, Anthropic, and Mock mode.
 *
 * Provider is selected via AI_PROVIDER env var:
 *   - "gemini" (default) — uses Google Gemini API
 *   - "openai" — uses OpenAI GPT-4o vision
 *   - "anthropic" — uses Claude vision
 *   - "mock" — returns random keywords (no API key needed)
 */

import { parseKeywords } from '../utils/keyword-parser.js';

export type AIProvider = 'gemini' | 'openai' | 'anthropic' | 'mock';

const ANALYSIS_PROMPT = `Analyze this design screenshot and extract 5-10 professional design terminology keywords that describe the visual techniques, styles, patterns, or principles shown. Return ONLY a JSON array of keyword strings, each max 50 characters. Focus on: typography, color theory, layout patterns, UI patterns, visual effects, design movements, and compositional techniques. Example: ["Glassmorphism", "Negative Space", "Grid System", "Warm Palette", "Card UI"]`;

const REQUEST_TIMEOUT_MS = 30_000;

/**
 * Determines which AI provider to use based on environment variables.
 */
export function getProvider(): AIProvider {
  if (process.env.USE_MOCK === 'true') return 'mock';

  const provider = (process.env.AI_PROVIDER || '').toLowerCase();
  if (provider === 'openai') return 'openai';
  if (provider === 'anthropic' || provider === 'claude') return 'anthropic';
  if (provider === 'gemini') return 'gemini';

  // Auto-detect based on which API key is available
  if (process.env.OPENAI_API_KEY) return 'openai';
  if (process.env.ANTHROPIC_API_KEY) return 'anthropic';
  if (process.env.GEMINI_API_KEY) return 'gemini';

  return 'mock';
}

/**
 * Analyzes a design image and extracts terminology keywords.
 * Routes to the appropriate provider based on configuration.
 */
export async function analyzeImage(imageBuffer: Buffer, mimeType: string): Promise<string[]> {
  const provider = getProvider();
  console.log(`[AI] Using provider: ${provider}`);

  switch (provider) {
    case 'gemini':
      return analyzeWithGemini(imageBuffer, mimeType);
    case 'openai':
      return analyzeWithOpenAI(imageBuffer, mimeType);
    case 'anthropic':
      return analyzeWithAnthropic(imageBuffer, mimeType);
    case 'mock':
      return analyzeWithMock();
    default:
      return analyzeWithMock();
  }
}

// --- Gemini Provider ---

async function analyzeWithGemini(imageBuffer: Buffer, mimeType: string): Promise<string[]> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error('GEMINI_API_KEY is not set');

  const { GoogleGenerativeAI } = await import('@google/generative-ai');
  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel(
    { model: process.env.GEMINI_MODEL || 'gemini-1.5-flash' },
    { timeout: REQUEST_TIMEOUT_MS }
  );

  const base64Image = imageBuffer.toString('base64');

  const result = await model.generateContent({
    contents: [{
      role: 'user',
      parts: [
        { inlineData: { data: base64Image, mimeType } },
        { text: ANALYSIS_PROMPT },
      ],
    }],
    generationConfig: { temperature: 0.4, maxOutputTokens: 256 },
  });

  return parseKeywords(result.response.text());
}

// --- OpenAI Provider ---

async function analyzeWithOpenAI(imageBuffer: Buffer, mimeType: string): Promise<string[]> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error('OPENAI_API_KEY is not set');

  const base64Image = imageBuffer.toString('base64');
  const dataUrl = `data:${mimeType};base64,${base64Image}`;

  const baseUrl = process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1';
  const model = process.env.OPENAI_MODEL || 'gpt-4o';

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [{
          role: 'user',
          content: [
            { type: 'image_url', image_url: { url: dataUrl, detail: 'low' } },
            { type: 'text', text: ANALYSIS_PROMPT },
          ],
        }],
        max_tokens: 256,
        temperature: 0.4,
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`OpenAI API error (${response.status}): ${err}`);
    }

    const data = await response.json();
    const text = data.choices?.[0]?.message?.content || '';
    return parseKeywords(text);
  } finally {
    clearTimeout(timeout);
  }
}

// --- Anthropic Provider ---

async function analyzeWithAnthropic(imageBuffer: Buffer, mimeType: string): Promise<string[]> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) throw new Error('ANTHROPIC_API_KEY is not set');

  const base64Image = imageBuffer.toString('base64');
  const baseUrl = process.env.ANTHROPIC_BASE_URL || 'https://api.anthropic.com/v1';
  const model = process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-20250514';

  // Map mime types to Anthropic's accepted media types
  const mediaType = mimeType as 'image/jpeg' | 'image/png' | 'image/gif' | 'image/webp';

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(`${baseUrl}/messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model,
        max_tokens: 256,
        messages: [{
          role: 'user',
          content: [
            {
              type: 'image',
              source: { type: 'base64', media_type: mediaType, data: base64Image },
            },
            { type: 'text', text: ANALYSIS_PROMPT },
          ],
        }],
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`Anthropic API error (${response.status}): ${err}`);
    }

    const data = await response.json();
    const text = data.content?.[0]?.text || '';
    return parseKeywords(text);
  } finally {
    clearTimeout(timeout);
  }
}

// --- Mock Provider ---

const DESIGN_TERMS = [
  'Glassmorphism', 'Neumorphism', 'Brutalism', 'Minimalism', 'Flat Design',
  'Material Design', 'Skeuomorphism', 'Grid System', 'Negative Space', 'Typography',
  'Color Theory', 'Gradient Overlay', 'Drop Shadow', 'Frosted Glass', 'Card UI',
  'Responsive Layout', 'Dark Mode', 'Micro-interactions', 'Motion Design', 'Parallax',
  'Isometric', 'Duotone', 'Monochrome', 'Warm Palette', 'Cool Palette',
  'Sans Serif', 'Hand-drawn', 'Collage', 'Abstract', 'Geometric',
  'Organic Shapes', 'Whitespace', 'Visual Hierarchy', 'Contrast', 'Balance',
  'Focal Point', 'Golden Ratio', 'Blur Effects', 'Soft Blur Effects', 'Futurism',
];

async function analyzeWithMock(): Promise<string[]> {
  await new Promise((r) => setTimeout(r, 800 + Math.random() * 1200));
  const count = 5 + Math.floor(Math.random() * 4);
  const shuffled = [...DESIGN_TERMS].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}
