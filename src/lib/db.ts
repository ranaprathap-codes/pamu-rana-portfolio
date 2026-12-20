import 'server-only';
import fs from 'node:fs';
import path from 'node:path';
import { Pool, type QueryResult, type QueryResultRow } from 'pg';
import { attachDatabasePool } from '@vercel/functions';

let pool: Pool | null = null;
let schemaReadyPromise: Promise<void> | null = null;

export function getDatabaseUrl(): string | null {
  const url =
    process.env.DATABASE_URL_POOLED ||
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL;
  if (!url || url.trim().length === 0) return null;
  return url.trim().replace(/sslmode=require\b/i, 'sslmode=verify-full');
}

export function isDatabaseConfigured(): boolean {
  return Boolean(getDatabaseUrl());
}

export function getPool(): Pool {
  if (!pool) {
    const connectionString = getDatabaseUrl();
    if (!connectionString) {
      throw new Error('DATABASE_URL is not configured.');
    }
    pool = new Pool({
      connectionString,
      max: 10,
      idleTimeoutMillis: 30000,
    });
    attachDatabasePool(pool);
  }
  return pool;
}

async function initializeSchemaIfNeeded(activePool: Pool): Promise<void> {
  const migrationsDir = path.join(process.cwd(), 'db', 'migrations');
  if (!fs.existsSync(migrationsDir)) return;

  const files = fs
    .readdirSync(migrationsDir)
    .filter((f) => f.endsWith('.sql'))
    .sort();

  const client = await activePool.connect();
  try {
    await client.query('SELECT pg_advisory_lock(739102)');

    await client.query(`
      CREATE TABLE IF NOT EXISTS public.schema_migrations (
        filename text primary key,
        applied_at timestamptz not null default now()
      )
    `);

    const profilesCheck = await client.query<{ tbl: string | null }>(
      "SELECT to_regclass('public.profiles')::text AS tbl"
    );
    const alreadyInitialized = Boolean(profilesCheck.rows[0]?.tbl);

    const appliedRes = await client.query<{ filename: string }>(
      'SELECT filename FROM public.schema_migrations'
    );
    const applied = new Set(appliedRes.rows.map((r) => r.filename));

    // Backfill migration ledger for databases initialized before schema_migrations existed
    if (alreadyInitialized && applied.size === 0) {
      for (const legacyFile of ['0001_initial_schema.sql', '0002_seed_data.sql']) {
        if (files.includes(legacyFile)) {
          await client.query(
            'INSERT INTO public.schema_migrations (filename) VALUES ($1) ON CONFLICT DO NOTHING',
            [legacyFile]
          );
          applied.add(legacyFile);
        }
      }
    }

    for (const file of files) {
      if (applied.has(file)) continue;
      const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8');
      await client.query(sql);
      await client.query(
        'INSERT INTO public.schema_migrations (filename) VALUES ($1) ON CONFLICT DO NOTHING',
        [file]
      );
    }
  } finally {
    await client.query('SELECT pg_advisory_unlock(739102)').catch(() => {});
    client.release();
  }
}

export async function ensureDatabaseSchema(): Promise<void> {
  if (!isDatabaseConfigured()) return;
  if (!schemaReadyPromise) {
    schemaReadyPromise = initializeSchemaIfNeeded(getPool()).catch((err) => {
      schemaReadyPromise = null;
      throw err;
    });
  }
  await schemaReadyPromise;
}

export async function dbQuery<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params?: unknown[]
): Promise<QueryResult<T>> {
  await ensureDatabaseSchema();
  return getPool().query<T>(text, params);
}
