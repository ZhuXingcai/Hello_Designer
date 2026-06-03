/**
 * ISO 8601 week utility functions.
 * All weeks start on Monday and end on Sunday.
 * Week numbering follows ISO 8601: the week containing the year's first Thursday
 * is week 1 of that year.
 */

/**
 * Returns the ISO week identifier for a given date (e.g., "2025-W03").
 * Uses ISO 8601 week numbering where weeks start on Monday and
 * the first week of the year contains the first Thursday.
 */
export function getWeekId(date: Date): string {
  const { year, week } = getISOWeekNumber(date);
  return `${year}-W${String(week).padStart(2, '0')}`;
}

/**
 * Returns the start (Monday), end (Sunday), and all 7 days for a given week ID.
 */
export function getWeekDates(weekId: string): { start: Date; end: Date; days: Date[] } {
  const { year, week } = parseWeekId(weekId);
  const monday = getMonday(year, week);

  const days: Date[] = [];
  for (let i = 0; i < 7; i++) {
    const day = new Date(monday);
    day.setDate(monday.getDate() + i);
    days.push(day);
  }

  const sunday = days[6];
  return { start: monday, end: sunday, days };
}

/**
 * Returns the next week's ID given a week ID.
 */
export function getNextWeek(weekId: string): string {
  const { start } = getWeekDates(weekId);
  const nextMonday = new Date(start);
  nextMonday.setDate(start.getDate() + 7);
  return getWeekId(nextMonday);
}

/**
 * Returns the previous week's ID given a week ID.
 */
export function getPreviousWeek(weekId: string): string {
  const { start } = getWeekDates(weekId);
  const prevMonday = new Date(start);
  prevMonday.setDate(start.getDate() - 7);
  return getWeekId(prevMonday);
}

/**
 * Returns the current week's ID based on local timezone.
 */
export function getCurrentWeekId(): string {
  return getWeekId(new Date());
}

// --- Internal helpers ---

/**
 * Parses a week ID string (e.g., "2025-W03") into year and week number.
 */
function parseWeekId(weekId: string): { year: number; week: number } {
  const match = weekId.match(/^(\d{4})-W(\d{2})$/);
  if (!match) {
    throw new Error(`Invalid week ID format: "${weekId}". Expected format: "YYYY-Www"`);
  }
  return { year: parseInt(match[1], 10), week: parseInt(match[2], 10) };
}

/**
 * Computes the ISO 8601 week number and year for a given date.
 * The ISO week year may differ from the calendar year for dates near year boundaries.
 */
function getISOWeekNumber(date: Date): { year: number; week: number } {
  // Create a copy to avoid mutating the input
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());

  // Set to nearest Thursday: current date + 4 - current day number (Monday=1, Sunday=7)
  const dayOfWeek = d.getDay() || 7; // Convert Sunday (0) to 7
  d.setDate(d.getDate() + 4 - dayOfWeek);

  // The ISO year is the year of the Thursday
  const year = d.getFullYear();

  // January 1st of that year
  const jan1 = new Date(year, 0, 1);

  // Calculate the week number: how many weeks between Jan 1 and the Thursday
  const daysSinceJan1 = Math.round((d.getTime() - jan1.getTime()) / (24 * 60 * 60 * 1000));
  const week = Math.ceil((daysSinceJan1 + 1) / 7);

  return { year, week };
}

/**
 * Returns the Monday (start date) of a given ISO week.
 * Uses the algorithm: find January 4th of the year (always in week 1),
 * then calculate the Monday of that week, then offset by (week - 1) * 7 days.
 */
function getMonday(year: number, week: number): Date {
  // January 4th is always in ISO week 1
  const jan4 = new Date(year, 0, 4);

  // Find the Monday of week 1
  const dayOfWeek = jan4.getDay() || 7; // Convert Sunday (0) to 7
  const mondayOfWeek1 = new Date(jan4);
  mondayOfWeek1.setDate(jan4.getDate() - (dayOfWeek - 1));

  // Offset to the target week
  const targetMonday = new Date(mondayOfWeek1);
  targetMonday.setDate(mondayOfWeek1.getDate() + (week - 1) * 7);

  return targetMonday;
}
