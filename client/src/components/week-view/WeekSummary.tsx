/**
 * WeekSummary component.
 * Floating popover with warm cream background showing weekly statistics:
 * "Week N Summary" title in handwriting font, subtitle, Total Items and
 * Terms Found stats, top 5 terms with rank/count/copy button, close button.
 * Fetches stats dynamically via GET /api/summary/:weekId on open.
 *
 * Validates: Requirements 8.1, 8.2, 8.3, 8.4, 8.5, 8.6, 8.7, 8.8
 */

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Copy, Check, Loader2 } from 'lucide-react';
import { fetchWeekSummary } from '@/lib/api-client';
import { useClipboard } from '@/hooks/useClipboard';
import type { WeekSummaryResponse } from '@/types';

interface WeekSummaryProps {
  weekId: string;
  isOpen: boolean;
  onClose: () => void;
}

/**
 * Extracts the week number from a weekId string (e.g., "2025-W03" → 3).
 */
function getWeekNumber(weekId: string): number {
  const match = weekId.match(/^(\d{4})-W(\d{2})$/);
  if (!match) return 0;
  return parseInt(match[2], 10);
}

export function WeekSummary({ weekId, isOpen, onClose }: WeekSummaryProps) {
  const [data, setData] = useState<WeekSummaryResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch summary data each time the popover opens
  useEffect(() => {
    if (!isOpen) {
      // Reset state when closed
      setData(null);
      setError(null);
      return;
    }

    let cancelled = false;
    setIsLoading(true);
    setError(null);

    fetchWeekSummary(weekId)
      .then((response) => {
        if (!cancelled) {
          setData(response);
          setIsLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message || 'Failed to load summary');
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, weekId]);

  const weekNumber = getWeekNumber(weekId);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm"
            onClick={onClose}
            aria-hidden="true"
          />

          {/* Summary card */}
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-[360px] max-w-[90vw] rounded-2xl shadow-2xl border border-border overflow-hidden"
            style={{ backgroundColor: 'hsl(var(--note))' }}
            role="dialog"
            aria-modal="true"
            aria-label={`Week ${weekNumber} Summary`}
          >
            {/* Header */}
            <div className="relative px-5 pt-5 pb-3">
              {/* Close button */}
              <button
                onClick={onClose}
                className="absolute top-3 right-3 p-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
                aria-label="Close summary"
              >
                <X className="w-4 h-4 text-note-foreground/60" />
              </button>

              {/* Title */}
              <h2
                className="font-handwriting text-2xl font-semibold"
                style={{ color: 'hsl(var(--note-foreground))' }}
              >
                Week {weekNumber} Summary
              </h2>
              <p
                className="text-sm mt-0.5"
                style={{ color: 'hsl(var(--note-foreground) / 0.7)' }}
              >
                Your design vocabulary this week
              </p>
            </div>

            {/* Content */}
            <div className="px-5 pb-5">
              {isLoading && <LoadingContent />}
              {error && <ErrorContent error={error} />}
              {data && !isLoading && !error && <SummaryContent data={data} />}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function LoadingContent() {
  return (
    <div className="flex items-center justify-center py-8">
      <Loader2 className="w-5 h-5 animate-spin text-note-foreground/50" />
    </div>
  );
}

function ErrorContent({ error }: { error: string }) {
  return (
    <div className="text-center py-6">
      <p className="text-sm text-destructive">{error}</p>
    </div>
  );
}

function SummaryContent({ data }: { data: WeekSummaryResponse }) {
  return (
    <div className="space-y-4">
      {/* Stats row */}
      <div className="flex gap-4">
        <StatCard label="Total Items" value={data.totalItems} />
        <StatCard label="Terms Found" value={data.termsFound} />
      </div>

      {/* Top terms */}
      {data.topTerms.length > 0 && (
        <div>
          <h3
            className="text-[11px] font-semibold uppercase tracking-wider mb-2"
            style={{ color: 'hsl(var(--note-foreground) / 0.6)' }}
          >
            Top Terms This Week
          </h3>
          <ul className="space-y-1" role="list">
            {data.topTerms.map((term) => (
              <TopTermRow
                key={`${term.rank}-${term.keyword}`}
                rank={term.rank}
                keyword={term.keyword}
                count={term.count}
              />
            ))}
          </ul>
        </div>
      )}

      {data.topTerms.length === 0 && (
        <p
          className="text-sm text-center py-2"
          style={{ color: 'hsl(var(--note-foreground) / 0.6)' }}
        >
          No terms collected this week yet.
        </p>
      )}
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div
      className="flex-1 rounded-lg px-3 py-2 text-center"
      style={{ backgroundColor: 'hsl(var(--note-foreground) / 0.05)' }}
    >
      <p
        className="text-2xl font-bold font-handwriting"
        style={{ color: 'hsl(var(--note-foreground))' }}
      >
        {value}
      </p>
      <p
        className="text-[11px]"
        style={{ color: 'hsl(var(--note-foreground) / 0.6)' }}
      >
        {label}
      </p>
    </div>
  );
}

function TopTermRow({
  rank,
  keyword,
  count,
}: {
  rank: number;
  keyword: string;
  count: number;
}) {
  const { copyToClipboard, isCopied } = useClipboard();

  const handleCopy = () => {
    copyToClipboard(keyword);
  };

  return (
    <li
      className="flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
    >
      {/* Rank */}
      <span
        className="text-xs font-medium w-5 text-center flex-shrink-0"
        style={{ color: 'hsl(var(--note-foreground) / 0.5)' }}
      >
        {rank}
      </span>

      {/* Keyword */}
      <span
        className="flex-1 text-sm truncate"
        style={{ color: 'hsl(var(--note-foreground))' }}
      >
        {keyword}
      </span>

      {/* Count */}
      <span
        className="text-xs flex-shrink-0"
        style={{ color: 'hsl(var(--note-foreground) / 0.5)' }}
      >
        {count}x
      </span>

      {/* Copy button */}
      <button
        onClick={handleCopy}
        className="p-1 rounded hover:bg-black/10 dark:hover:bg-white/10 transition-colors flex-shrink-0"
        aria-label={`Copy "${keyword}" to clipboard`}
        title={isCopied ? 'Copied!' : `Copy "${keyword}"`}
      >
        {isCopied ? (
          <Check className="w-3.5 h-3.5 text-green-600 dark:text-green-400" />
        ) : (
          <Copy className="w-3.5 h-3.5" style={{ color: 'hsl(var(--note-foreground) / 0.5)' }} />
        )}
      </button>
    </li>
  );
}
