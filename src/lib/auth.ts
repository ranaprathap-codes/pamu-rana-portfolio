import { betterAuth } from 'better-auth';
import { nextCookies } from 'better-auth/next-js';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { getPool, isDatabaseConfigured, dbQuery } from '@/lib/db';

const FALLBACK_ADMIN_EMAIL = 'ranaprathap401@gmail.com';

export function getAllowedAdminEmail(): string {
  return (process.env.ADMIN_EMAIL || FALLBACK_ADMIN_EMAIL).trim().toLowerCase();
}

function createAuthInstance() {
  if (!isDatabaseConfigured()) {
    throw new Error('DATABASE_URL is not configured.');
  }

  return betterAuth({
    database: getPool(),
    secret: process.env.BETTER_AUTH_SECRET || process.env.AUTH_SECRET || 'dev-fallback-secret-change-in-production',
    baseURL: process.env.BETTER_AUTH_URL || process.env.NEXT_PUBLIC_SITE_URL || undefined,
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 8,
    },
    session: {
      cookieCache: {
        enabled: true,
        maxAge: 5 * 60,
      },
    },
    plugins: [nextCookies()],
  });
}

let _auth: ReturnType<typeof createAuthInstance> | null = null;

export function getAuth() {
  if (!_auth) {
    _auth = createAuthInstance();
  }
  return _auth;
}

export interface VerifiedAdmin {
  userId: string;
  email: string;
  name: string;
}

/**
 * Verifies the current request has a valid Better Auth session AND matches
 * ADMIN_EMAIL / admin_users in Postgres. Never trusts client-only checks.
 */
export async function getVerifiedAdmin(): Promise<VerifiedAdmin | null> {
  if (!isDatabaseConfigured()) return null;

  try {
    const auth = getAuth();
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user?.email) {
      return null;
    }

    const email = session.user.email.trim().toLowerCase();
    const allowedEmail = getAllowedAdminEmail();

    if (email !== allowedEmail) {
      const { rows } = await dbQuery<{ id: string }>(
        'SELECT id FROM admin_users WHERE lower(email) = $1 LIMIT 1',
        [email]
      );
      if (rows.length === 0) return null;
    } else {
      await dbQuery(
        `INSERT INTO admin_users (user_id, email, role)
         VALUES ($1, $2, 'admin')
         ON CONFLICT (email) DO UPDATE SET user_id = EXCLUDED.user_id`,
        [session.user.id, email]
      );
    }

    return {
      userId: session.user.id,
      email,
      name: session.user.name || 'Pamu Rana Prathap',
    };
  } catch {
    return null;
  }
}

export async function requireAdmin(): Promise<VerifiedAdmin> {
  const admin = await getVerifiedAdmin();
  if (!admin) {
    redirect('/admin/login');
  }
  return admin;
}
