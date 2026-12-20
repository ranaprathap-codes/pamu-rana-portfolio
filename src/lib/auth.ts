import 'server-only';
import { redirect } from 'next/navigation';
import { createServerSupabaseClient, isSupabaseConfigured } from '@/lib/supabase/server';
import { createAdminClient, isAdminClientConfigured } from '@/lib/supabase/admin';

const FALLBACK_ADMIN_EMAIL = 'ranaprathap401@gmail.com';

export function getAllowedAdminEmail(): string {
  return (process.env.ADMIN_EMAIL || FALLBACK_ADMIN_EMAIL).trim().toLowerCase();
}

export interface VerifiedAdmin {
  userId: string;
  email: string;
}

/**
 * Verifies the current request has an authenticated Supabase user AND is authorized
 * in admin_users (or matches ADMIN_EMAIL with verified email). Never trusts client state.
 */
export async function getVerifiedAdmin(): Promise<VerifiedAdmin | null> {
  if (!isSupabaseConfigured()) return null;

  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user || !user.email) {
      return null;
    }

    const userEmail = user.email.trim().toLowerCase();
    const allowedEmail = getAllowedAdminEmail();

    if (userEmail !== allowedEmail) {
      // Check explicit admin_users table as secondary check if multiple admins are ever added
      if (isAdminClientConfigured()) {
        const adminDb = createAdminClient();
        const { data: adminRow } = await adminDb
          .from('admin_users')
          .select('id, user_id, email')
          .or(`user_id.eq.${user.id},email.eq.${userEmail}`)
          .maybeSingle();
        if (!adminRow) return null;
      } else {
        return null;
      }
    } else if (isAdminClientConfigured()) {
      // Ensure user_id is bound to admin_users row for RLS helper is_admin()
      const adminDb = createAdminClient();
      const { data: existing } = await adminDb
        .from('admin_users')
        .select('id, user_id')
        .eq('email', userEmail)
        .maybeSingle();

      if (existing && !existing.user_id) {
        await adminDb
          .from('admin_users')
          .update({ user_id: user.id })
          .eq('id', existing.id);
      } else if (!existing) {
        await adminDb
          .from('admin_users')
          .insert({ user_id: user.id, email: userEmail, role: 'admin' });
      }
    }

    return {
      userId: user.id,
      email: userEmail,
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
