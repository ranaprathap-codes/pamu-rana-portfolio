import { cacheLife, cacheTag } from 'next/cache';
import { createPublicClient, isSupabaseConfigured } from '@/lib/supabase/server';
import {
  DEFAULT_BLOG_POSTS,
  DEFAULT_DIARY_ENTRIES,
  DEFAULT_PROFILE,
  DEFAULT_PROJECTS,
  DEFAULT_SKILLS,
} from '@/lib/default-data';
import type {
  BlogCategory,
  BlogPost,
  DiaryComment,
  DiaryEntry,
  Profile,
  Project,
  Skill,
} from '@/types/database';

export async function getProfile(): Promise<Profile> {
  'use cache';
  cacheLife('minutes');
  cacheTag('portfolio', 'profile');

  const client = createPublicClient();
  if (!client) return DEFAULT_PROFILE;

  const { data, error } = await client
    .from('profiles')
    .select('*')
    .limit(1)
    .maybeSingle();

  if (error || !data) return DEFAULT_PROFILE;
  return data as Profile;
}

export async function getPublishedProjects(featuredOnly = false): Promise<Project[]> {
  'use cache';
  cacheLife('minutes');
  cacheTag('portfolio', 'projects');

  const client = createPublicClient();
  if (!client) {
    return featuredOnly ? DEFAULT_PROJECTS.filter((p) => p.featured) : DEFAULT_PROJECTS;
  }

  let query = client
    .from('projects')
    .select('*')
    .eq('published', true)
    .order('featured', { ascending: false })
    .order('display_order', { ascending: true })
    .order('created_at', { ascending: false });

  if (featuredOnly) {
    query = query.eq('featured', true);
  }

  const { data, error } = await query;
  if (error) return DEFAULT_PROJECTS;
  return (data ?? []) as Project[];
}

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  'use cache';
  cacheLife('minutes');
  cacheTag('portfolio', 'projects');

  const client = createPublicClient();
  if (!client) {
    return DEFAULT_PROJECTS.find((p) => p.slug === slug) ?? null;
  }

  const { data, error } = await client
    .from('projects')
    .select('*')
    .eq('slug', slug)
    .eq('published', true)
    .maybeSingle();

  if (error) return null;
  return (data as Project | null) ?? null;
}

export async function getSkills(): Promise<Skill[]> {
  'use cache';
  cacheLife('minutes');
  cacheTag('portfolio', 'skills');

  const client = createPublicClient();
  if (!client) return DEFAULT_SKILLS;

  const { data, error } = await client
    .from('skills')
    .select('*')
    .order('display_order', { ascending: true })
    .order('name', { ascending: true });

  if (error) return DEFAULT_SKILLS;
  return (data ?? []) as Skill[];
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
  const client = createPublicClient();

  if (!client) {
    let items = [...DEFAULT_BLOG_POSTS];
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

  // Fetch published posts (lightweight payload without full body when listing if desired, or full for search)
  let query = client
    .from('blog_posts')
    .select('*')
    .eq('published', true)
    .order('published_at', { ascending: false, nullsFirst: false })
    .order('created_at', { ascending: false });

  if (featuredOnly) query = query.eq('featured', true);
  if (category && category !== 'All') query = query.eq('category', category as BlogCategory);
  if (tag) query = query.contains('tags', [tag]);

  const { data, error } = await query;
  if (error) {
    return { posts: DEFAULT_BLOG_POSTS, total: DEFAULT_BLOG_POSTS.length, allTags: [] };
  }

  let items = (data ?? []) as BlogPost[];
  const allTags = Array.from(new Set(items.flatMap((p) => p.tags))).sort();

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

  const client = createPublicClient();
  if (!client) {
    return DEFAULT_BLOG_POSTS.find((p) => p.slug === slug) ?? null;
  }

  const { data, error } = await client
    .from('blog_posts')
    .select('*')
    .eq('slug', slug)
    .eq('published', true)
    .maybeSingle();

  if (error) return null;
  return (data as BlogPost | null) ?? null;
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
  const client = createPublicClient();

  if (!client) {
    let items = [...DEFAULT_DIARY_ENTRIES];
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

  let query = client
    .from('diary_entries')
    .select('*')
    .eq('published', true)
    .order('entry_date', { ascending: false })
    .order('created_at', { ascending: false });

  if (tag) query = query.contains('tags', [tag]);

  const { data, error } = await query;
  if (error) {
    return { entries: DEFAULT_DIARY_ENTRIES, allTags: [] };
  }

  let items = (data ?? []) as DiaryEntry[];
  const allTags = Array.from(new Set(items.flatMap((d) => d.tags))).sort();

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
  // Entries are sorted newest-first, so older = index + 1 (previous chronologically), newer = index - 1 (next chronologically)
  const prev = entries[index + 1]
    ? { title: entries[index + 1].title, slug: entries[index + 1].slug, entry_date: entries[index + 1].entry_date }
    : null;
  const next = entries[index - 1]
    ? { title: entries[index - 1].title, slug: entries[index - 1].slug, entry_date: entries[index - 1].entry_date }
    : null;

  const related = entries
    .filter((e) => e.id !== entry.id)
    .slice(0, 3);

  let comments: DiaryComment[] = [];
  if (isSupabaseConfigured()) {
    const client = createPublicClient();
    if (client) {
      const { data } = await client
        .from('comments')
        .select('id, diary_entry_id, author_name, content, approved, created_at')
        .eq('diary_entry_id', entry.id)
        .eq('approved', true)
        .order('created_at', { ascending: true });
      comments = (data ?? []) as DiaryComment[];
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
