import { pgTable, uuid, varchar, text, integer, timestamp, pgEnum } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

export const decorationTypeEnum = pgEnum('decoration_type', [
  'tape', 'pushpin', 'paperclip', 'washi_tape'
]);

export const noteTypeEnum = pgEnum('note_type', ['text', 'image']);

export const imageStatusEnum = pgEnum('image_status', ['loading', 'ready', 'error']);

export const weeks = pgTable('weeks', {
  id: uuid('id').primaryKey().defaultRandom(),
  weekId: varchar('week_id', { length: 10 }).notNull().unique(), // "2025-W03"
  startDate: varchar('start_date', { length: 10 }).notNull(),    // "2025-01-13"
  endDate: varchar('end_date', { length: 10 }).notNull(),        // "2025-01-19"
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const images = pgTable('images', {
  id: uuid('id').primaryKey().defaultRandom(),
  weekId: uuid('week_id').references(() => weeks.id).notNull(),
  date: varchar('date', { length: 10 }).notNull(),               // "2025-01-13"
  filePath: varchar('file_path', { length: 500 }).notNull(),
  mimeType: varchar('mime_type', { length: 50 }).notNull(),
  fileSize: integer('file_size').notNull(),                       // bytes
  decoration: decorationTypeEnum('decoration').notNull(),
  status: imageStatusEnum('status').notNull().default('loading'),
  retryCount: integer('retry_count').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const keywords = pgTable('keywords', {
  id: uuid('id').primaryKey().defaultRandom(),
  imageId: uuid('image_id').references(() => images.id, { onDelete: 'cascade' }).notNull(),
  text: varchar('text', { length: 50 }).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const notes = pgTable('notes', {
  id: uuid('id').primaryKey().defaultRandom(),
  weekId: uuid('week_id').references(() => weeks.id).notNull(),
  type: noteTypeEnum('type').notNull().default('text'),
  content: text('content').notNull().default(''),
  imagePath: varchar('image_path', { length: 500 }),             // for image notes
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// --- Relations ---

export const weeksRelations = relations(weeks, ({ many }) => ({
  images: many(images),
  notes: many(notes),
}));

export const imagesRelations = relations(images, ({ one, many }) => ({
  week: one(weeks, {
    fields: [images.weekId],
    references: [weeks.id],
  }),
  keywords: many(keywords),
}));

export const keywordsRelations = relations(keywords, ({ one }) => ({
  image: one(images, {
    fields: [keywords.imageId],
    references: [images.id],
  }),
}));

export const notesRelations = relations(notes, ({ one }) => ({
  week: one(weeks, {
    fields: [notes.weekId],
    references: [weeks.id],
  }),
}));
