/**
 * TerminologyTag component.
 * Displays "FirstKeyword +N" badge at bottom of ImageCard.
 * On hover, opens TagPopover with full keyword list.
 * Empty state shows regenerate button.
 *
 * Validates: Requirements 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 4.7, 4.8
 */

import { useState, useRef, useCallback } from 'react';
import { RefreshCw } from 'lucide-react';
import type { Keyword } from '@/types';
import { TagPopover } from './TagPopover';

interface TerminologyTagProps {
  keywords: Keyword[];
  onCopy: (keyword: string) => void;
  onDelete: (keywordId: string) => void;
  onRegenerate: () => void;
}

export function TerminologyTag({
  keywords,
  onCopy,
  onDelete,
  onRegenerate,
}: TerminologyTagProps) {
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleMouseEnter = useCallback(() => {
    // Cancel any pending close
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setIsPopoverOpen(true);
  }, []);

  const handleMouseLeave = useCallback(() => {
    // Collapse within 200ms as per requirement 4.2
    closeTimerRef.current = setTimeout(() => {
      setIsPopoverOpen(false);
    }, 200);
  }, []);

  const handlePopoverClose = useCallback(() => {
    closeTimerRef.current = setTimeout(() => {
      setIsPopoverOpen(false);
    }, 200);
  }, []);

  // Empty state: show regenerate button
  if (keywords.length === 0) {
    return (
      <button
        onClick={onRegenerate}
        className="flex items-center gap-1 text-[10px] text-muted-foreground hover:text-foreground transition-colors"
        aria-label="Regenerate keywords"
      >
        <RefreshCw className="w-3 h-3" />
        <span>Regenerate</span>
      </button>
    );
  }

  const firstKeyword = keywords[0];
  const remainingCount = keywords.length - 1;

  return (
    <div
      className="relative"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Compact badge: "FirstKeyword +N" */}
      <div className="flex items-center gap-0.5 cursor-pointer">
        <span className="text-[10px] text-foreground truncate font-medium">
          {firstKeyword.text}
        </span>
        {remainingCount > 0 && (
          <span className="text-[9px] text-muted-foreground flex-shrink-0">
            +{remainingCount}
          </span>
        )}
      </div>

      {/* Full keyword list popover */}
      <TagPopover
        keywords={keywords}
        onCopy={onCopy}
        onDelete={onDelete}
        onRegenerate={onRegenerate}
        isOpen={isPopoverOpen}
        onClose={handlePopoverClose}
      />
    </div>
  );
}
