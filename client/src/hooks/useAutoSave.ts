/**
 * Hook for debounced auto-save with status tracking.
 * Retains content on error and retries on next edit.
 *
 * Validates: Requirements 5.5, 5.7
 */

import { useState, useCallback, useRef, useEffect } from 'react';
import type { SaveStatus } from '@/types';

const DEBOUNCE_MS = 500;

interface UseAutoSaveOptions {
  /** The save function to call with the current content */
  saveFn: (content: string) => Promise<void>;
}

interface UseAutoSaveReturn {
  saveStatus: SaveStatus;
  triggerSave: (content: string) => void;
}

export function useAutoSave({ saveFn }: UseAutoSaveOptions): UseAutoSaveReturn {
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle');
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const saveFnRef = useRef(saveFn);
  const isMountedRef = useRef(true);

  // Keep saveFn ref up to date without triggering re-renders
  saveFnRef.current = saveFn;

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const triggerSave = useCallback((content: string) => {
    // Clear any pending debounce
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    setSaveStatus('saving');

    timerRef.current = setTimeout(async () => {
      try {
        await saveFnRef.current(content);
        if (isMountedRef.current) {
          setSaveStatus('saved');
        }
      } catch {
        if (isMountedRef.current) {
          // On error: retain content (caller still has it), set error status
          // Next edit will trigger a retry automatically
          setSaveStatus('error');
        }
      }
    }, DEBOUNCE_MS);
  }, []);

  return { saveStatus, triggerSave };
}
