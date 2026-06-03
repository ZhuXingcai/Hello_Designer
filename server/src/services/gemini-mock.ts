/**
 * Mock Gemini service that returns random design terminology keywords
 * without calling the real API. Used when USE_MOCK=true or GEMINI_API_KEY is missing.
 */

/** Predefined list of ~50 design terminology keywords */
const DESIGN_TERMS = [
  'Glassmorphism',
  'Neumorphism',
  'Brutalism',
  'Minimalism',
  'Flat Design',
  'Material Design',
  'Skeuomorphism',
  'Grid System',
  'Negative Space',
  'Typography',
  'Color Theory',
  'Gradient Overlay',
  'Drop Shadow',
  'Frosted Glass',
  'Card UI',
  'Responsive Layout',
  'Dark Mode',
  'Micro-interactions',
  'Motion Design',
  'Parallax',
  'Isometric',
  'Duotone',
  'Monochrome',
  'Warm Palette',
  'Cool Palette',
  'Sans Serif',
  'Serif Typography',
  'Hand-drawn',
  'Collage',
  'Abstract',
  'Geometric',
  'Organic Shapes',
  'Asymmetric Layout',
  'Whitespace',
  'Visual Hierarchy',
  'Contrast',
  'Alignment',
  'Proximity',
  'Repetition',
  'Balance',
  'Focal Point',
  'Golden Ratio',
  'Rule of Thirds',
  'Depth of Field',
  'Blur Effects',
  'Soft Blur Effects',
  'Circular Pattern',
  'Editorial Layout',
  'Blurry Motion Background',
  'Futurism',
];

/**
 * Shuffles an array using Fisher-Yates algorithm and returns the first n elements.
 */
function pickRandom(arr: string[], count: number): string[] {
  const shuffled = [...arr];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled.slice(0, count);
}

/**
 * Simulates Gemini image analysis by returning random design terminology keywords.
 * Adds a 1-2 second delay to simulate API latency.
 *
 * @param _imageBuffer - The image file buffer (ignored in mock)
 * @param _mimeType - The MIME type of the image (ignored in mock)
 * @returns Array of 5-8 random design terminology keywords
 */
export async function analyzeImage(_imageBuffer: Buffer, _mimeType: string): Promise<string[]> {
  // Simulate 1-2 second API latency
  const delay = 1000 + Math.random() * 1000;
  await new Promise((resolve) => setTimeout(resolve, delay));

  // Return 5-8 random keywords
  const count = 5 + Math.floor(Math.random() * 4);
  const keywords = pickRandom(DESIGN_TERMS, count);

  console.log(`[MockGemini] Returning ${keywords.length} mock keywords`);
  return keywords;
}
