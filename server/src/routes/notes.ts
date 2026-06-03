import { Router, Request, Response, NextFunction } from 'express';
import { db } from '../db/index.js';
import { weeks, notes } from '../db/schema.js';
import { eq, max } from 'drizzle-orm';

const router = Router();

/** Maximum allowed characters for note content */
const MAX_CONTENT_LENGTH = 5000;

/**
 * POST /api/notes
 * Create a new note (text or image type).
 * Body: { weekId: string, type: 'text' | 'image', content?: string }
 * Auto-creates week record if needed.
 * Sets sortOrder to max existing + 1.
 * Response: 201 { id, type, content, sortOrder, createdAt }
 * Requirements: 5.1, 5.4, 5.6
 */
router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { weekId, type, content } = req.body;

    // Validate required fields
    if (!weekId || typeof weekId !== 'string') {
      res.status(400).json({
        error: 'Bad Request',
        message: 'weekId is required',
        statusCode: 400,
      });
      return;
    }

    if (!type || (type !== 'text' && type !== 'image')) {
      res.status(400).json({
        error: 'Bad Request',
        message: 'type must be "text" or "image"',
        statusCode: 400,
      });
      return;
    }

    const noteContent = content ?? '';

    // Enforce 5000 character limit
    if (noteContent.length > MAX_CONTENT_LENGTH) {
      res.status(400).json({
        error: 'Bad Request',
        message: `内容不能超过 ${MAX_CONTENT_LENGTH} 个字符`,
        statusCode: 400,
      });
      return;
    }

    // Find or auto-create the week record
    let week = await db.query.weeks.findFirst({
      where: eq(weeks.weekId, weekId),
    });

    if (!week) {
      // Auto-create week record with computed start/end dates
      const { startDate, endDate } = computeWeekDates(weekId);
      const [newWeek] = await db
        .insert(weeks)
        .values({
          weekId,
          startDate,
          endDate,
        })
        .returning();
      week = newWeek;
    }

    // Determine next sortOrder (max existing + 1)
    const [maxResult] = await db
      .select({ maxOrder: max(notes.sortOrder) })
      .from(notes)
      .where(eq(notes.weekId, week.id));

    const nextSortOrder = (maxResult?.maxOrder ?? -1) + 1;

    // Insert the new note
    const [newNote] = await db
      .insert(notes)
      .values({
        weekId: week.id,
        type,
        content: noteContent,
        sortOrder: nextSortOrder,
      })
      .returning();

    res.status(201).json({
      id: newNote.id,
      type: newNote.type,
      content: newNote.content,
      sortOrder: newNote.sortOrder,
      createdAt: newNote.createdAt.toISOString(),
    });
  } catch (error) {
    next(error);
  }
});

/**
 * PUT /api/notes/:id
 * Update note content (for auto-save).
 * Body: { content: string }
 * Enforces 5000 character limit.
 * Response: 200 { id, content, updatedAt }
 * Requirements: 5.5, 5.6
 */
router.put('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { content } = req.body;

    // Validate content field
    if (content === undefined || content === null || typeof content !== 'string') {
      res.status(400).json({
        error: 'Bad Request',
        message: 'content is required and must be a string',
        statusCode: 400,
      });
      return;
    }

    // Enforce 5000 character limit
    if (content.length > MAX_CONTENT_LENGTH) {
      res.status(400).json({
        error: 'Bad Request',
        message: `内容不能超过 ${MAX_CONTENT_LENGTH} 个字符`,
        statusCode: 400,
      });
      return;
    }

    // Update the note
    const [updatedNote] = await db
      .update(notes)
      .set({
        content,
        updatedAt: new Date(),
      })
      .where(eq(notes.id, id))
      .returning();

    if (!updatedNote) {
      res.status(404).json({
        error: 'Not Found',
        message: '笔记不存在',
        statusCode: 404,
      });
      return;
    }

    res.json({
      id: updatedNote.id,
      content: updatedNote.content,
      updatedAt: updatedNote.updatedAt.toISOString(),
    });
  } catch (error) {
    next(error);
  }
});

/**
 * DELETE /api/notes/:id
 * Delete a note.
 * Response: 204
 * Requirements: 5.7
 */
router.delete('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    const [deletedNote] = await db
      .delete(notes)
      .where(eq(notes.id, id))
      .returning();

    if (!deletedNote) {
      res.status(404).json({
        error: 'Not Found',
        message: '笔记不存在',
        statusCode: 404,
      });
      return;
    }

    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

/**
 * Compute the start (Monday) and end (Sunday) dates for a given ISO week identifier.
 * Format: "YYYY-Www" (e.g., "2025-W03")
 */
function computeWeekDates(weekId: string): { startDate: string; endDate: string } {
  const match = weekId.match(/^(\d{4})-W(\d{2})$/);
  if (!match) {
    throw new Error(`Invalid weekId format: ${weekId}`);
  }

  const year = parseInt(match[1], 10);
  const week = parseInt(match[2], 10);

  // ISO 8601: Week 1 contains January 4th (or the first Thursday of the year)
  // Find January 4th of the given year
  const jan4 = new Date(year, 0, 4);
  // Find the Monday of the week containing January 4th
  const dayOfWeek = jan4.getDay() || 7; // Convert Sunday=0 to 7
  const mondayOfWeek1 = new Date(jan4);
  mondayOfWeek1.setDate(jan4.getDate() - (dayOfWeek - 1));

  // Calculate the Monday of the target week
  const targetMonday = new Date(mondayOfWeek1);
  targetMonday.setDate(mondayOfWeek1.getDate() + (week - 1) * 7);

  // Sunday is 6 days after Monday
  const targetSunday = new Date(targetMonday);
  targetSunday.setDate(targetMonday.getDate() + 6);

  const startDate = formatDate(targetMonday);
  const endDate = formatDate(targetSunday);

  return { startDate, endDate };
}

/**
 * Format a Date object as "YYYY-MM-DD".
 */
function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default router;
