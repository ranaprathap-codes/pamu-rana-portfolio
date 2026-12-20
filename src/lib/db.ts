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
  // Normalize sslmode=require to verify-full to silence pg-connection-string warning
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
  const check = await activePool.query<{ tbl: string | null }>(
    "SELECT to_regclass('public.profiles')::text AS tbl"
  );
  if (check.rows[0]?.tbl) {
    return;
  }

  const client = await activePool.connect();
  try {
    await client.query('SELECT pg_advisory_lock(739102)');
    const recheck = await client.query<{ tbl: string | null }>(
      "SELECT to_regclass('public.profiles')::text AS tbl"
    );
    if (!recheck.rows[0]?.tbl) {
      const migrationsDir = path.join(process.cwd(), 'db', 'migrations');
      if (fs.existsSync(migrationsDir)) {
        const files = fs
          .readdirSync(migrationsDir)
          .filter((f) => f.endsWith('.sql'))
          .sort();
        for (const file of files) {
          const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8');
          await client.query(sql);
        }
      }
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
