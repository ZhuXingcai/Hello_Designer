/**
 * WeekView component - root layout for the weekly view.
 * Layout: 3 days per row (Row 1: Mon/Tue/Wed, Row 2: Thu/Fri/Sat+Sun).
 * Canvas-style zoom centered on mouse position.
 */

import { useState, useCallback } from 'react';
import { getCurrentWeekId, getWeekDates } from '@/lib/week-utils';
import { useWeekData } from '@/hooks/useWeekData';
import { useClipboard } from '@/hooks/useClipboard';
import { useCanvasZoom } from '@/hooks/useCanvasZoom';
import { regenerateKeywords, deleteImage } from '@/lib/api-client';
import { useQueryClient } from '@tanstack/react-query';
import { WeekNavigator } from './WeekNavigator';
import { DayColumn } from './DayColumn';
import { WeekSummary } from './WeekSummary';
import { NoteArea } from '@/components/notes/NoteArea';
import { ZoomControls } from '@/components/ZoomControls';

export function WeekView() {
  const [weekId, setWeekId] = useState<string>(getCurrentWeekId);
  const { data, isLoading, error, deleteKeyword } = useWeekData(weekId);
  const [summaryOpen, setSummaryOpen] = useState(false);
  const { copyToClipboard } = useClipboard();
  const { zoom, zoomIn, zoomOut, resetZoom, handleWheel, setContainerRef } = useCanvasZoom();
  const queryClient = useQueryClient();

  const handleNavigate = useCallback((newWeekId: string) => {
    setWeekId(newWeekId);
  }, []);

  const handleOpenSummary = useCallback(() => {
    setSummaryOpen(true);
  }, []);

  const handleCloseSummary = useCallback(() => {
    setSummaryOpen(false);
  }, []);

  const handleCopyKeyword = useCallback((keyword: string) => {
    copyToClipboard(keyword);
  }, [copyToClipboard]);

  const handleDeleteKeyword = useCallback((imageId: string, keywordId: string) => {
    deleteKeyword({ imageId, keywordId });
  }, [deleteKeyword]);

  const handleRegenerate = useCallback(async (imageId: string) => {
    try {
      await regenerateKeywords(imageId);
      queryClient.invalidateQueries({ queryKey: ['week', weekId] });
    } catch (err) {
      console.error('Failed to regenerate keywords:', err);
    }
  }, [weekId, queryClient]);

  const handleDeleteImage = useCallback(async (imageId: string) => {
    try {
      await deleteImage(imageId);
      queryClient.invalidateQueries({ queryKey: ['week', weekId] });
    } catch (err) {
      console.error('Failed to delete image:', err);
    }
  }, [weekId, queryClient]);

  const handleDownloadAll = useCallback(() => {
    if (!data) return;
    const allImages = data.days.flatMap((day) =>
      day.images.map((img) => ({
        date: day.date,
        url: img.url,
        keywords: img.keywords.map((kw) => kw.text),
      }))
    );
    const blob = new Blob(
      [JSON.stringify({ weekId, images: allImages }, null, 2)],
      { type: 'application/json' }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${weekId}-keywords.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [data, weekId]);

  // Get the days for the current week
  const { days: weekDays } = getWeekDates(weekId);

  // Split into rows: Row 1 = Mon/Tue/Wed (0-2), Row 2 = Thu/Fri/Sat+Sun (3-6)
  const row1Days = weekDays.slice(0, 3); // Mon, Tue, Wed
  const row2Days = weekDays.slice(3, 7); // Thu, Fri, Sat, Sun

  const renderDayColumn = (day: Date) => {
    const dateStr = day.toISOString().split('T')[0];
    const dayData = data?.days?.find((d) => d.date === dateStr);
    const weekdayAbbr = day.toLocaleString('en-US', { weekday: 'short' }).toUpperCase();
    const dayNumber = day.getDate();

    return (
      <DayColumn
        key={dateStr}
        date={dateStr}
        dayNumber={dayNumber}
        weekday={weekdayAbbr}
        images={dayData?.images ?? []}
        weekId={weekId}
        onCopyKeyword={handleCopyKeyword}
        onDeleteKeyword={handleDeleteKeyword}
        onRegenerate={handleRegenerate}
        onDeleteImage={handleDeleteImage}
      />
    );
  };

  return (
    <div className="flex flex-col h-screen bg-background text-foreground">
      {/* Week Navigator */}
      <WeekNavigator
        currentWeekId={weekId}
        onNavigate={handleNavigate}
        onOpenSummary={handleOpenSummary}
        onDownloadAll={handleDownloadAll}
      />

      {/* Loading state */}
      {isLoading && (
        <div className="flex-1 flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin" />
            <p className="text-sm text-muted-foreground">Loading week data...</p>
          </div>
        </div>
      )}

      {/* Error state */}
      {error && !isLoading && (
        <div className="flex-1 flex items-center justify-center">
          <p className="text-sm text-destructive">
            Failed to load week data: {error.message}
          </p>
        </div>
      )}

      {/* Main content - zoomable canvas */}
      {!isLoading && !error && (
        <>
          <div
            ref={setContainerRef}
            className="flex-1 overflow-auto"
            onWheel={handleWheel}
          >
            <div
              style={{
                transform: `scale(${zoom})`,
                transformOrigin: 'top left',
              }}
            >
              {/* Row 1: Mon / Tue / Wed */}
              <div className="grid grid-cols-3 gap-0 border-b border-border">
                {row1Days.map(renderDayColumn)}
              </div>

              {/* Row 2: Thu / Fri / Sat+Sun (Sat and Sun share last column) */}
              <div className="grid grid-cols-3 gap-0">
                {row2Days.slice(0, 2).map(renderDayColumn)}
                {/* Sat + Sun merged into one column */}
                <div className="border-r border-border last:border-r-0">
                  <div className="grid grid-cols-2 h-full">
                    {row2Days.slice(2).map(renderDayColumn)}
                  </div>
                </div>
              </div>

              {/* Note Area */}
              <NoteArea weekId={weekId} notes={data?.notes ?? []} />
            </div>
          </div>

          {/* Zoom Controls */}
          <ZoomControls
            zoom={zoom}
            onZoomIn={zoomIn}
            onZoomOut={zoomOut}
            onReset={resetZoom}
          />
        </>
      )}

      {/* Week Summary popover */}
      <WeekSummary
        weekId={weekId}
        isOpen={summaryOpen}
        onClose={handleCloseSummary}
      />
    </div>
  );
}
