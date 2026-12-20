import { cacheLife, cacheTag } from 'next/cache';
import { dbQuery, isDatabaseConfigured } from '@/lib/db';
import {
  DEFAULT_BLOG_POSTS,
  DEFAULT_DIARY_ENTRIES,
  DEFAULT_PROFILE,
  DEFAULT_PROJECTS,
  DEFAULT_SKILLS,
} from '@/lib/default-data';
import type {
  BlogPost,
  DiaryComment,
  DiaryEntry,
  Profile,
  Project,
  Skill,
} from '@/types/database';

function normalizeDiaryRow(row: Omit<DiaryEntry, 'entry_date'> & { entry_date: string | Date }): DiaryEntry {
  return {
    ...row,
    entry_date:
      row.entry_date instanceof Date
        ? row.entry_date.toISOString().slice(0, 10)
        : String(row.entry_date).slice(0, 10),
  };
}

export async function getProfile(): Promise<Profile> {
  'use cache';
  cacheLife('minutes');
  cacheTag('portfolio', 'profile');

  if (!isDatabaseConfigured()) return DEFAULT_PROFILE;

  try {
    const { rows } = await dbQuery<Profile>('SELECT * FROM profiles LIMIT 1');
    return rows[0] ?? DEFAULT_PROFILE;
  } catch {
    return DEFAULT_PROFILE;
  }
}

export async function getPublishedProjects(featuredOnly = false): Promise<Project[]> {
  'use cache';
  cacheLife('minutes');
  cacheTag('portfolio', 'projects');

  if (!isDatabaseConfigured()) {
    return featuredOnly ? DEFAULT_PROJECTS.filter((p) => p.featured) : DEFAULT_PROJECTS;
  }

  try {
    const sql = featuredOnly
      ? `SELECT * FROM projects WHERE published = true AND featured = true
         ORDER BY display_order ASC, created_at DESC`
      : `SELECT * FROM projects WHERE published = true
         ORDER BY featured DESC, display_order ASC, created_at DESC`;
    const { rows } = await dbQuery<Project>(sql);
    return rows;
  } catch {
    return DEFAULT_PROJECTS;
  }
}

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  'use cache';
  cacheLife('minutes');
  cacheTag('portfolio', 'projects');

  if (!isDatabaseConfigured()) {
    return DEFAULT_PROJECTS.find((p) => p.slug === slug) ?? null;
  }

  try {
    const { rows } = await dbQuery<Project>(
      'SELECT * FROM projects WHERE slug = $1 AND published = true LIMIT 1',
      [slug]
    );
    return rows[0] ?? null;
  } catch {
    return null;
  }
}

export async function getSkills(): Promise<Skill[]> {
  'use cache';
  cacheLife('minutes');
  cacheTag('portfolio', 'skills');

  if (!isDatabaseConfigured()) return DEFAULT_SKILLS;

  try {
    const { rows } = await dbQuery<Skill>(
      'SELECT * FROM skills ORDER BY display_order ASC, name ASC'
    );
    return rows;
  } catch {
    return DEFAULT_SKILLS;
  }
}

export interface BlogQueryOptions {
  category?: string;
  tag?: string;
  search?: string;
  page?: number;
  pageSize?: number;
  featuredOnly?: boolean;
}

export async function getPublishedBlogPosts(options: BlogQueryOptions = {}): Promise<{
  posts: BlogPost[];
  total: number;
  allTags: string[];
}> {
  'use cache';
  cacheLife('minutes');
  cacheTag('portfolio', 'blog');

  const { category, tag, search, page = 1, pageSize = 6, featuredOnly = false } = options;

  let items: BlogPost[] = [];
  if (!isDatabaseConfigured()) {
    items = [...DEFAULT_BLOG_POSTS];
  } else {
    try {
      const { rows } = await dbQuery<BlogPost>(
        `SELECT * FROM blog_posts
         WHERE published = true
         ORDER BY published_at DESC NULLS LAST, created_at DESC`
      );
      items = rows;
    } catch {
      items = [...DEFAULT_BLOG_POSTS];
    }
  }

  const allTags = Array.from(new Set(items.flatMap((p) => p.tags))).sort();
  if (featuredOnly) items = items.filter((p) => p.featured);
  if (category && category !== 'All') items = items.filter((p) => p.category === category);
  if (tag) items = items.filter((p) => p.tags.includes(tag));
  if (search) {
    const q = search.toLowerCase();
    items = items.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.excerpt.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
    );
  }

  const start = (page - 1) * pageSize;
  return {
    posts: items.slice(start, start + pageSize),
    total: items.length,
    allTags,
  };
}

export async function getBlogPostBySlug(slug: string): Promise<BlogPost | null> {
  'use cache';
  cacheLife('minutes');
  cacheTag('portfolio', 'blog');

  if (!isDatabaseConfigured()) {
    return DEFAULT_BLOG_POSTS.find((p) => p.slug === slug) ?? null;
  }

  try {
    const { rows } = await dbQuery<BlogPost>(
      'SELECT * FROM blog_posts WHERE slug = $1 AND published = true LIMIT 1',
      [slug]
    );
    return rows[0] ?? null;
  } catch {
    return null;
  }
}

export async function getRelatedBlogPosts(post: BlogPost, limit = 3): Promise<BlogPost[]> {
  const { posts } = await getPublishedBlogPosts({ pageSize: 50 });
  return posts
    .filter((p) => p.id !== post.id)
    .map((p) => {
      let score = p.category === post.category ? 3 : 0;
      for (const t of p.tags) {
        if (post.tags.includes(t)) score += 2;
      }
      return { post: p, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((item) => item.post);
}

export async function getPublishedDiaryEntries(options?: {
  search?: string;
  tag?: string;
  limit?: number;
}): Promise<{ entries: DiaryEntry[]; allTags: string[] }> {
  'use cache';
  cacheLife('minutes');
  cacheTag('portfolio', 'diary');

  const { search, tag, limit } = options ?? {};

  let items: DiaryEntry[] = [];
  if (!isDatabaseConfigured()) {
    items = [...DEFAULT_DIARY_ENTRIES];
  } else {
    try {
      const { rows } = await dbQuery<Omit<DiaryEntry, 'entry_date'> & { entry_date: string | Date }>(
        `SELECT * FROM diary_entries
         WHERE published = true
         ORDER BY entry_date DESC, created_at DESC`
      );
      items = rows.map(normalizeDiaryRow);
    } catch {
      items = [...DEFAULT_DIARY_ENTRIES];
    }
  }

  const allTags = Array.from(new Set(items.flatMap((d) => d.tags))).sort();
  if (tag) items = items.filter((d) => d.tags.includes(tag));
  if (search) {
    const q = search.toLowerCase();
    items = items.filter(
      (d) =>
        d.title.toLowerCase().includes(q) ||
        d.excerpt.toLowerCase().includes(q) ||
        d.content.toLowerCase().includes(q)
    );
  }
  if (limit) items = items.slice(0, limit);

  return { entries: items, allTags };
}

export async function getDiaryEntryContext(slug: string): Promise<{
  entry: DiaryEntry | null;
  prevEntry: Pick<DiaryEntry, 'title' | 'slug' | 'entry_date'> | null;
  nextEntry: Pick<DiaryEntry, 'title' | 'slug' | 'entry_date'> | null;
  related: DiaryEntry[];
  comments: DiaryComment[];
}> {
  'use cache';
  cacheLife('minutes');
  cacheTag('portfolio', 'diary', 'comments');

  const { entries } = await getPublishedDiaryEntries();
  const index = entries.findIndex((e) => e.slug === slug);
  if (index === -1) {
    return { entry: null, prevEntry: null, nextEntry: null, related: [], comments: [] };
  }

  const entry = entries[index];
  const prev = entries[index + 1]
    ? { title: entries[index + 1].title, slug: entries[index + 1].slug, entry_date: entries[index + 1].entry_date }
    : null;
  const next = entries[index - 1]
    ? { title: entries[index - 1].title, slug: entries[index - 1].slug, entry_date: entries[index - 1].entry_date }
    : null;

  const related = entries.filter((e) => e.id !== entry.id).slice(0, 3);

  let comments: DiaryComment[] = [];
  if (isDatabaseConfigured()) {
    try {
      const { rows } = await dbQuery<DiaryComment>(
        `SELECT id, diary_entry_id, author_name, content, approved, created_at
         FROM comments
         WHERE diary_entry_id = $1 AND approved = true
         ORDER BY created_at ASC`,
        [entry.id]
      );
      comments = rows;
    } catch {
      comments = [];
    }
  }

  return { entry, prevEntry: prev, nextEntry: next, related, comments };
}

export async function getSearchIndexData() {
  const [projects, blogResult, diaryResult] = await Promise.all([
    getPublishedProjects(),
    getPublishedBlogPosts({ pageSize: 50 }),
    getPublishedDiaryEntries({ limit: 50 }),
  ]);

  return {
    projects: projects.map((p) => ({ title: p.title, slug: p.slug, summary: p.summary })),
    posts: blogResult.posts.map((p) => ({
      title: p.title,
      slug: p.slug,
      category: p.category,
      excerpt: p.excerpt,
    })),
    entries: diaryResult.entries.map((e) => ({
      title: e.title,
      slug: e.slug,
      entry_date: e.entry_date,
    })),
  };
}
