import { Router, Request, Response, NextFunction } from 'express';
import { db } from '../db/index.js';
import { weeks, images, keywords } from '../db/schema.js';
import { eq, sql, count } from 'drizzle-orm';
import type { WeekSummaryResponse } from '../../../shared/types.js';

const router = Router();

type TopKeywordRow = {
  keyword: string;
  count: number;
};

/**
 * GET /api/summary/:weekId
 * Returns week summary statistics: total images, total keywords, and top 5 terms.
 * Requirements: 8.2, 8.3, 8.4, 8.5, 8.8
 */
router.get('/:weekId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { weekId } = req.params;

    // 1. Find the week record by weekId
    const week = await db.query.weeks.findFirst({
      where: eq(weeks.weekId, weekId),
    });

    if (!week) {
      const response: WeekSummaryResponse = {
        totalItems: 0,
        termsFound: 0,
        topTerms: [],
      };
      res.json(response);
      return;
    }

    // 2. Count images for that week
    const [imageCountResult] = await db
      .select({ count: count() })
      .from(images)
      .where(eq(images.weekId, week.id));

    const totalItems = imageCountResult?.count ?? 0;

    // 3. Count total keywords for images in that week
    const [keywordCountResult] = await db
      .select({ count: count() })
      .from(keywords)
      .innerJoin(images, eq(keywords.imageId, images.id))
      .where(eq(images.weekId, week.id));

    const termsFound = keywordCountResult?.count ?? 0;

    // 4. Aggregate keywords by text, count occurrences, sort desc by count, then alphabetical, take top 5
    const topKeywords: TopKeywordRow[] = await db
      .select({
        keyword: keywords.text,
        count: count().as('keyword_count'),
      })
      .from(keywords)
      .innerJoin(images, eq(keywords.imageId, images.id))
      .where(eq(images.weekId, week.id))
      .groupBy(keywords.text)
      .orderBy(sql`count(*) DESC`, sql`${keywords.text} ASC`)
      .limit(5);

    // 5. Build response with rank numbers
    const topTerms = topKeywords.map((row, index) => ({
      rank: index + 1,
      keyword: row.keyword,
      count: row.count,
    }));

    const response: WeekSummaryResponse = {
      totalItems,
      termsFound,
      topTerms,
    };

    res.json(response);
  } catch (error) {
    next(error);
  }
});

export default router;
