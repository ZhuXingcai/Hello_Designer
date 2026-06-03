/**
 * Hook for copying text to clipboard with success feedback.
 *
 * Validates: Requirements 4.3, 8.6
 */

import { useState, useCallback, useRef } from 'react';

const COPIED_DURATION_MS = 2000;

interface UseClipboardReturn {
  copyToClipboard: (text: string) => Promise<void>;
  isCopied: boolean;
}

export function useClipboard(): UseClipboardReturn {
  const [isCopied, setIsCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const copyToClipboard = useCallback(async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);

      // Clear any existing timer
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }

      setIsCopied(true);

      // Reset after duration
      timerRef.current = setTimeout(() => {
        setIsCopied(false);
      }, COPIED_DURATION_MS);
    } catch {
      // Clipboard API may fail in insecure contexts — fail silently
      console.warn('Failed to copy to clipboard');
    }
  }, []);

  return { copyToClipboard, isCopied };
}
