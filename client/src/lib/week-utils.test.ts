import { describe, it, expect } from 'vitest';
import {
  getWeekId,
  getWeekDates,
  getNextWeek,
  getPreviousWeek,
  getCurrentWeekId,
} from './week-utils';

describe('week-utils', () => {
  describe('getWeekId', () => {
    it('returns correct week ID for a regular date', () => {
      // January 13, 2025 is a Monday in Week 3
      const date = new Date(2025, 0, 13);
      expect(getWeekId(date)).toBe('2025-W03');
    });

    it('returns correct week ID for a Sunday', () => {
      // January 19, 2025 is a Sunday in Week 3
      const date = new Date(2025, 0, 19);
      expect(getWeekId(date)).toBe('2025-W03');
    });

    it('handles year boundary: Dec 31 can be Week 1 of next year', () => {
      // December 31, 2020 (Thursday) is in ISO week 53 of 2020
      const dec31_2020 = new Date(2020, 11, 31);
      expect(getWeekId(dec31_2020)).toBe('2020-W53');

      // December 31, 2024 (Tuesday) is in ISO week 1 of 2025
      const dec31_2024 = new Date(2024, 11, 31);
      expect(getWeekId(dec31_2024)).toBe('2025-W01');
    });

    it('handles year boundary: Jan 1 can be in last week of previous year', () => {
      // January 1, 2021 (Friday) is in ISO week 53 of 2020
      const jan1_2021 = new Date(2021, 0, 1);
      expect(getWeekId(jan1_2021)).toBe('2020-W53');
    });

    it('returns W01 for first week of year', () => {
      // January 6, 2025 is a Monday in Week 2, but Jan 1 2025 is Wednesday in Week 1
      const jan1_2025 = new Date(2025, 0, 1);
      expect(getWeekId(jan1_2025)).toBe('2025-W01');
    });
  });

  describe('getWeekDates', () => {
    it('returns 7 consecutive days starting from Monday', () => {
      const result = getWeekDates('2025-W03');
      expect(result.days).toHaveLength(7);

      // First day should be Monday
      expect(result.start.getDay()).toBe(1); // Monday
      // Last day should be Sunday
      expect(result.end.getDay()).toBe(0); // Sunday

      // Check consecutive days
      for (let i = 1; i < 7; i++) {
        const diff = result.days[i].getTime() - result.days[i - 1].getTime();
        expect(diff).toBe(24 * 60 * 60 * 1000);
      }
    });

    it('returns correct dates for 2025-W03', () => {
      const result = getWeekDates('2025-W03');
      expect(result.start.getFullYear()).toBe(2025);
      expect(result.start.getMonth()).toBe(0); // January
      expect(result.start.getDate()).toBe(13); // Monday Jan 13

      expect(result.end.getFullYear()).toBe(2025);
      expect(result.end.getMonth()).toBe(0); // January
      expect(result.end.getDate()).toBe(19); // Sunday Jan 19
    });

    it('handles week spanning year boundary', () => {
      // 2025-W01 starts on Dec 30, 2024
      const result = getWeekDates('2025-W01');
      expect(result.start.getFullYear()).toBe(2024);
      expect(result.start.getMonth()).toBe(11); // December
      expect(result.start.getDate()).toBe(30); // Monday Dec 30
      expect(result.end.getFullYear()).toBe(2025);
      expect(result.end.getMonth()).toBe(0); // January
      expect(result.end.getDate()).toBe(5); // Sunday Jan 5
    });

    it('throws on invalid week ID format', () => {
      expect(() => getWeekDates('invalid')).toThrow();
      expect(() => getWeekDates('2025-03')).toThrow();
      expect(() => getWeekDates('2025-W3')).toThrow();
    });
  });

  describe('getNextWeek', () => {
    it('returns next week ID', () => {
      expect(getNextWeek('2025-W03')).toBe('2025-W04');
    });

    it('handles year boundary', () => {
      // 2024 has 52 weeks, so W52 → 2025-W01
      expect(getNextWeek('2024-W52')).toBe('2025-W01');
    });

    it('handles year with 53 weeks', () => {
      // 2020 has 53 weeks
      expect(getNextWeek('2020-W52')).toBe('2020-W53');
      expect(getNextWeek('2020-W53')).toBe('2021-W01');
    });
  });

  describe('getPreviousWeek', () => {
    it('returns previous week ID', () => {
      expect(getPreviousWeek('2025-W03')).toBe('2025-W02');
    });

    it('handles year boundary', () => {
      expect(getPreviousWeek('2025-W01')).toBe('2024-W52');
    });

    it('handles year with 53 weeks going back', () => {
      expect(getPreviousWeek('2021-W01')).toBe('2020-W53');
    });
  });

  describe('getCurrentWeekId', () => {
    it('returns a valid week ID format', () => {
      const weekId = getCurrentWeekId();
      expect(weekId).toMatch(/^\d{4}-W\d{2}$/);
    });

    it('matches getWeekId with current date', () => {
      const now = new Date();
      expect(getCurrentWeekId()).toBe(getWeekId(now));
    });
  });

  describe('round-trip consistency', () => {
    it('getNextWeek then getPreviousWeek returns original', () => {
      const original = '2025-W03';
      expect(getPreviousWeek(getNextWeek(original))).toBe(original);
    });

    it('getPreviousWeek then getNextWeek returns original', () => {
      const original = '2025-W03';
      expect(getNextWeek(getPreviousWeek(original))).toBe(original);
    });

    it('round-trip at year boundary', () => {
      const original = '2025-W01';
      expect(getPreviousWeek(getNextWeek(original))).toBe(original);
      expect(getNextWeek(getPreviousWeek(original))).toBe(original);
    });
  });
});
