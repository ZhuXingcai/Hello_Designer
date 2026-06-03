/**
 * ImageCard component.
 * Compact thumbnail card displaying an uploaded design screenshot with
 * decoration accent, loading/error states, and terminology tag overlay.
 *
 * Validates: Requirements 2.3, 2.4, 2.8, 3.5, 3.6, 3.7, 6.5
 */

import { motion } from 'framer-motion';
import { AlertCircle, RefreshCw, Loader2 } from 'lucide-react';
import { useState, useCallback, type MouseEvent } from 'react';
import type { Keyword, DecorationType } from '@/types';
import { DecorationElement } from './DecorationElement';
import { TerminologyTag } from './TerminologyTag';

interface ImageCardProps {
  id: string;
  imageUrl: string;
  keywords: Keyword[];
  decoration: DecorationType;
  isLoading: boolean;
  error?: string;
  retryCount: number;
  size?: number;
  onRetry: () => void;
  onDeleteKeyword?: (keywordId: string) => void;
  onCopyKeyword?: (keyword: string) => void;
  onRegenerate?: () => void;
  onDelete?: () => void;
}

export function ImageCard({
  id,
  imageUrl,
  keywords,
  decoration,
  isLoading,
  error,
  retryCount,
  size = 100,
  onRetry,
  onDeleteKeyword,
  onCopyKeyword,
  onRegenerate,
  onDelete,
}: ImageCardProps) {
  const isRetryDisabled = retryCount >= 3;
  const [showContextMenu, setShowContextMenu] = useState(false);
  const [menuPos, setMenuPos] = useState({ x: 0, y: 0 });

  const handleContextMenu = useCallback((e: MouseEvent) => {
    e.preventDefault();
    setMenuPos({ x: e.clientX, y: e.clientY });
    setShowContextMenu(true);
  }, []);

  const handleCloseMenu = useCallback(() => {
    setShowContextMenu(false);
  }, []);

  const handleDelete = useCallback(() => {
    setShowContextMenu(false);
    onDelete?.();
  }, [onDelete]);

  return (
    <>
      <motion.div
        className="relative rounded border border-border shadow-sm bg-card overflow-visible"
        style={{ width: size }}
        whileHover={{ scale: 1.05, boxShadow: '0 4px 16px rgba(0,0,0,0.1)' }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
        data-image-id={id}
        onContextMenu={handleContextMenu}
      >
      {/* Decoration element */}
      <DecorationElement type={decoration} />

      {/* Image thumbnail - 1:1 square */}
      <div className="w-full aspect-square overflow-hidden rounded-t">
        <img
          src={imageUrl}
          alt="Design screenshot"
          className="w-full h-full object-cover"
          loading="lazy"
        />
      </div>

      {/* Tag area: loading, error, or terminology tags */}
      <div className="px-1.5 py-1 min-h-[24px]">
        {isLoading && <LoadingState />}
        {!isLoading && error && (
          <ErrorState
            error={error}
            retryCount={retryCount}
            isRetryDisabled={isRetryDisabled}
            onRetry={onRetry}
          />
        )}
        {!isLoading && !error && (
          <TerminologyTag
            keywords={keywords}
            onCopy={onCopyKeyword || (() => {})}
            onDelete={onDeleteKeyword || (() => {})}
            onRegenerate={onRegenerate || (() => {})}
          />
        )}
      </div>
      </motion.div>

      {/* Right-click context menu */}
      {showContextMenu && (
        <>
          <div className="fixed inset-0 z-[100]" onClick={handleCloseMenu} />
          <div
            className="fixed z-[101] bg-card border border-border rounded-lg shadow-lg py-1 min-w-[120px]"
            style={{ left: menuPos.x, top: menuPos.y }}
          >
            <button
              onClick={handleDelete}
              className="w-full px-3 py-1.5 text-left text-sm text-destructive hover:bg-destructive/10 transition-colors"
            >
              删除图片
            </button>
          </div>
        </>
      )}
    </>
  );
}

/** Small spinner/pulse animation in the tag area during AI analysis */
function LoadingState() {
  return (
    <div className="flex items-center gap-1">
      <Loader2 className="w-3 h-3 text-muted-foreground animate-spin" />
      <span className="text-[10px] text-muted-foreground">Analyzing...</span>
    </div>
  );
}

/** Error icon with retry button */
function ErrorState({
  error,
  retryCount,
  isRetryDisabled,
  onRetry,
}: {
  error: string;
  retryCount: number;
  isRetryDisabled: boolean;
  onRetry: () => void;
}) {
  return (
    <div className="flex items-center gap-1">
      <AlertCircle className="w-3 h-3 text-destructive flex-shrink-0" />
      <span className="text-[9px] text-destructive truncate flex-1" title={error}>
        {isRetryDisabled ? 'Max retries reached' : 'Failed'}
      </span>
      <button
        onClick={onRetry}
        disabled={isRetryDisabled}
        className="p-0.5 rounded hover:bg-muted transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        aria-label={`Retry analysis (${retryCount}/3 attempts used)`}
        title={isRetryDisabled ? 'Maximum retries reached' : `Retry (${retryCount}/3)`}
      >
        <RefreshCw className="w-3 h-3 text-muted-foreground" />
      </button>
    </div>
  );
}
