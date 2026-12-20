'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { BookOpen, Clock, Rss, Search, Sparkles, Tag } from 'lucide-react';
import { BLOG_CATEGORIES } from '@/lib/validators';
import { formatDate } from '@/lib/utils';
import type { BlogPost } from '@/types/database';

interface BlogExplorerProps {
  posts: BlogPost[];
  allTags: string[];
}

const PAGE_SIZE = 6;

export function BlogExplorer({ posts, allTags }: BlogExplorerProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const selectedCategory = searchParams.get('category') || 'All';
  const selectedTag = searchParams.get('tag') || '';
  const searchQuery = searchParams.get('q') || '';
  const currentPage = Math.max(1, Number(searchParams.get('page') || '1') || 1);

  const updateParams = (updates: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([k, v]) => {
      if (!v) params.delete(k);
      else params.set(k, v);
    });
    if (!('page' in updates)) {
      params.delete('page');
    }
    const qs = params.toString();
    router.push(qs ? `/blog?${qs}` : '/blog', { scroll: false });
  };

  const featuredPosts = useMemo(() => posts.filter((p) => p.featured), [posts]);

  const filtered = useMemo(() => {
    return posts.filter((p) => {
      if (selectedCategory !== 'All' && p.category !== selectedCategory) return false;
      if (selectedTag && !p.tags.includes(selectedTag)) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const match =
          p.title.toLowerCase().includes(q) ||
          p.excerpt.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q));
        if (!match) return false;
      }
      return true;
    });
  }, [posts, searchQuery, selectedCategory, selectedTag]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <div className="space-y-12">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-[var(--accent-cyan)]">
            The Engineering Log
          </p>
          <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-[var(--text-primary)] sm:text-5xl">
            Architecture, AI &amp; Systems Notes
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[var(--text-secondary)]">
            Long-form technical writing covering software architecture, AI workflows, cloud engineering, and problem solving.
          </p>
        </div>

        <Link
          href="/rss.xml"
          className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--accent-cyan-soft)] px-4 py-2 font-mono text-xs font-medium text-[var(--accent-cyan)] hover:bg-[var(--accent-cyan)] hover:text-[#080B16] transition-colors"
        >
          <Rss className="h-3.5 w-3.5" />
          RSS Feed (/rss.xml)
        </Link>
      </div>

      {/* Featured Articles Strip (only when no active filter) */}
      {selectedCategory === 'All' && !selectedTag && !searchQuery && featuredPosts.length > 0 && (
        <section>
          <div className="mb-4 flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[var(--accent-orange)]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Featured Dispatches</span>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            {featuredPosts.slice(0, 2).map((post) => (
              <Link
                key={post.id}
                href={`/blog/${post.slug}`}
                className="glass-panel glass-panel-hover group rounded-3xl p-6 sm:p-8"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="rounded-full border border-[var(--accent-orange)]/40 bg-[var(--accent-orange-soft)] px-3 py-1 font-mono text-[11px] text-[var(--accent-orange)]">
                    {post.category}
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--text-muted)]">
                    <Clock className="h-3.5 w-3.5" /> {post.reading_time_minutes} min read
                  </span>
                </div>
                <h2 className="mt-4 font-display text-2xl font-bold leading-snug text-[var(--text-primary)] group-hover:text-[var(--accent-cyan)] transition-colors">
                  {post.title}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {post.excerpt}
                </p>
                <div className="mt-6 flex items-center justify-between border-t border-[var(--border-subtle)] pt-4 text-xs text-[var(--text-muted)]">
                  <span>{formatDate(post.published_at || post.created_at)}</span>
                  <span className="font-semibold text-[var(--accent-cyan)]">Read Article →</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Search & Filter Toolbar */}
      <section className="glass-panel rounded-3xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => updateParams({ q: e.target.value || null })}
              placeholder="Search articles by title, summary, or tag..."
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/70 py-2.5 pr-4 pl-10 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-cyan)] focus:outline-none"
              aria-label="Search blog articles"
            />
          </div>
          {(selectedCategory !== 'All' || selectedTag || searchQuery) && (
            <button
              type="button"
              onClick={() => router.push('/blog')}
              className="rounded-xl border border-[var(--border-subtle)] px-4 py-2.5 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--accent-orange)] hover:text-[var(--text-primary)]"
            >
              Reset Filters
            </button>
          )}
        </div>

        {/* Categories */}
        <div className="flex flex-wrap gap-2">
          {['All', ...BLOG_CATEGORIES].map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => updateParams({ category: category === 'All' ? null : category })}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-[var(--accent-cyan)] text-[#080B16] font-semibold'
                    : 'border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Tags */}
        {allTags.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 border-t border-[var(--border-subtle)] pt-4">
            <span className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              <Tag className="h-3 w-3" /> Tags:
            </span>
            {allTags.map((tag) => {
              const active = selectedTag === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => updateParams({ tag: active ? null : tag })}
                  className={`rounded-md px-2.5 py-1 font-mono text-[11px] transition-colors ${
                    active
                      ? 'bg-[var(--accent-orange)] text-white'
                      : 'bg-black/15 text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  #{tag}
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Articles Grid */}
      {paginated.length === 0 ? (
        <div className="glass-panel flex flex-col items-center justify-center rounded-3xl py-20 text-center">
          <BookOpen className="h-10 w-10 text-[var(--text-muted)]" />
          <h2 className="mt-4 font-display text-xl font-semibold text-[var(--text-primary)]">
            No matching articles found
          </h2>
          <p className="mt-2 text-sm text-[var(--text-muted)]">
            Try clearing your search or selecting another category.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {paginated.map((post) => (
            <Link
              key={post.id}
              href={`/blog/${post.slug}`}
              className="glass-panel glass-panel-hover group flex flex-col justify-between rounded-2xl p-6"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="rounded-full border border-[var(--border-strong)] bg-[var(--accent-cyan-soft)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--accent-cyan)]">
                    {post.category}
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--text-muted)]">
                    <Clock className="h-3 w-3" /> {post.reading_time_minutes} min
                  </span>
                </div>
                <h2 className="mt-4 font-display text-xl font-bold leading-snug text-[var(--text-primary)] group-hover:text-[var(--accent-cyan)] transition-colors">
                  {post.title}
                </h2>
                <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {post.excerpt}
                </p>
              </div>

              <div className="mt-6 space-y-3 border-t border-[var(--border-subtle)] pt-4">
                <div className="flex flex-wrap gap-1.5">
                  {post.tags.slice(0, 3).map((tag) => (
                    <span key={tag} className="font-mono text-[10px] text-[var(--text-muted)]">
                      #{tag}
                    </span>
                  ))}
                </div>
                <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                  <span>{formatDate(post.published_at || post.created_at)}</span>
                  <span className="font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-orange)]">
                    Read →
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <nav aria-label="Blog pagination" className="flex items-center justify-center gap-2">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
            <button
              key={pageNum}
              type="button"
              onClick={() => updateParams({ page: String(pageNum) })}
              className={`h-9 w-9 rounded-full font-mono text-xs transition-colors ${
                pageNum === safePage
                  ? 'bg-[var(--accent-cyan)] font-bold text-[#080B16]'
                  : 'glass-panel text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
              }`}
            >
              {pageNum}
            </button>
          ))}
        </nav>
      )}
    </div>
  );
}
