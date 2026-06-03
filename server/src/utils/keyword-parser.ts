/**
 * Keyword parser utility for processing Gemini API responses.
 * Extracted as a standalone module for independent testability.
 */

/**
 * Parses a raw Gemini response string into a validated array of keyword strings.
 *
 * - Extracts a JSON array from the response text (handles markdown code fences)
 * - Filters keywords to max 50 characters each
 * - Returns at most 10 keywords
 * - If input has 5+ valid keywords, returns 5-10
 * - If input has fewer than 5 valid keywords, returns all valid ones
 * - Handles malformed JSON gracefully (returns empty array)
 *
 * @param rawResponse - The raw text response from Gemini API
 * @returns Array of keyword strings (each max 50 chars, at most 10 items)
 */
export function parseKeywords(rawResponse: string): string[] {
  // Try to extract JSON array from the response
  // Gemini may wrap the response in markdown code fences
  let jsonStr = rawResponse.trim();

  // Remove markdown code fences if present
  const codeBlockMatch = jsonStr.match(/```(?:json)?\s*\n?([\s\S]*?)\n?\s*```/);
  if (codeBlockMatch) {
    jsonStr = codeBlockMatch[1].trim();
  }

  // Try to find a JSON array in the text
  const arrayMatch = jsonStr.match(/\[[\s\S]*\]/);
  if (!arrayMatch) {
    return [];
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(arrayMatch[0]);
  } catch {
    return [];
  }

  // Validate it's an array
  if (!Array.isArray(parsed)) {
    return [];
  }

  // Filter to valid keyword strings (non-empty, max 50 chars)
  const validKeywords = parsed
    .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
    .map((keyword) => keyword.trim())
    .filter((keyword) => keyword.length <= 50);

  // Return at most 10 keywords
  return validKeywords.slice(0, 10);
}
