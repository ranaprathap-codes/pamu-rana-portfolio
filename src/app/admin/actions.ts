'use server';

import { revalidatePath, revalidateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/admin';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { estimateReadingTime } from '@/lib/utils';
import {
  blogPostInputSchema,
  diaryEntryInputSchema,
  profileInputSchema,
  projectInputSchema,
  skillInputSchema,
} from '@/lib/validators';

function invalidatePublicPortfolio() {
  revalidateTag('portfolio', { expire: 0 });
  revalidatePath('/');
  revalidatePath('/about');
  revalidatePath('/projects');
  revalidatePath('/blog');
  revalidatePath('/diary');
  revalidatePath('/rss.xml');
  revalidatePath('/admin');
}

export async function signOutAdmin() {
  const supabase = await createServerSupabaseClient();
  await supabase.auth.signOut();
  redirect('/admin/login');
}

// --- BLOG POSTS ---
export async function saveBlogPost(id: string | null, raw: unknown) {
  await requireAdmin();
  const parsed = blogPostInputSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message || 'Invalid blog payload' };
  }

  const db = createAdminClient();
  const data = parsed.data;
  const readingTime = data.reading_time_minutes || estimateReadingTime(data.content);

  const payload = {
    title: data.title,
    slug: data.slug,
    excerpt: data.excerpt,
    content: data.content,
    category: data.category,
    tags: data.tags,
    cover_image: data.cover_image,
    reading_time_minutes: readingTime,
    featured: data.featured,
    published: data.published,
    published_at: data.published ? new Date().toISOString() : null,
  };

  if (id) {
    const { data: existing } = await db
      .from('blog_posts')
      .select('published_at')
      .eq('id', id)
      .maybeSingle();

    const { error } = await db
      .from('blog_posts')
      .update({
        ...payload,
        published_at: data.published
          ? existing?.published_at || new Date().toISOString()
          : null,
      })
      .eq('id', id);

    if (error) return { ok: false, error: error.message };
  } else {
    const { error } = await db.from('blog_posts').insert(payload);
    if (error) return { ok: false, error: error.message };
  }

  invalidatePublicPortfolio();
  revalidatePath(`/blog/${data.slug}`);
  return { ok: true };
}

export async function deleteBlogPost(id: string) {
  await requireAdmin();
  const db = createAdminClient();
  const { error } = await db.from('blog_posts').delete().eq('id', id);
  if (error) return { ok: false, error: error.message };
  invalidatePublicPortfolio();
  return { ok: true };
}

// --- DIARY ENTRIES ---
export async function saveDiaryEntry(id: string | null, raw: unknown) {
  await requireAdmin();
  const parsed = diaryEntryInputSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message || 'Invalid diary payload' };
  }

  const db = createAdminClient();
  const data = parsed.data;
  const payload = {
    title: data.title,
    slug: data.slug,
    entry_date: data.entry_date,
    excerpt: data.excerpt,
    content: data.content,
    mood: data.mood || null,
    cover_image: data.cover_image,
    images: data.images,
    tags: data.tags,
    published: data.published,
  };

  if (id) {
    const { error } = await db.from('diary_entries').update(payload).eq('id', id);
    if (error) return { ok: false, error: error.message };
  } else {
    const { error } = await db.from('diary_entries').insert(payload);
    if (error) return { ok: false, error: error.message };
  }

  invalidatePublicPortfolio();
  revalidatePath(`/diary/${data.slug}`);
  return { ok: true };
}

export async function deleteDiaryEntry(id: string) {
  await requireAdmin();
  const db = createAdminClient();
  const { error } = await db.from('diary_entries').delete().eq('id', id);
  if (error) return { ok: false, error: error.message };
  invalidatePublicPortfolio();
  return { ok: true };
}

// --- PROJECTS ---
export async function saveProject(id: string | null, raw: unknown) {
  await requireAdmin();
  const parsed = projectInputSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message || 'Invalid project payload' };
  }

  const db = createAdminClient();
  const data = parsed.data;
  const payload = {
    title: data.title,
    slug: data.slug,
    summary: data.summary,
    overview: data.overview,
    problem: data.problem,
    solution: data.solution,
    features: data.features,
    tech_stack: data.tech_stack,
    architecture: data.architecture,
    learnings: data.learnings,
    status: data.status,
    cover_image: data.cover_image,
    screenshots: data.screenshots,
    github_url: data.github_url,
    live_url: data.live_url,
    featured: data.featured,
    display_order: data.display_order,
    published: data.published,
  };

  if (id) {
    const { error } = await db.from('projects').update(payload).eq('id', id);
    if (error) return { ok: false, error: error.message };
  } else {
    const { error } = await db.from('projects').insert(payload);
    if (error) return { ok: false, error: error.message };
  }

  invalidatePublicPortfolio();
  revalidatePath(`/projects/${data.slug}`);
  return { ok: true };
}

export async function deleteProject(id: string) {
  await requireAdmin();
  const db = createAdminClient();
  const { error } = await db.from('projects').delete().eq('id', id);
  if (error) return { ok: false, error: error.message };
  invalidatePublicPortfolio();
  return { ok: true };
}

// --- SKILLS ---
export async function saveSkill(id: string | null, raw: unknown) {
  await requireAdmin();
  const parsed = skillInputSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message || 'Invalid skill payload' };
  }

  const db = createAdminClient();
  const payload = parsed.data;

  if (id) {
    const { error } = await db.from('skills').update(payload).eq('id', id);
    if (error) return { ok: false, error: error.message };
  } else {
    const { error } = await db.from('skills').insert(payload);
    if (error) return { ok: false, error: error.message };
  }

  invalidatePublicPortfolio();
  return { ok: true };
}

export async function deleteSkill(id: string) {
  await requireAdmin();
  const db = createAdminClient();
  const { error } = await db.from('skills').delete().eq('id', id);
  if (error) return { ok: false, error: error.message };
  invalidatePublicPortfolio();
  return { ok: true };
}

// --- PROFILE ---
export async function saveProfile(id: string, raw: unknown) {
  await requireAdmin();
  const parsed = profileInputSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message || 'Invalid profile payload' };
  }

  const db = createAdminClient();
  const { error } = await db.from('profiles').update(parsed.data).eq('id', id);
  if (error) return { ok: false, error: error.message };
  invalidatePublicPortfolio();
  return { ok: true };
}

// --- COMMENTS MODERATION ---
export async function setCommentApproval(id: string, approved: boolean) {
  await requireAdmin();
  const db = createAdminClient();
  const { error } = await db.from('comments').update({ approved }).eq('id', id);
  if (error) return { ok: false, error: error.message };
  invalidatePublicPortfolio();
  return { ok: true };
}

export async function deleteComment(id: string) {
  await requireAdmin();
  const db = createAdminClient();
  const { error } = await db.from('comments').delete().eq('id', id);
  if (error) return { ok: false, error: error.message };
  invalidatePublicPortfolio();
  return { ok: true };
}

// --- CONTACT MESSAGES ---
export async function updateContactMessageStatus(
  id: string,
  status: 'unread' | 'read' | 'archived'
) {
  await requireAdmin();
  const db = createAdminClient();
  const { error } = await db.from('contact_messages').update({ status }).eq('id', id);
  if (error) return { ok: false, error: error.message };
  revalidatePath('/admin');
  return { ok: true };
}

export async function deleteContactMessage(id: string) {
  await requireAdmin();
  const db = createAdminClient();
  const { error } = await db.from('contact_messages').delete().eq('id', id);
  if (error) return { ok: false, error: error.message };
  revalidatePath('/admin');
  return { ok: true };
}
