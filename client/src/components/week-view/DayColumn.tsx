/**
 * DayColumn component.
 * A cell in the week grid representing a single day.
 * Images are 1:1 square, auto-sizing based on count.
 * Supports paste (Ctrl+V) and drag-and-drop.
 * Click on column to select it for paste target.
 */

import { useState, useCallback, useRef, type DragEvent, type ClipboardEvent } from 'react';
import { motion } from 'framer-motion';
import { useImageUpload } from '@/hooks/useImageUpload';
import { validateImageFile } from '@/lib/validation';
import { ImageCard } from '@/components/image-card/ImageCard';
import type { ImageData } from '@/types';

const DAILY_IMAGE_LIMIT = 20;

interface DayColumnProps {
  date: string;
  dayNumber: number;
  weekday: string;
  images: ImageData[];
  weekId: string;
  onCopyKeyword: (keyword: string) => void;
  onDeleteKeyword: (imageId: string, keywordId: string) => void;
  onRegenerate: (imageId: string) => void;
  onDeleteImage: (imageId: string) => void;
}

/**
 * Compute image size based on count.
 * Fewer images = larger thumbnails, more images = smaller.
 */
function getImageSize(count: number): number {
  if (count <= 1) return 160;
  if (count <= 2) return 130;
  if (count <= 4) return 100;
  if (count <= 6) return 80;
  if (count <= 9) return 70;
  return 60;
}

export function DayColumn({
  date,
  dayNumber,
  weekday,
  images,
  weekId,
  onCopyKeyword,
  onDeleteKeyword,
  onRegenerate,
  onDeleteImage,
}: DayColumnProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [isSelected, setIsSelected] = useState(false);
  const [limitError, setLimitError] = useState<string | null>(null);
  const columnRef = useRef<HTMLDivElement>(null);

  const { upload, isUploading, error: uploadError } = useImageUpload({ weekId, date });

  const isAtLimit = images.length >= DAILY_IMAGE_LIMIT;
  const imageSize = getImageSize(images.length);

  const handleFile = useCallback(
    (file: File) => {
      setLimitError(null);
      if (isAtLimit) {
        setLimitError('每天最多 20 张图片');
        return;
      }
      const validation = validateImageFile(file);
      if (!validation.valid) {
        setLimitError(validation.error ?? 'Invalid file');
        return;
      }
      upload(file);
    },
    [isAtLimit, upload]
  );

  // Click to select this column as paste target
  const handleClick = useCallback(() => {
    setIsSelected(true);
    columnRef.current?.focus();
  }, []);

  // Paste handler
  const handlePaste = useCallback(
    (e: ClipboardEvent<HTMLDivElement>) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of Array.from(items)) {
        if (item.type.startsWith('image/')) {
          e.preventDefault();
          const file = item.getAsFile();
          if (file) handleFile(file);
          return;
        }
      }
    },
    [handleFile]
  );

  // Drag-and-drop
  const handleDragOver = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer.types.includes('Files')) setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const relatedTarget = e.relatedTarget as Node | null;
    if (!columnRef.current?.contains(relatedTarget)) setIsDragOver(false);
  }, []);

  const handleDrop = useCallback(
    (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragOver(false);
      const files = e.dataTransfer.files;
      for (const file of Array.from(files)) {
        if (file.type.startsWith('image/')) {
          handleFile(file);
          return;
        }
      }
    },
    [handleFile]
  );

  const handleBlur = useCallback(() => {
    setIsSelected(false);
  }, []);

  const displayError = limitError || uploadError;

  return (
    <motion.div
      ref={columnRef}
      className={`flex flex-col min-h-[300px] border-r border-border last:border-r-0 p-3 ${
        isSelected ? 'ring-2 ring-primary/30 bg-primary/5' : ''
      }`}
      tabIndex={0}
      onClick={handleClick}
      onBlur={handleBlur}
      onPaste={handlePaste}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      animate={{
        backgroundColor: isDragOver ? 'rgba(99, 102, 241, 0.05)' : 'transparent',
      }}
      transition={{ duration: 0.15 }}
      aria-label={`${weekday} ${dayNumber}`}
    >
      {/* Day header */}
      <div className="text-center mb-3 select-none">
        <div className="text-3xl font-light text-foreground">{dayNumber}</div>
        <div className="text-[10px] text-muted-foreground uppercase tracking-widest">
          {weekday}
        </div>
      </div>

      {/* Image grid - auto-wrap, 1:1 square images */}
      <div className="flex flex-wrap gap-2 flex-1 content-start">
        {images.map((image) => (
          <ImageCard
            key={image.id}
            id={image.id}
            imageUrl={image.url}
            keywords={image.keywords}
            decoration={image.decoration}
            isLoading={image.status === 'loading'}
            error={image.status === 'error' ? image.error : undefined}
            retryCount={image.retryCount}
            size={imageSize}
            onRetry={() => onRegenerate(image.id)}
            onCopyKeyword={onCopyKeyword}
            onDeleteKeyword={(keywordId) => onDeleteKeyword(image.id, keywordId)}
            onRegenerate={() => onRegenerate(image.id)}
            onDelete={() => onDeleteImage(image.id)}
          />
        ))}

        {/* Upload indicator */}
        {isUploading && (
          <div
            className="flex items-center justify-center rounded border border-dashed border-muted"
            style={{ width: imageSize, height: imageSize }}
          >
            <div className="w-5 h-5 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin" />
          </div>
        )}
      </div>

      {/* Empty state */}
      {images.length === 0 && !isUploading && (
        <div className="flex-1 flex items-center justify-center rounded-lg border-2 border-dashed border-muted/50 min-h-[100px]">
          <p className="text-xs text-muted-foreground/40">
            {isSelected ? 'Ctrl+V 粘贴图片' : '点击选中后粘贴'}
          </p>
        </div>
      )}

      {/* Error */}
      {displayError && (
        <p className="mt-2 text-[10px] text-destructive text-center">
          {displayError}
        </p>
      )}

      {/* Drag hint */}
      {isDragOver && (
        <div className="mt-1 text-[10px] text-indigo-500 text-center font-medium">
          释放上传
        </div>
      )}
    </motion.div>
  );
}
