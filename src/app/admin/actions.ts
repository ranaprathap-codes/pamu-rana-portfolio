'use server';

import { revalidatePath, revalidateTag } from 'next/cache';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { getAuth, requireAdmin } from '@/lib/auth';
import { dbQuery } from '@/lib/db';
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
  const auth = getAuth();
  await auth.api.signOut({ headers: await headers() });
  redirect('/admin/login');
}

// --- BLOG POSTS ---
export async function saveBlogPost(id: string | null, raw: unknown) {
  await requireAdmin();
  const parsed = blogPostInputSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message || 'Invalid blog payload' };
  }

  const data = parsed.data;
  const readingTime = data.reading_time_minutes || estimateReadingTime(data.content);

  try {
    if (id) {
      const { rows } = await dbQuery<{ published_at: string | null }>(
        'SELECT published_at FROM blog_posts WHERE id = $1 LIMIT 1',
        [id]
      );
      const publishedAt = data.published
        ? rows[0]?.published_at || new Date().toISOString()
        : null;

      await dbQuery(
        `UPDATE blog_posts
         SET title = $1, slug = $2, excerpt = $3, content = $4, category = $5,
             tags = $6, cover_image = $7, reading_time_minutes = $8,
             featured = $9, published = $10, published_at = $11
         WHERE id = $12`,
        [
          data.title,
          data.slug,
          data.excerpt,
          data.content,
          data.category,
          data.tags,
          data.cover_image,
          readingTime,
          data.featured,
          data.published,
          publishedAt,
          id,
        ]
      );
    } else {
      const publishedAt = data.published ? new Date().toISOString() : null;
      await dbQuery(
        `INSERT INTO blog_posts
           (title, slug, excerpt, content, category, tags, cover_image, reading_time_minutes, featured, published, published_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
        [
          data.title,
          data.slug,
          data.excerpt,
          data.content,
          data.category,
          data.tags,
          data.cover_image,
          readingTime,
          data.featured,
          data.published,
          publishedAt,
        ]
      );
    }

    invalidatePublicPortfolio();
    revalidatePath(`/blog/${data.slug}`);
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Database error' };
  }
}

export async function deleteBlogPost(id: string) {
  await requireAdmin();
  try {
    await dbQuery('DELETE FROM blog_posts WHERE id = $1', [id]);
    invalidatePublicPortfolio();
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Delete failed' };
  }
}

// --- DIARY ENTRIES ---
export async function saveDiaryEntry(id: string | null, raw: unknown) {
  await requireAdmin();
  const parsed = diaryEntryInputSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message || 'Invalid diary payload' };
  }

  const data = parsed.data;
  try {
    if (id) {
      await dbQuery(
        `UPDATE diary_entries
         SET title = $1, slug = $2, entry_date = $3, excerpt = $4, content = $5,
             mood = $6, cover_image = $7, images = $8, tags = $9, published = $10
         WHERE id = $11`,
        [
          data.title,
          data.slug,
          data.entry_date,
          data.excerpt,
          data.content,
          data.mood || null,
          data.cover_image,
          data.images,
          data.tags,
          data.published,
          id,
        ]
      );
    } else {
      await dbQuery(
        `INSERT INTO diary_entries
           (title, slug, entry_date, excerpt, content, mood, cover_image, images, tags, published)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
        [
          data.title,
          data.slug,
          data.entry_date,
          data.excerpt,
          data.content,
          data.mood || null,
          data.cover_image,
          data.images,
          data.tags,
          data.published,
        ]
      );
    }

    invalidatePublicPortfolio();
    revalidatePath(`/diary/${data.slug}`);
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Database error' };
  }
}

export async function deleteDiaryEntry(id: string) {
  await requireAdmin();
  try {
    await dbQuery('DELETE FROM diary_entries WHERE id = $1', [id]);
    invalidatePublicPortfolio();
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Delete failed' };
  }
}

// --- PROJECTS ---
export async function saveProject(id: string | null, raw: unknown) {
  await requireAdmin();
  const parsed = projectInputSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message || 'Invalid project payload' };
  }

  const data = parsed.data;
  try {
    if (id) {
      await dbQuery(
        `UPDATE projects
         SET title = $1, slug = $2, summary = $3, overview = $4, problem = $5, solution = $6,
             features = $7, tech_stack = $8, architecture = $9, learnings = $10, status = $11,
             cover_image = $12, screenshots = $13, github_url = $14, live_url = $15,
             featured = $16, display_order = $17, published = $18
         WHERE id = $19`,
        [
          data.title,
          data.slug,
          data.summary,
          data.overview,
          data.problem,
          data.solution,
          data.features,
          data.tech_stack,
          data.architecture,
          data.learnings,
          data.status,
          data.cover_image,
          data.screenshots,
          data.github_url,
          data.live_url,
          data.featured,
          data.display_order,
          data.published,
          id,
        ]
      );
    } else {
      await dbQuery(
        `INSERT INTO projects
           (title, slug, summary, overview, problem, solution, features, tech_stack, architecture, learnings, status, cover_image, screenshots, github_url, live_url, featured, display_order, published)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18)`,
        [
          data.title,
          data.slug,
          data.summary,
          data.overview,
          data.problem,
          data.solution,
          data.features,
          data.tech_stack,
          data.architecture,
          data.learnings,
          data.status,
          data.cover_image,
          data.screenshots,
          data.github_url,
          data.live_url,
          data.featured,
          data.display_order,
          data.published,
        ]
      );
    }

    invalidatePublicPortfolio();
    revalidatePath(`/projects/${data.slug}`);
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Database error' };
  }
}

export async function deleteProject(id: string) {
  await requireAdmin();
  try {
    await dbQuery('DELETE FROM projects WHERE id = $1', [id]);
    invalidatePublicPortfolio();
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Delete failed' };
  }
}

// --- SKILLS ---
export async function saveSkill(id: string | null, raw: unknown) {
  await requireAdmin();
  const parsed = skillInputSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message || 'Invalid skill payload' };
  }

  const d = parsed.data;
  try {
    if (id) {
      await dbQuery(
        `UPDATE skills
         SET name = $1, category = $2, proficiency = $3, description = $4,
             icon = $5, featured = $6, display_order = $7
         WHERE id = $8`,
        [d.name, d.category, d.proficiency, d.description, d.icon, d.featured, d.display_order, id]
      );
    } else {
      await dbQuery(
        `INSERT INTO skills (name, category, proficiency, description, icon, featured, display_order)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [d.name, d.category, d.proficiency, d.description, d.icon, d.featured, d.display_order]
      );
    }

    invalidatePublicPortfolio();
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Database error' };
  }
}

export async function deleteSkill(id: string) {
  await requireAdmin();
  try {
    await dbQuery('DELETE FROM skills WHERE id = $1', [id]);
    invalidatePublicPortfolio();
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Delete failed' };
  }
}

// --- PROFILE ---
export async function saveProfile(id: string, raw: unknown) {
  await requireAdmin();
  const parsed = profileInputSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message || 'Invalid profile payload' };
  }

  const d = parsed.data;
  try {
    await dbQuery(
      `UPDATE profiles
       SET full_name = $1, identity_title = $2, tagline = $3, bio = $4,
           location = $5, email = $6, github_url = $7, linkedin_url = $8,
           leetcode_url = $9, avatar_url = $10, resume_url = $11,
           education = $12::jsonb, interests = $13
       WHERE id = $14`,
      [
        d.full_name,
        d.identity_title,
        d.tagline,
        d.bio,
        d.location,
        d.email,
        d.github_url,
        d.linkedin_url,
        d.leetcode_url,
        d.avatar_url,
        d.resume_url,
        JSON.stringify(d.education),
        d.interests,
        id,
      ]
    );
    invalidatePublicPortfolio();
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Database error' };
  }
}

// --- COMMENTS MODERATION ---
export async function setCommentApproval(id: string, approved: boolean) {
  await requireAdmin();
  try {
    await dbQuery('UPDATE comments SET approved = $1 WHERE id = $2', [approved, id]);
    invalidatePublicPortfolio();
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Update failed' };
  }
}

export async function deleteComment(id: string) {
  await requireAdmin();
  try {
    await dbQuery('DELETE FROM comments WHERE id = $1', [id]);
    invalidatePublicPortfolio();
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Delete failed' };
  }
}

// --- CONTACT MESSAGES ---
export async function updateContactMessageStatus(
  id: string,
  status: 'unread' | 'read' | 'archived'
) {
  await requireAdmin();
  try {
    await dbQuery('UPDATE contact_messages SET status = $1 WHERE id = $2', [status, id]);
    revalidatePath('/admin');
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Update failed' };
  }
}

export async function deleteContactMessage(id: string) {
  await requireAdmin();
  try {
    await dbQuery('DELETE FROM contact_messages WHERE id = $1', [id]);
    revalidatePath('/admin');
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Delete failed' };
  }
}
