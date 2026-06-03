/**
 * WeekNavigator component.
 * Displays current week number, date range, navigation arrows,
 * "Today" button, and "Weekly Summary" icon button.
 *
 * Validates: Requirements 1.2, 1.3, 1.4, 1.6, 1.7, 8.1
 */

import { ChevronLeft, ChevronRight, BarChart2, Download, Trash2 } from 'lucide-react';
import {
  getWeekDates,
  getNextWeek,
  getPreviousWeek,
  getCurrentWeekId,
} from '@/lib/week-utils';
import { ThemeToggle } from '@/components/ThemeToggle';

interface WeekNavigatorProps {
  currentWeekId: string;
  onNavigate: (weekId: string) => void;
  onOpenSummary: () => void;
  onDownloadAll?: () => void;
  onDeleteSelected?: () => void;
  hasSelection?: boolean;
}

/**
 * Formats a date range for display.
 * Same month: "January 5 - 11"
 * Spanning months: "January 27 - February 2"
 */
function formatDateRange(start: Date, end: Date): string {
  const startMonth = start.toLocaleString('en-US', { month: 'long' });
  const endMonth = end.toLocaleString('en-US', { month: 'long' });
  const startDay = start.getDate();
  const endDay = end.getDate();

  if (startMonth === endMonth) {
    return `${startMonth} ${startDay} - ${endDay}`;
  }
  return `${startMonth} ${startDay} - ${endMonth} ${endDay}`;
}

/**
 * Extracts the week number from a weekId string (e.g., "2025-W03" → 3).
 */
function getWeekNumber(weekId: string): number {
  const match = weekId.match(/^(\d{4})-W(\d{2})$/);
  if (!match) return 0;
  return parseInt(match[2], 10);
}

export function WeekNavigator({
  currentWeekId,
  onNavigate,
  onOpenSummary,
  onDownloadAll,
  onDeleteSelected,
  hasSelection,
}: WeekNavigatorProps) {
  const { start, end } = getWeekDates(currentWeekId);
  const weekNumber = getWeekNumber(currentWeekId);
  const dateRange = formatDateRange(start, end);
  const isCurrentWeek = currentWeekId === getCurrentWeekId();

  return (
    <nav
      className="flex items-center justify-between px-6 py-4 bg-white border-b border-gray-100"
      aria-label="Week navigation"
    >
      <div className="flex items-center gap-4">
        {/* Previous week button */}
        <button
          onClick={() => onNavigate(getPreviousWeek(currentWeekId))}
          className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          aria-label="Previous week"
        >
          <ChevronLeft className="w-5 h-5 text-gray-600" />
        </button>

        {/* Week info */}
        <div className="text-center">
          <h2 className="text-lg font-semibold text-gray-900">
            Week {weekNumber}
          </h2>
          <p className="text-sm text-gray-500">{dateRange}</p>
        </div>

        {/* Next week button */}
        <button
          onClick={() => onNavigate(getNextWeek(currentWeekId))}
          className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          aria-label="Next week"
        >
          <ChevronRight className="w-5 h-5 text-gray-600" />
        </button>
      </div>

      <div className="flex items-center gap-2">
        {/* Today button - only shown when not on current week */}
        {!isCurrentWeek && (
          <button
            onClick={() => onNavigate(getCurrentWeekId())}
            className="px-3 py-1.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
          >
            Today
          </button>
        )}

        {/* Theme toggle */}
        <ThemeToggle />

        {/* Weekly Summary button */}
        <button
          onClick={onOpenSummary}
          className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          aria-label="Weekly Summary"
        >
          <BarChart2 className="w-5 h-5 text-gray-600" />
        </button>

        {/* Download all button */}
        <button
          onClick={onDownloadAll}
          className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          aria-label="Download all images and keywords"
          title="下载本周所有图片和关键词"
        >
          <Download className="w-5 h-5 text-gray-600" />
        </button>

        {/* Delete selected button - only shown when images are selected */}
        {hasSelection && (
          <button
            onClick={onDeleteSelected}
            className="p-2 rounded-lg hover:bg-red-50 transition-colors"
            aria-label="Delete selected images"
            title="删除选中的图片"
          >
            <Trash2 className="w-5 h-5 text-red-500" />
          </button>
        )}
      </div>
    </nav>
  );
}
