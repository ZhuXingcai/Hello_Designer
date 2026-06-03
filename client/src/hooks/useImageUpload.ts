/**
 * Hook for handling image upload with validation and keyword generation polling.
 *
 * Validates: Requirements 2.1, 2.2, 3.1, 3.5, 3.6
 */

import { useState, useCallback, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { uploadImage, getImage } from '@/lib/api-client';
import { validateImageFile } from '@/lib/validation';

const POLL_INTERVAL_MS = 2000;

interface UseImageUploadOptions {
  weekId: string;
  date: string;
}

interface UseImageUploadReturn {
  upload: (file: File) => Promise<void>;
  isUploading: boolean;
  error: string | null;
}

export function useImageUpload({ weekId, date }: UseImageUploadOptions): UseImageUploadReturn {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const abortRef = useRef(false);

  const pollForKeywords = useCallback(async (imageId: string) => {
    abortRef.current = false;

    while (!abortRef.current) {
      await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS));

      if (abortRef.current) break;

      const result = await getImage(imageId);

      if (result.status !== 'loading') {
        // Keywords generated or error occurred — invalidate week data
        queryClient.invalidateQueries({ queryKey: ['week', weekId] });
        break;
      }
    }
  }, [weekId, queryClient]);

  const upload = useCallback(async (file: File) => {
    setError(null);

    // Validate file before upload
    const validation = validateImageFile(file);
    if (!validation.valid) {
      setError(validation.error ?? 'Invalid file');
      return;
    }

    setIsUploading(true);

    try {
      const result = await uploadImage(file, date, weekId);

      // Invalidate to show the new image immediately (with loading status)
      queryClient.invalidateQueries({ queryKey: ['week', weekId] });

      // Poll for keyword generation completion
      await pollForKeywords(result.id);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Upload failed';
      setError(message);
    } finally {
      setIsUploading(false);
    }
  }, [date, weekId, queryClient, pollForKeywords]);

  return { upload, isUploading, error };
}
