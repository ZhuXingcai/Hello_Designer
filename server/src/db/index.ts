import * as schema from './schema.js';

const useMock = process.env.USE_MOCK === 'true';

let db: any;

if (useMock) {
  // Use in-memory mock database
  const { mockDb } = await import('./mock-db.js');
  db = mockDb;
  console.log('[DB] Using in-memory mock database (USE_MOCK=true)');
} else {
  // Use real PostgreSQL connection
  const { drizzle } = await import('drizzle-orm/postgres-js');
  const postgres = (await import('postgres')).default;

  const connectionString = process.env.DATABASE_URL
    || 'postgresql://postgres:postgres@localhost:5432/design_clipboard';

  const client = postgres(connectionString);
  db = drizzle(client, { schema });
  console.log('[DB] Connected to PostgreSQL');
}

export { db, schema };
