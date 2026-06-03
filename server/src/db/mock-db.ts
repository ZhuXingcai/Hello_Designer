/**
 * In-memory mock database for development without PostgreSQL.
 * Implements the same query patterns used by the routes via a Drizzle-like API.
 * Activated when USE_MOCK=true environment variable is set.
 */

import { randomUUID } from 'crypto';
import { getCurrentWeekId, getWeekDates } from '../utils/week.js';

// --- Types matching the schema ---

interface WeekRecord {
  id: string;
  weekId: string;
  startDate: string;
  endDate: string;
  createdAt: Date;
  updatedAt: Date;
}

interface ImageRecord {
  id: string;
  weekId: string;
  date: string;
  filePath: string;
  mimeType: string;
  fileSize: number;
  decoration: 'tape' | 'pushpin' | 'paperclip' | 'washi_tape';
  status: 'loading' | 'ready' | 'error';
  retryCount: number;
  createdAt: Date;
}

interface KeywordRecord {
  id: string;
  imageId: string;
  text: string;
  createdAt: Date;
}

interface NoteRecord {
  id: string;
  weekId: string;
  type: 'text' | 'image';
  content: string;
  imagePath: string | null;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

// --- In-memory storage ---

const store = {
  weeks: [] as WeekRecord[],
  images: [] as ImageRecord[],
  keywords: [] as KeywordRecord[],
  notes: [] as NoteRecord[],
};

// --- Seed data for current week ---

function seedData() {
  const weekId = getCurrentWeekId();
  const weekDates = getWeekDates(weekId);

  const week: WeekRecord = {
    id: randomUUID(),
    weekId,
    startDate: weekDates.start,
    endDate: weekDates.end,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  store.weeks.push(week);

  // Create sample images for the first 3 days
  const sampleKeywords = [
    ['Glassmorphism', 'Frosted Glass', 'Card UI', 'Soft Blur Effects', 'Cool Palette'],
    ['Brutalism', 'Geometric', 'Contrast', 'Sans Serif', 'Visual Hierarchy'],
    ['Minimalism', 'Negative Space', 'Whitespace', 'Typography', 'Balance'],
  ];

  const decorations: Array<'tape' | 'pushpin' | 'paperclip' | 'washi_tape'> = [
    'tape', 'pushpin', 'paperclip',
  ];

  for (let i = 0; i < 3 && i < weekDates.days.length; i++) {
    const day = weekDates.days[i];
    const image: ImageRecord = {
      id: randomUUID(),
      weekId: week.id,
      date: day.date,
      filePath: `${weekId}/${day.date}/sample-${i + 1}.png`,
      mimeType: 'image/png',
      fileSize: 150000 + i * 50000,
      decoration: decorations[i],
      status: 'ready',
      retryCount: 0,
      createdAt: new Date(),
    };
    store.images.push(image);

    // Add keywords for this image
    for (const kwText of sampleKeywords[i]) {
      store.keywords.push({
        id: randomUUID(),
        imageId: image.id,
        text: kwText,
        createdAt: new Date(),
      });
    }
  }

  // Add a sample note
  store.notes.push({
    id: randomUUID(),
    weekId: week.id,
    type: 'text',
    content: 'This is a sample note in mock mode. Edit or delete it freely!',
    imagePath: null,
    sortOrder: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  console.log(`[MockDB] Seeded with week ${weekId}, 3 images, and 1 note`);
}

// --- Mock query builder that mimics Drizzle ORM patterns ---

type WhereCondition = { field: string; table: string; value: any };

/**
 * Parses a drizzle `eq()` condition object.
 * The real drizzle eq() returns a SQL chunk, but our mock intercepts at a higher level.
 */

// Helper: match a record against a where clause
function matchWhere(record: any, where: any): boolean {
  if (!where) return true;
  // Our mock where is a simple { field, value } or compound
  if (where._type === 'eq') {
    return record[where.field] === where.value;
  }
  if (where._type === 'and') {
    return where.conditions.every((c: any) => matchWhere(record, c));
  }
  return true;
}

// Create a mock eq function
export function mockEq(column: any, value: any) {
  // Extract field name from drizzle column reference
  const field = column?.name || column;
  return { _type: 'eq', field, value };
}

// Create a mock and function
export function mockAnd(...conditions: any[]) {
  return { _type: 'and', conditions: conditions.filter(Boolean) };
}

// --- Mock DB interface matching how routes use `db` ---

export const mockDb = {
  query: {
    weeks: {
      findFirst(opts: { where: any }) {
        const record = store.weeks.find((w) => matchWhere(w, opts.where));
        return Promise.resolve(record || null);
      },
      findMany(opts?: { where?: any; orderBy?: any }) {
        let results = opts?.where
          ? store.weeks.filter((w) => matchWhere(w, opts.where))
          : [...store.weeks];
        return Promise.resolve(results);
      },
    },
    images: {
      findFirst(opts: { where: any; with?: any }) {
        const record = store.images.find((img) => matchWhere(img, opts.where));
        if (!record) return Promise.resolve(null);
        if (opts.with?.keywords) {
          return Promise.resolve({
            ...record,
            keywords: store.keywords.filter((kw) => kw.imageId === record.id),
          });
        }
        return Promise.resolve(record);
      },
      findMany(opts?: { where?: any; with?: any }) {
        let results = opts?.where
          ? store.images.filter((img) => matchWhere(img, opts.where))
          : [...store.images];
        if (opts?.with?.keywords) {
          return Promise.resolve(
            results.map((img) => ({
              ...img,
              keywords: store.keywords.filter((kw) => kw.imageId === img.id),
            }))
          );
        }
        return Promise.resolve(results);
      },
    },
    keywords: {
      findFirst(opts: { where: any }) {
        const record = store.keywords.find((kw) => matchWhere(kw, opts.where));
        return Promise.resolve(record || null);
      },
      findMany(opts?: { where?: any }) {
        let results = opts?.where
          ? store.keywords.filter((kw) => matchWhere(kw, opts.where))
          : [...store.keywords];
        return Promise.resolve(results);
      },
    },
    notes: {
      findFirst(opts: { where: any }) {
        const record = store.notes.find((n) => matchWhere(n, opts.where));
        return Promise.resolve(record || null);
      },
      findMany(opts?: { where?: any; orderBy?: any }) {
        let results = opts?.where
          ? store.notes.filter((n) => matchWhere(n, opts.where))
          : [...store.notes];
        // Sort by sortOrder ascending
        results.sort((a, b) => a.sortOrder - b.sortOrder);
        return Promise.resolve(results);
      },
    },
  },

  insert(table: any) {
    const tableName = resolveTableName(table);
    return {
      values(data: any) {
        return {
          returning() {
            const records = Array.isArray(data) ? data : [data];
            const inserted = records.map((item: any) => {
              const record = {
                id: randomUUID(),
                createdAt: new Date(),
                updatedAt: new Date(),
                ...item,
              };

              if (tableName === 'weeks') {
                store.weeks.push(record as WeekRecord);
              } else if (tableName === 'images') {
                record.status = record.status || 'loading';
                record.retryCount = record.retryCount || 0;
                store.images.push(record as ImageRecord);
              } else if (tableName === 'keywords') {
                store.keywords.push(record as KeywordRecord);
              } else if (tableName === 'notes') {
                record.type = record.type || 'text';
                record.content = record.content ?? '';
                record.imagePath = record.imagePath || null;
                record.sortOrder = record.sortOrder || 0;
                store.notes.push(record as NoteRecord);
              }

              return record;
            });
            return Promise.resolve(inserted);
          },
        };
      },
    };
  },

  update(table: any) {
    const tableName = resolveTableName(table);
    return {
      set(data: any) {
        return {
          where(condition: any) {
            return {
              returning() {
                const arr = getStoreArray(tableName);
                const updated: any[] = [];
                for (let i = 0; i < arr.length; i++) {
                  if (matchWhere(arr[i], condition)) {
                    Object.assign(arr[i], data);
                    updated.push(arr[i]);
                  }
                }
                return Promise.resolve(updated);
              },
            };
          },
        };
      },
    };
  },

  delete(table: any) {
    const tableName = resolveTableName(table);
    return {
      where(condition: any) {
        return {
          returning() {
            const arr = getStoreArray(tableName);
            const deleted: any[] = [];
            for (let i = arr.length - 1; i >= 0; i--) {
              if (matchWhere(arr[i], condition)) {
                deleted.push(arr[i]);
                arr.splice(i, 1);
              }
            }
            return Promise.resolve(deleted);
          },
        };
      },
    };
  },

  select(selectObj?: any) {
    return {
      from(table: any) {
        const tableName = resolveTableName(table);
        return {
          where(condition?: any) {
            const arr = getStoreArray(tableName);
            const filtered = condition
              ? arr.filter((r: any) => matchWhere(r, condition))
              : [...arr];

            // Handle count queries
            if (selectObj && Object.keys(selectObj).some((k) => k === 'count')) {
              return Promise.resolve([{ count: filtered.length }]);
            }
            // Handle max queries
            if (selectObj && Object.keys(selectObj).some((k) => k === 'maxOrder')) {
              const maxVal = filtered.reduce(
                (max: number | null, r: any) =>
                  r.sortOrder !== undefined
                    ? max === null
                      ? r.sortOrder
                      : Math.max(max, r.sortOrder)
                    : max,
                null
              );
              return Promise.resolve([{ maxOrder: maxVal }]);
            }
            return Promise.resolve(filtered);
          },
          innerJoin(_joinTable: any, _condition: any) {
            // For summary queries that join keywords with images
            return {
              where(condition?: any) {
                // Join keywords with images
                if (tableName === 'keywords') {
                  const matchingImages = condition
                    ? store.images.filter((img: any) => matchWhere(img, condition))
                    : store.images;
                  const imageIds = new Set(matchingImages.map((img) => img.id));
                  const joined = store.keywords.filter((kw) => imageIds.has(kw.imageId));

                  if (selectObj && Object.keys(selectObj).some((k) => k === 'count')) {
                    return Promise.resolve([{ count: joined.length }]);
                  }

                  return {
                    groupBy(_col: any) {
                      return {
                        orderBy(..._args: any[]) {
                          return {
                            limit(n: number) {
                              // Aggregate by keyword text
                              const counts = new Map<string, number>();
                              for (const kw of joined) {
                                counts.set(kw.text, (counts.get(kw.text) || 0) + 1);
                              }
                              const sorted = [...counts.entries()]
                                .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
                                .slice(0, n);
                              return Promise.resolve(
                                sorted.map(([keyword, count]) => ({ keyword, count }))
                              );
                            },
                          };
                        },
                      };
                    },
                  };
                }
                return Promise.resolve([]);
              },
            };
          },
        };
      },
    };
  },
};

// --- Helpers ---

function resolveTableName(table: any): string {
  // Handle drizzle table objects that have a Symbol or name property
  if (table && typeof table === 'object') {
    // Drizzle tables have a Symbol-keyed property with the table name
    const symbols = Object.getOwnPropertySymbols(table);
    for (const sym of symbols) {
      const val = (table as any)[sym];
      if (typeof val === 'string') return val;
    }
    // Fallback: check common drizzle internal properties
    if (table._.name) return table._.name;
  }
  if (typeof table === 'string') return table;
  return 'unknown';
}

function getStoreArray(tableName: string): any[] {
  switch (tableName) {
    case 'weeks': return store.weeks;
    case 'images': return store.images;
    case 'keywords': return store.keywords;
    case 'notes': return store.notes;
    default: return [];
  }
}

// --- Initialize seed data ---
seedData();

export { store };
