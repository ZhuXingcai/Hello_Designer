/**
 * Server-side ISO 8601 week utility functions.
 * All weeks start on Monday and end on Sunday.
 * Week numbering follows ISO 8601: the week containing the year's first Thursday
 * is week 1 of that year.
 */

/** Weekday abbreviations indexed by offset from Monday (0=Mon, 6=Sun) */
const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/**
 * Validates a week ID string format ("YYYY-Www").
 * Returns true if the format is valid.
 */
export function isValidWeekId(weekId: string): boolean {
  return /^\d{4}-W\d{2}$/.test(weekId);
}

/**
 * Parses a week ID string (e.g., "2025-W03") into year and week number.
 * Throws if the format is invalid.
 */
export function parseWeekId(weekId: string): { year: number; week: number } {
  const match = weekId.match(/^(\d{4})-W(\d{2})$/);
  if (!match) {
    throw new Error(`Invalid week ID format: "${weekId}". Expected format: "YYYY-Www"`);
  }
  return { year: parseInt(match[1], 10), week: parseInt(match[2], 10) };
}

/**
 * Returns the ISO week identifier for a given date (e.g., "2025-W03").
 */
export function getWeekId(date: Date): string {
  const { year, week } = getISOWeekNumber(date);
  return `${year}-W${String(week).padStart(2, '0')}`;
}

/**
 * Returns the start (Monday) and end (Sunday) dates as ISO date strings,
 * plus all 7 days with metadata for a given week ID.
 */
export function getWeekDates(weekId: string): {
  start: string;
  end: string;
  days: { date: string; dayNumber: number; weekday: string }[];
} {
  const { year, week } = parseWeekId(weekId);
  const monday = getMonday(year, week);

  const days: { date: string; dayNumber: number; weekday: string }[] = [];
  for (let i = 0; i < 7; i++) {
    const day = new Date(monday);
    day.setDate(monday.getDate() + i);
    days.push({
      date: formatDate(day),
      dayNumber: day.getDate(),
      weekday: WEEKDAYS[i],
    });
  }

  return {
    start: days[0].date,
    end: days[6].date,
    days,
  };
}

/**
 * Returns the current week's ID based on server time.
 */
export function getCurrentWeekId(): string {
  return getWeekId(new Date());
}

// --- Internal helpers ---

/**
 * Formats a Date as an ISO date string (YYYY-MM-DD).
 */
function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Computes the ISO 8601 week number and year for a given date.
 */
function getISOWeekNumber(date: Date): { year: number; week: number } {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());

  // Set to nearest Thursday: current date + 4 - current day number (Monday=1, Sunday=7)
  const dayOfWeek = d.getDay() || 7; // Convert Sunday (0) to 7
  d.setDate(d.getDate() + 4 - dayOfWeek);

  // The ISO year is the year of the Thursday
  const year = d.getFullYear();

  // January 1st of that year
  const jan1 = new Date(year, 0, 1);

  // Calculate the week number
  const daysSinceJan1 = Math.round((d.getTime() - jan1.getTime()) / (24 * 60 * 60 * 1000));
  const week = Math.ceil((daysSinceJan1 + 1) / 7);

  return { year, week };
}

/**
 * Returns the Monday (start date) of a given ISO week.
 */
function getMonday(year: number, week: number): Date {
  // January 4th is always in ISO week 1
  const jan4 = new Date(year, 0, 4);

  // Find the Monday of week 1
  const dayOfWeek = jan4.getDay() || 7;
  const mondayOfWeek1 = new Date(jan4);
  mondayOfWeek1.setDate(jan4.getDate() - (dayOfWeek - 1));

  // Offset to the target week
  const targetMonday = new Date(mondayOfWeek1);
  targetMonday.setDate(mondayOfWeek1.getDate() + (week - 1) * 7);

  return targetMonday;
}
