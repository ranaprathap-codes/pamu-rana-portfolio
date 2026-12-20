import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { requireAdmin } from '@/lib/auth';
import { createAdminClient, isAdminClientConfigured } from '@/lib/supabase/admin';
import { DEFAULT_PROFILE } from '@/lib/default-data';
import { AdminShell } from '@/components/admin/AdminShell';
import type {
  BlogPost,
  ContactMessage,
  DiaryComment,
  DiaryEntry,
  MediaAsset,
  Profile,
  Project,
  Skill,
} from '@/types/database';

export const metadata: Metadata = {
  title: 'Private CMS',
  robots: { index: false, follow: false },
};

async function AdminDashboardContent() {
  const admin = await requireAdmin();

  if (!isAdminClientConfigured()) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1 className="font-display text-2xl font-bold text-[var(--text-primary)]">
          Service Role Configuration Required
        </h1>
        <p className="mt-3 text-sm text-[var(--text-secondary)]">
          Authenticated as {admin.email}, but SUPABASE_SERVICE_ROLE_KEY is missing in environment configuration.
        </p>
      </div>
    );
  }

  const db = createAdminClient();

  const [
    profileRes,
    projectsRes,
    skillsRes,
    postsRes,
    diaryRes,
    commentsRes,
    messagesRes,
    mediaRes,
  ] = await Promise.all([
    db.from('profiles').select('*').limit(1).maybeSingle(),
    db.from('projects').select('*').order('display_order', { ascending: true }),
    db.from('skills').select('*').order('display_order', { ascending: true }),
    db.from('blog_posts').select('*').order('created_at', { ascending: false }),
    db.from('diary_entries').select('*').order('entry_date', { ascending: false }),
    db
      .from('comments')
      .select('id, diary_entry_id, author_name, author_email, content, approved, created_at, diary_entries(title, slug)')
      .order('created_at', { ascending: false }),
    db.from('contact_messages').select('*').order('created_at', { ascending: false }),
    db.from('media_assets').select('*').order('created_at', { ascending: false }),
  ]);

  const profile = (profileRes.data as Profile | null) ?? DEFAULT_PROFILE;

  return (
    <AdminShell
      adminEmail={admin.email}
      profile={profile}
      projects={(projectsRes.data ?? []) as Project[]}
      skills={(skillsRes.data ?? []) as Skill[]}
      posts={(postsRes.data ?? []) as BlogPost[]}
      diaryEntries={(diaryRes.data ?? []) as DiaryEntry[]}
      comments={(commentsRes.data ?? []) as unknown as DiaryComment[]}
      messages={(messagesRes.data ?? []) as ContactMessage[]}
      mediaAssets={(mediaRes.data ?? []) as MediaAsset[]}
    />
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-20 text-center font-mono text-sm text-[var(--text-muted)]">
          Verifying administrator session &amp; loading CMS...
        </div>
      }
    >
      <AdminDashboardContent />
    </Suspense>
  );
}
