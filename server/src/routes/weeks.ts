import { Router } from 'express';
import { eq } from 'drizzle-orm';
import { db, schema } from '../db/index.js';
import { getImageUrl } from '../services/storage.js';
import { isValidWeekId, getWeekDates } from '../utils/week.js';
import type { WeekDataResponse, NoteData } from '../../../shared/types.js';

const router = Router();

type WeekNoteRecord = typeof schema.notes.$inferSelect;

/**
 * GET /api/weeks/:weekId
 *
 * Returns full week data including images (with keywords), notes, and day structure.
 * Auto-creates the week record if it doesn't exist.
 */
router.get('/:weekId', async (req, res, next) => {
  try {
    const { weekId } = req.params;

    // Validate weekId format
    if (!isValidWeekId(weekId)) {
      res.status(400).json({
        error: 'Bad Request',
        message: `Invalid week ID format: "${weekId}". Expected format: "YYYY-Www"`,
        statusCode: 400,
      });
      return;
    }

    // Compute week dates
    const weekDates = getWeekDates(weekId);

    // Look up or create the week record
    let weekRecord = await db.query.weeks.findFirst({
      where: eq(schema.weeks.weekId, weekId),
    });

    if (!weekRecord) {
      const [created] = await db
        .insert(schema.weeks)
        .values({
          weekId,
          startDate: weekDates.start,
          endDate: weekDates.end,
        })
        .returning();
      weekRecord = created;
    }

    // Query all images for this week (with their keywords)
    const weekImages = await db.query.images.findMany({
      where: eq(schema.images.weekId, weekRecord.id),
      with: {
        keywords: true,
      },
    });

    // Query all notes for this week
    const weekNotes: WeekNoteRecord[] = await db.query.notes.findMany({
      where: eq(schema.notes.weekId, weekRecord.id),
      orderBy: (notes: any, { asc }: any) => [asc(notes.sortOrder)],
    });

    // Build the response with 7 days (Mon-Sun), each with their images
    const days = weekDates.days.map((day) => {
      const dayImages = weekImages
        .filter((img: any) => img.date === day.date)
        .map((img: any) => ({
          id: img.id,
          url: getImageUrl(img.filePath),
          date: img.date,
          decoration: img.decoration,
          keywords: (img.keywords || []).map((kw: any) => ({
            id: kw.id,
            text: kw.text,
            createdAt: kw.createdAt.toISOString(),
          })),
          status: img.status,
          retryCount: img.retryCount,
        }));

      return {
        date: day.date,
        dayNumber: day.dayNumber,
        weekday: day.weekday,
        images: dayImages,
      };
    });

    // Map notes to response format
    const notes: NoteData[] = weekNotes.map((note) => ({
      id: note.id,
      type: note.type,
      content: note.content,
      imagePath: note.imagePath ?? undefined,
      sortOrder: note.sortOrder,
      updatedAt: note.updatedAt.toISOString(),
    }));

    const response: WeekDataResponse = {
      weekId,
      dateRange: { start: weekDates.start, end: weekDates.end },
      days,
      notes,
    };

    res.json(response);
  } catch (error) {
    next(error);
  }
});

export default router;
