import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { getAllowedAdminEmail, getAuth } from '@/lib/auth';
import { dbQuery, ensureDatabaseSchema, isDatabaseConfigured } from '@/lib/db';

function safeCompare(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export async function POST(request: Request) {
  const expectedSecret = process.env.ADMIN_RESET_SECRET?.trim();
  if (!expectedSecret) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  const authHeader = request.headers.get('authorization') || '';
  const provided = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!provided || !safeCompare(provided, expectedSecret)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: 'Database not configured' }, { status: 503 });
  }

  try {
    const body = (await request.json()) as { password?: string };
    const newPassword = (body.password || '').trim();
    if (newPassword.length < 8) {
      return NextResponse.json(
        { error: 'Password must be at least 8 characters.' },
        { status: 400 }
      );
    }

    await ensureDatabaseSchema();
    const adminEmail = getAllowedAdminEmail();
    const auth = getAuth();
    const ctx = await auth.$context;
    const hashed = await ctx.password.hash(newPassword);

    const { rows } = await dbQuery<{ id: string }>(
      'SELECT id FROM "user" WHERE lower(email) = $1 LIMIT 1',
      [adminEmail]
    );

    if (rows.length === 0) {
      return NextResponse.json({ error: 'Admin user not found' }, { status: 404 });
    }

    const userId = rows[0].id;

    const updated = await dbQuery(
      `UPDATE "account"
       SET password = $1, "updatedAt" = now()
       WHERE "userId" = $2 AND "providerId" = 'credential'`,
      [hashed, userId]
    );

    if ((updated.rowCount ?? 0) === 0) {
      await dbQuery(
        `INSERT INTO "account" (id, "accountId", "providerId", "userId", password)
         VALUES ($1, $2, 'credential', $3, $4)`,
        [crypto.randomUUID(), userId, userId, hashed]
      );
    }

    await dbQuery('DELETE FROM "session" WHERE "userId" = $1', [userId]);

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to update password' },
      { status: 500 }
    );
  }
}
