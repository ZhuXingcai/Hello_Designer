# Database Guidelines

> Database patterns and conventions for this project.

---

## Overview

<!--
Document your project's database conventions here.

Questions to answer:
- What ORM/query library do you use?
- How are migrations managed?
- What are the naming conventions for tables/columns?
- How do you handle transactions?
-->

(To be filled by the team)

---

## Query Patterns

<!-- How should queries be written? Batch operations? -->

### Convention: Type untyped query results at the boundary

**What**: When a route consumes a `db` query whose result is inferred as `any`, assign the awaited result to an explicitly typed variable before mapping or reading callback parameters.

**Why**: `server/src/db/index.ts` switches between the mock database and the real Drizzle client, so `db` is currently typed as `any`. Under `strict: true`, untyped callback parameters from query results can trigger TS7006 and break `npm run build:server`.

**Good**:

```typescript
type WeekNoteRecord = typeof schema.notes.$inferSelect;

const weekNotes: WeekNoteRecord[] = await db.query.notes.findMany({
  where: eq(schema.notes.weekId, weekRecord.id),
});

const notes = weekNotes.map((note) => ({
  id: note.id,
  type: note.type,
}));
```

**Bad**:

```typescript
const weekNotes = await db.query.notes.findMany({ where });

const notes = weekNotes.map((note) => ({
  id: note.id,
  type: note.type,
}));
```

**Verification**:

```bash
npm run build:server
```

---

## Migrations

<!-- How to create and run migrations -->

(To be filled by the team)

---

## Naming Conventions

<!-- Table names, column names, index names -->

(To be filled by the team)

---

## Common Mistakes

<!-- Database-related mistakes your team has made -->

(To be filled by the team)
