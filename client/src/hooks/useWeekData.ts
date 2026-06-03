/**
 * Hook for fetching and managing week data.
 * Uses TanStack Query with optimistic update support for keyword deletion.
 *
 * Validates: Requirements 1.5, 7.2
 */

import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { fetchWeekData, deleteKeyword } from '@/lib/api-client';
import type { WeekDataResponse } from '@/types';

export function useWeekData(weekId: string) {
  const queryClient = useQueryClient();

  const { data, isLoading, error } = useQuery<WeekDataResponse>({
    queryKey: ['week', weekId],
    queryFn: () => fetchWeekData(weekId),
    enabled: !!weekId,
  });

  const deleteKeywordMutation = useMutation({
    mutationFn: ({ imageId, keywordId }: { imageId: string; keywordId: string }) =>
      deleteKeyword(imageId, keywordId),
    onMutate: async ({ imageId, keywordId }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['week', weekId] });

      // Snapshot previous value
      const previousData = queryClient.getQueryData<WeekDataResponse>(['week', weekId]);

      // Optimistically remove the keyword
      queryClient.setQueryData<WeekDataResponse>(['week', weekId], (old) => {
        if (!old) return old;
        return {
          ...old,
          days: old.days.map((day) => ({
            ...day,
            images: day.images.map((image) => {
              if (image.id !== imageId) return image;
              return {
                ...image,
                keywords: image.keywords.filter((kw) => kw.id !== keywordId),
              };
            }),
          })),
        };
      });

      return { previousData };
    },
    onError: (_err, _vars, context) => {
      // Rollback on error
      if (context?.previousData) {
        queryClient.setQueryData(['week', weekId], context.previousData);
      }
    },
    onSettled: () => {
      // Refetch to ensure consistency
      queryClient.invalidateQueries({ queryKey: ['week', weekId] });
    },
  });

  return {
    data,
    isLoading,
    error: error as Error | null,
    deleteKeyword: deleteKeywordMutation.mutate,
    isDeletingKeyword: deleteKeywordMutation.isPending,
  };
}
