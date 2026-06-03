/**
 * TagPopover component.
 * Floating popover showing all keywords with copy-to-clipboard on click,
 * delete button on row hover, and 200ms collapse animation.
 * Empty state shows a regenerate button.
 *
 * Validates: Requirements 4.2, 4.3, 4.4, 4.5, 4.6, 4.7, 4.8
 */

import { motion, AnimatePresence } from 'framer-motion';
import { Copy, X, RefreshCw, Check } from 'lucide-react';
import { useState } from 'react';
import type { Keyword } from '@/types';
import { useClipboard } from '@/hooks/useClipboard';

interface TagPopoverProps {
  keywords: Keyword[];
  onCopy: (keyword: string) => void;
  onDelete: (keywordId: string) => void;
  onRegenerate: () => void;
  isOpen: boolean;
  onClose: () => void;
}

export function TagPopover({
  keywords,
  onCopy,
  onDelete,
  onRegenerate,
  isOpen,
  onClose,
}: TagPopoverProps) {
  const { copyToClipboard, isCopied } = useClipboard();
  const [copiedKeywordId, setCopiedKeywordId] = useState<string | null>(null);

  const handleCopy = (keyword: Keyword) => {
    copyToClipboard(keyword.text);
    onCopy(keyword.text);
    setCopiedKeywordId(keyword.id);
    setTimeout(() => setCopiedKeywordId(null), 2000);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: 4, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 4, scale: 0.95 }}
          transition={{ duration: 0.2 }}
          className="absolute bottom-full left-0 mb-1 z-50 min-w-[160px] max-w-[220px] bg-card border border-border rounded-lg shadow-lg p-2"
          onMouseLeave={onClose}
        >
          {keywords.length === 0 ? (
            <EmptyPopoverState onRegenerate={onRegenerate} />
          ) : (
            <ul className="space-y-0.5" role="list">
              {keywords.map((keyword) => (
                <KeywordRow
                  key={keyword.id}
                  keyword={keyword}
                  isCopied={copiedKeywordId === keyword.id}
                  onCopy={() => handleCopy(keyword)}
                  onDelete={() => onDelete(keyword.id)}
                />
              ))}
            </ul>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function KeywordRow({
  keyword,
  isCopied,
  onCopy,
  onDelete,
}: {
  keyword: Keyword;
  isCopied: boolean;
  onCopy: () => void;
  onDelete: () => void;
}) {
  return (
    <li className="group flex items-center gap-1 px-1.5 py-1 rounded hover:bg-muted transition-colors">
      <span className="flex-1 text-xs text-foreground truncate">
        {keyword.text}
      </span>

      {/* Copy button - always visible */}
      <button
        onClick={onCopy}
        className="p-0.5 rounded hover:bg-accent transition-colors"
        aria-label={`Copy ${keyword.text}`}
        title="Copy"
      >
        {isCopied ? (
          <Check className="w-3 h-3 text-green-500" />
        ) : (
          <Copy className="w-3 h-3 text-muted-foreground" />
        )}
      </button>

      {/* Delete button - visible on row hover */}
      <button
        onClick={onDelete}
        className="p-0.5 rounded opacity-0 group-hover:opacity-100 hover:bg-destructive/10 transition-all"
        aria-label={`Delete ${keyword.text}`}
        title="Delete keyword"
      >
        <X className="w-3 h-3 text-destructive" />
      </button>
    </li>
  );
}

function EmptyPopoverState({ onRegenerate }: { onRegenerate: () => void }) {
  return (
    <div className="flex flex-col items-center gap-2 py-2 px-1">
      <p className="text-xs text-muted-foreground text-center">
        No keywords yet
      </p>
      <button
        onClick={onRegenerate}
        className="flex items-center gap-1 px-2 py-1 text-xs text-primary hover:bg-primary/10 rounded transition-colors"
        aria-label="Regenerate keywords"
      >
        <RefreshCw className="w-3 h-3" />
        <span>Regenerate</span>
      </button>
    </div>
  );
}
