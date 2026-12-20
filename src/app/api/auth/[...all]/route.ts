import { toNextJsHandler } from 'better-auth/next-js';
import { NextResponse } from 'next/server';
import { getAllowedAdminEmail, getAuth } from '@/lib/auth';
import { dbQuery, ensureDatabaseSchema, isDatabaseConfigured } from '@/lib/db';

export async function GET(request: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: 'Database is not configured.' }, { status: 503 });
  }
  await ensureDatabaseSchema();
  const handler = toNextJsHandler(getAuth());
  return handler.GET(request);
}

export async function POST(request: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: 'Database is not configured.' }, { status: 503 });
  }
  await ensureDatabaseSchema();

  const url = new URL(request.url);
  if (url.pathname.endsWith('/sign-up/email')) {
    const cloned = request.clone();
    try {
      const body = (await cloned.json()) as { email?: string };
      const email = (body.email || '').trim().toLowerCase();
      const allowed = getAllowedAdminEmail();

      if (email !== allowed) {
        return NextResponse.json(
          { error: 'Registration is restricted to the portfolio administrator.' },
          { status: 403 }
        );
      }

      // Lock sign-up once the administrator account has already been created
      const { rows } = await dbQuery<{ id: string }>(
        'SELECT id FROM "user" WHERE lower(email) = $1 LIMIT 1',
        [allowed]
      );
      if (rows.length > 0) {
        return NextResponse.json(
          { error: 'Administrator account already exists. Please sign in.' },
          { status: 403 }
        );
      }
    } catch {
      return NextResponse.json({ error: 'Invalid sign-up request.' }, { status: 400 });
    }
  }

  const handler = toNextJsHandler(getAuth());
  return handler.POST(request);
}
