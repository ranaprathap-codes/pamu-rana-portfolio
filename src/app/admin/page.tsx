import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { requireAdmin } from '@/lib/auth';
import { dbQuery, isDatabaseConfigured } from '@/lib/db';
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

  if (!isDatabaseConfigured()) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1 className="font-display text-2xl font-bold text-[var(--text-primary)]">
          Database Configuration Required
        </h1>
        <p className="mt-3 text-sm text-[var(--text-secondary)]">
          Authenticated as {admin.email}, but DATABASE_URL is missing in environment configuration.
        </p>
      </div>
    );
  }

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
    dbQuery<Profile>('SELECT * FROM profiles LIMIT 1'),
    dbQuery<Project>('SELECT * FROM projects ORDER BY display_order ASC, created_at DESC'),
    dbQuery<Skill>('SELECT * FROM skills ORDER BY display_order ASC, name ASC'),
    dbQuery<BlogPost>('SELECT * FROM blog_posts ORDER BY created_at DESC'),
    dbQuery<Omit<DiaryEntry, 'entry_date'> & { entry_date: string | Date }>(
      'SELECT * FROM diary_entries ORDER BY entry_date DESC, created_at DESC'
    ),
    dbQuery<
      DiaryComment & { entry_title: string | null; entry_slug: string | null }
    >(
      `SELECT c.id, c.diary_entry_id, c.author_name, c.author_email, c.content, c.approved, c.created_at,
              de.title AS entry_title, de.slug AS entry_slug
       FROM comments c
       LEFT JOIN diary_entries de ON de.id = c.diary_entry_id
       ORDER BY c.created_at DESC`
    ),
    dbQuery<ContactMessage>('SELECT * FROM contact_messages ORDER BY created_at DESC'),
    dbQuery<MediaAsset>('SELECT * FROM media_assets ORDER BY created_at DESC'),
  ]);

  const profile = profileRes.rows[0] ?? DEFAULT_PROFILE;

  const diaryEntries: DiaryEntry[] = diaryRes.rows.map((row) => ({
    ...row,
    entry_date:
      row.entry_date instanceof Date
        ? row.entry_date.toISOString().slice(0, 10)
        : String(row.entry_date).slice(0, 10),
  }));

  const comments: DiaryComment[] = commentsRes.rows.map((c) => ({
    id: c.id,
    diary_entry_id: c.diary_entry_id,
    author_name: c.author_name,
    author_email: c.author_email,
    content: c.content,
    approved: c.approved,
    created_at: c.created_at,
    diary_entries: c.entry_title && c.entry_slug ? { title: c.entry_title, slug: c.entry_slug } : null,
  }));

  return (
    <AdminShell
      adminEmail={admin.email}
      profile={profile}
      projects={projectsRes.rows}
      skills={skillsRes.rows}
      posts={postsRes.rows}
      diaryEntries={diaryEntries}
      comments={comments}
      messages={messagesRes.rows}
      mediaAssets={mediaRes.rows}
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
