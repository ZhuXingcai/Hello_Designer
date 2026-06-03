import { describe, it, expect } from 'vitest';
import { parseKeywords } from './keyword-parser.js';

describe('parseKeywords', () => {
  it('parses a valid JSON array of keywords', () => {
    const raw = '["Glassmorphism", "Negative Space", "Grid System", "Warm Palette", "Card UI"]';
    const result = parseKeywords(raw);
    expect(result).toEqual(['Glassmorphism', 'Negative Space', 'Grid System', 'Warm Palette', 'Card UI']);
  });

  it('handles markdown code fences around JSON', () => {
    const raw = '```json\n["Typography", "Color Theory", "Minimalism"]\n```';
    const result = parseKeywords(raw);
    expect(result).toEqual(['Typography', 'Color Theory', 'Minimalism']);
  });

  it('handles code fences without language specifier', () => {
    const raw = '```\n["Sans Serif", "Flat Design"]\n```';
    const result = parseKeywords(raw);
    expect(result).toEqual(['Sans Serif', 'Flat Design']);
  });

  it('returns at most 10 keywords', () => {
    const keywords = Array.from({ length: 15 }, (_, i) => `Keyword${i}`);
    const raw = JSON.stringify(keywords);
    const result = parseKeywords(raw);
    expect(result).toHaveLength(10);
  });

  it('filters out keywords longer than 50 characters', () => {
    const longKeyword = 'A'.repeat(51);
    const raw = JSON.stringify(['Valid Keyword', longKeyword, 'Another Valid']);
    const result = parseKeywords(raw);
    expect(result).toEqual(['Valid Keyword', 'Another Valid']);
  });

  it('keeps keywords exactly 50 characters', () => {
    const exactKeyword = 'A'.repeat(50);
    const raw = JSON.stringify([exactKeyword, 'Short']);
    const result = parseKeywords(raw);
    expect(result).toContain(exactKeyword);
    expect(result).toContain('Short');
  });

  it('filters out non-string items from the array', () => {
    const raw = '["Valid", 123, null, "Also Valid", true, "Third"]';
    const result = parseKeywords(raw);
    expect(result).toEqual(['Valid', 'Also Valid', 'Third']);
  });

  it('filters out empty strings and whitespace-only strings', () => {
    const raw = '["Valid", "", "  ", "Also Valid"]';
    const result = parseKeywords(raw);
    expect(result).toEqual(['Valid', 'Also Valid']);
  });

  it('trims whitespace from keywords', () => {
    const raw = '["  Glassmorphism  ", " Card UI "]';
    const result = parseKeywords(raw);
    expect(result).toEqual(['Glassmorphism', 'Card UI']);
  });

  it('returns empty array for invalid JSON', () => {
    const raw = 'This is not JSON at all';
    const result = parseKeywords(raw);
    expect(result).toEqual([]);
  });

  it('returns empty array for empty string', () => {
    const result = parseKeywords('');
    expect(result).toEqual([]);
  });

  it('extracts array from within a JSON object', () => {
    const raw = '{"keywords": ["A", "B"]}';
    const result = parseKeywords(raw);
    expect(result).toEqual(['A', 'B']);
  });

  it('handles response with extra text before/after JSON array', () => {
    const raw = 'Here are the keywords:\n["Typography", "Layout"]\nHope this helps!';
    const result = parseKeywords(raw);
    expect(result).toEqual(['Typography', 'Layout']);
  });

  it('returns all valid keywords when fewer than 5 are present', () => {
    const raw = '["Only Two", "Keywords"]';
    const result = parseKeywords(raw);
    expect(result).toEqual(['Only Two', 'Keywords']);
    expect(result.length).toBeLessThan(5);
  });

  it('returns between 5 and 10 keywords when input has 5+ valid keywords', () => {
    const keywords = ['Typography', 'Color Theory', 'Grid System', 'Minimalism', 'Card UI', 'Flat Design', 'Responsive'];
    const raw = JSON.stringify(keywords);
    const result = parseKeywords(raw);
    expect(result.length).toBeGreaterThanOrEqual(5);
    expect(result.length).toBeLessThanOrEqual(10);
  });

  it('handles malformed JSON gracefully', () => {
    const raw = '["unclosed array';
    const result = parseKeywords(raw);
    expect(result).toEqual([]);
  });

  it('handles array with only invalid items', () => {
    const longKeywords = Array.from({ length: 5 }, () => 'A'.repeat(51));
    const raw = JSON.stringify(longKeywords);
    const result = parseKeywords(raw);
    expect(result).toEqual([]);
  });
});
