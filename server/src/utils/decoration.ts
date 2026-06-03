import type { DecorationType } from '../../../shared/types.js';

const DECORATION_TYPES: DecorationType[] = ['tape', 'pushpin', 'paperclip', 'washi_tape'];

/**
 * Randomly selects a decoration type for an image card.
 * Returns one of: 'tape', 'pushpin', 'paperclip', 'washi_tape'.
 */
export function selectDecoration(): DecorationType {
  const index = Math.floor(Math.random() * DECORATION_TYPES.length);
  return DECORATION_TYPES[index];
}
