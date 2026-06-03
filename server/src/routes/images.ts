import { Router } from 'express';
import { eq, and, sql } from 'drizzle-orm';
import { db, schema } from '../db/index.js';
import { uploadSingle } from '../middleware/upload.js';
import { saveImage, getImageUrl, deleteImage } from '../services/storage.js';
import { analyzeImage } from '../services/ai-provider.js';
import { selectDecoration } from '../utils/decoration.js';
import { validateImageUpload } from '../utils/validation.js';
import { isValidWeekId, getWeekDates } from '../utils/week.js';
import type { ImageData } from '../../../shared/types.js';

const router = Router();

/** Maximum images allowed per day */
const DAILY_IMAGE_LIMIT = 20;

/** Maximum retry count for Gemini analysis */
const MAX_RETRY_COUNT = 3;

/** Delay for DB write retry in milliseconds */
const DB_RETRY_DELAY_MS = 3000;

/**
 * Wraps a DB write operation with a single retry after a delay.
 * If the first attempt fails, waits 3 seconds and retries once.
 */
async function withDbRetry<T>(operation: () => Promise<T>): Promise<T> {
  try {
    return await operation();
  } catch (error) {
    // Wait and retry once
    await new Promise((resolve) => setTimeout(resolve, DB_RETRY_DELAY_MS));
    return await operation();
  }
}

/**
 * Triggers async Gemini analysis for an image.
 * On success: inserts keywords and updates status to 'ready'.
 * On failure: updates status to 'error' and increments retryCount.
 */
function triggerGeminiAnalysis(imageId: string, fileBuffer: Buffer, mimeType: string): void {
  // Fire and forget — don't await
  (async () => {
    try {
      const keywords = await analyzeImage(fileBuffer, mimeType);

      // Insert keywords
      if (keywords.length > 0) {
        await withDbRetry(() =>
          db.insert(schema.keywords).values(
            keywords.map((text) => ({
              imageId,
              text,
            }))
          )
        );
      }

      // Update status to ready
      await withDbRetry(() =>
        db
          .update(schema.images)
          .set({ status: 'ready' })
          .where(eq(schema.images.id, imageId))
      );
    } catch (error) {
      console.error(`[Gemini] Analysis failed for image ${imageId}:`, error);
      // Update status to error and increment retryCount
      await db
        .update(schema.images)
        .set({
          status: 'error',
          retryCount: sql`${schema.images.retryCount} + 1`,
        })
        .where(eq(schema.images.id, imageId));
    }
  })();
}

/**
 * POST /api/images
 *
 * Upload an image (multipart/form-data).
 * Fields: file (image), date (ISO date string), weekId (ISO week string)
 */
router.post('/', uploadSingle, async (req, res, next) => {
  try {
    const file = req.file;
    if (!file) {
      res.status(400).json({
        error: 'Bad Request',
        message: '请上传图片文件',
        statusCode: 400,
      });
      return;
    }

    const { date, weekId } = req.body;

    // Validate required fields
    if (!date || !weekId) {
      res.status(400).json({
        error: 'Bad Request',
        message: '缺少必填字段: date, weekId',
        statusCode: 400,
      });
      return;
    }

    // Validate weekId format
    if (!isValidWeekId(weekId)) {
      res.status(400).json({
        error: 'Bad Request',
        message: `无效的周标识格式: "${weekId}"`,
        statusCode: 400,
      });
      return;
    }

    // Validate date format
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      res.status(400).json({
        error: 'Bad Request',
        message: `无效的日期格式: "${date}"`,
        statusCode: 400,
      });
      return;
    }

    // Server-side file validation
    const validation = validateImageUpload(file.mimetype, file.size);
    if (!validation.valid) {
      res.status(400).json({
        error: 'Bad Request',
        message: validation.error,
        statusCode: 400,
      });
      return;
    }

    // Find or create week record
    let weekRecord = await db.query.weeks.findFirst({
      where: eq(schema.weeks.weekId, weekId),
    });

    if (!weekRecord) {
      const weekDates = getWeekDates(weekId);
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

    // Count existing images for that date — enforce daily limit
    const [countResult] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(schema.images)
      .where(
        and(
          eq(schema.images.weekId, weekRecord.id),
          eq(schema.images.date, date)
        )
      );

    if (countResult.count >= DAILY_IMAGE_LIMIT) {
      res.status(429).json({
        error: 'Too Many Requests',
        message: `每天最多上传 ${DAILY_IMAGE_LIMIT} 张图片`,
        statusCode: 429,
      });
      return;
    }

    // Save file to disk
    const filePath = await saveImage(file.buffer, weekId, date, file.originalname);

    // Select random decoration
    const decoration = selectDecoration();

    // Insert image record with retry
    const result = await withDbRetry(() =>
      db
        .insert(schema.images)
        .values({
          weekId: weekRecord!.id,
          date,
          filePath,
          mimeType: file!.mimetype,
          fileSize: file!.size,
          decoration,
          status: 'loading',
        })
        .returning()
    ) as any[];
    const imageRecord = result[0];

    // Trigger async Gemini analysis (don't await)
    triggerGeminiAnalysis(imageRecord.id, file.buffer, file.mimetype);

    // Return 201 immediately
    const responseData: ImageData = {
      id: imageRecord.id,
      url: getImageUrl(filePath),
      date: imageRecord.date,
      decoration: imageRecord.decoration,
      keywords: [],
      status: 'loading',
      retryCount: 0,
    };

    res.status(201).json(responseData);
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/images/:id
 *
 * Get a single image with its keywords and status.
 */
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;

    const image = await db.query.images.findFirst({
      where: eq(schema.images.id, id),
      with: {
        keywords: true,
      },
    });

    if (!image) {
      res.status(404).json({
        error: 'Not Found',
        message: '图片不存在',
        statusCode: 404,
      });
      return;
    }

    const responseData: ImageData = {
      id: image.id,
      url: getImageUrl(image.filePath),
      date: image.date,
      decoration: image.decoration,
      keywords: (image.keywords || []).map((kw: any) => ({
        id: kw.id,
        text: kw.text,
        createdAt: kw.createdAt.toISOString(),
      })),
      status: image.status,
      retryCount: image.retryCount,
    };

    res.json(responseData);
  } catch (error) {
    next(error);
  }
});

/**
 * DELETE /api/images/:id
 *
 * Delete an image, its keywords (cascade), and the file from disk.
 */
router.delete('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;

    const image = await db.query.images.findFirst({
      where: eq(schema.images.id, id),
    });

    if (!image) {
      res.status(404).json({
        error: 'Not Found',
        message: '图片不存在',
        statusCode: 404,
      });
      return;
    }

    // Delete keywords first (cascade should handle this, but be explicit)
    await db.delete(schema.keywords).where(eq(schema.keywords.imageId, id));

    // Delete image record
    await db.delete(schema.images).where(eq(schema.images.id, id));

    // Delete file from disk
    try {
      await deleteImage(image.filePath);
    } catch (err) {
      // File might already be deleted — log but don't fail
      console.warn(`[Storage] Failed to delete file: ${image.filePath}`, err);
    }

    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/images/:id/keywords/regenerate
 *
 * Re-trigger Gemini analysis for an image.
 * Resets keywords, sets status to 'loading', and triggers analysis again.
 */
router.post('/:id/keywords/regenerate', async (req, res, next) => {
  try {
    const { id } = req.params;

    const image = await db.query.images.findFirst({
      where: eq(schema.images.id, id),
    });

    if (!image) {
      res.status(404).json({
        error: 'Not Found',
        message: '图片不存在',
        statusCode: 404,
      });
      return;
    }

    // Check retry count limit
    if (image.retryCount >= MAX_RETRY_COUNT) {
      res.status(429).json({
        error: 'Too Many Requests',
        message: '已达到最大重试次数',
        statusCode: 429,
      });
      return;
    }

    // Delete existing keywords
    await db.delete(schema.keywords).where(eq(schema.keywords.imageId, id));

    // Reset status to loading
    await db
      .update(schema.images)
      .set({ status: 'loading' })
      .where(eq(schema.images.id, id));

    // We need the file buffer to re-analyze — read from disk
    const fs = await import('fs/promises');
    const path = await import('path');
    const { fileURLToPath } = await import('url');
    const __filename = fileURLToPath(import.meta.url);
    const __dirname = path.dirname(__filename);
    const uploadsDir = path.join(__dirname, '..', '..', 'uploads');
    const absolutePath = path.join(uploadsDir, image.filePath);
    const fileBuffer = await fs.readFile(absolutePath);

    // Trigger async Gemini analysis
    triggerGeminiAnalysis(id, fileBuffer, image.mimeType);

    // Return updated image data
    const responseData: ImageData = {
      id: image.id,
      url: getImageUrl(image.filePath),
      date: image.date,
      decoration: image.decoration,
      keywords: [],
      status: 'loading',
      retryCount: image.retryCount,
    };

    res.json(responseData);
  } catch (error) {
    next(error);
  }
});

/**
 * DELETE /api/images/:imageId/keywords/:keywordId
 *
 * Delete a single keyword from an image.
 */
router.delete('/:imageId/keywords/:keywordId', async (req, res, next) => {
  try {
    const { imageId, keywordId } = req.params;

    // Verify the keyword belongs to the specified image
    const keyword = await db.query.keywords.findFirst({
      where: and(
        eq(schema.keywords.id, keywordId),
        eq(schema.keywords.imageId, imageId)
      ),
    });

    if (!keyword) {
      res.status(404).json({
        error: 'Not Found',
        message: '关键词不存在',
        statusCode: 404,
      });
      return;
    }

    await db.delete(schema.keywords).where(eq(schema.keywords.id, keywordId));

    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

export default router;
