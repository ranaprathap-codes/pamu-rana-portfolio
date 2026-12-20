'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Edit3, Eye, Plus, Search, Trash2 } from 'lucide-react';
import { deleteBlogPost, saveBlogPost } from '@/app/admin/actions';
import { BLOG_CATEGORIES } from '@/lib/validators';
import { estimateReadingTime, formatDate, slugify } from '@/lib/utils';
import { MarkdownPreview } from '@/components/content/MarkdownPreview';
import { ConfirmModal } from '@/components/admin/ConfirmModal';
import type { BlogCategory, BlogPost } from '@/types/database';

interface BlogFormState {
  id: string | null;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: BlogCategory;
  tagsText: string;
  cover_image: string;
  featured: boolean;
  published: boolean;
}

const EMPTY_FORM: BlogFormState = {
  id: null,
  title: '',
  slug: '',
  excerpt: '',
  content: '',
  category: 'Engineering',
  tagsText: '',
  cover_image: '',
  featured: false,
  published: false,
};

export function BlogManager({ initialPosts }: { initialPosts: BlogPost[] }) {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'published' | 'draft'>('all');
  const [filterCategory, setFilterCategory] = useState<string>('All');
  const [editing, setEditing] = useState<BlogFormState | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<BlogPost | null>(null);

  const filtered = useMemo(() => {
    return initialPosts.filter((p) => {
      if (filterStatus === 'published' && !p.published) return false;
      if (filterStatus === 'draft' && p.published) return false;
      if (filterCategory !== 'All' && p.category !== filterCategory) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        return (
          p.title.toLowerCase().includes(q) ||
          p.slug.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [filterCategory, filterStatus, initialPosts, search]);

  const openEdit = (post: BlogPost) => {
    setEditing({
      id: post.id,
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt,
      content: post.content,
      category: post.category,
      tagsText: post.tags.join(', '),
      cover_image: post.cover_image || '',
      featured: post.featured,
      published: post.published,
    });
    setShowPreview(false);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const tags = editing.tagsText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
      const res = await saveBlogPost(editing.id, {
        title: editing.title,
        slug: editing.slug || slugify(editing.title),
        excerpt: editing.excerpt,
        content: editing.content,
        category: editing.category,
        tags,
        cover_image: editing.cover_image || null,
        reading_time_minutes: estimateReadingTime(editing.content),
        featured: editing.featured,
        published: editing.published,
      });
      if (!res.ok) {
        toast.error(res.error || 'Failed to save blog post.');
        return;
      }
      toast.success(editing.id ? 'Article updated.' : 'Article created.');
      setEditing(null);
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      const res = await deleteBlogPost(deleteTarget.id);
      if (!res.ok) {
        toast.error(res.error || 'Failed to delete article.');
        return;
      }
      toast.success('Article deleted.');
      setDeleteTarget(null);
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  if (editing) {
    return (
      <form onSubmit={handleSave} className="glass-panel rounded-3xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
          <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
            {editing.id ? 'Edit Engineering Article' : 'New Engineering Article'}
          </h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowPreview((p) => !p)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <Eye className="h-3.5 w-3.5" />
              {showPreview ? 'Hide Preview' : 'Live Preview'}
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-xl border border-[var(--border-subtle)] px-3 py-1.5 text-xs text-[var(--text-muted)]"
            >
              Cancel
            </button>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)]">Title *</label>
            <input
              type="text"
              required
              value={editing.title}
              onChange={(e) => {
                const title = e.target.value;
                setEditing((prev) =>
                  prev
                    ? {
                        ...prev,
                        title,
                        slug: prev.id ? prev.slug : slugify(title),
                      }
                    : null
                );
              }}
              className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/80 px-3.5 py-2 text-sm text-[var(--text-primary)]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)]">Slug *</label>
            <input
              type="text"
              required
              value={editing.slug}
              onChange={(e) => setEditing({ ...editing, slug: slugify(e.target.value) })}
              className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/80 px-3.5 py-2 font-mono text-sm text-[var(--text-primary)]"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)]">Category *</label>
            <select
              value={editing.category}
              onChange={(e) => setEditing({ ...editing, category: e.target.value as BlogCategory })}
              className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3 py-2 text-sm text-[var(--text-primary)]"
            >
              {BLOG_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)]">
              Tags (comma separated)
            </label>
            <input
              type="text"
              value={editing.tagsText}
              onChange={(e) => setEditing({ ...editing, tagsText: e.target.value })}
              placeholder="Next.js, AI, PostgreSQL"
              className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/80 px-3.5 py-2 text-sm text-[var(--text-primary)]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)]">
              Cover Image URL
            </label>
            <input
              type="url"
              value={editing.cover_image}
              onChange={(e) => setEditing({ ...editing, cover_image: e.target.value })}
              placeholder="https://..."
              className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/80 px-3.5 py-2 text-sm text-[var(--text-primary)]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">Excerpt *</label>
          <textarea
            rows={2}
            required
            value={editing.excerpt}
            onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })}
            className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/80 px-3.5 py-2 text-sm text-[var(--text-primary)]"
          />
        </div>

        <div className={showPreview ? 'grid gap-4 lg:grid-cols-2' : ''}>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)]">
              Markdown Content * ({estimateReadingTime(editing.content)} min read)
            </label>
            <textarea
              rows={14}
              required
              value={editing.content}
              onChange={(e) => setEditing({ ...editing, content: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/80 px-3.5 py-2.5 font-mono text-xs leading-relaxed text-[var(--text-primary)]"
            />
          </div>
          {showPreview && (
            <div className="rounded-xl border border-[var(--border-subtle)] bg-black/20 p-4 overflow-y-auto max-h-[380px]">
              <p className="mb-3 font-mono text-[10px] uppercase tracking-wider text-[var(--accent-cyan)]">
                Markdown Preview
              </p>
              <MarkdownPreview content={editing.content} />
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-subtle)] pt-4">
          <div className="flex items-center gap-6">
            <label className="inline-flex items-center gap-2 text-sm text-[var(--text-secondary)]">
              <input
                type="checkbox"
                checked={editing.published}
                onChange={(e) => setEditing({ ...editing, published: e.target.checked })}
                className="h-4 w-4 accent-[var(--accent-cyan)]"
              />
              Published
            </label>
            <label className="inline-flex items-center gap-2 text-sm text-[var(--text-secondary)]">
              <input
                type="checkbox"
                checked={editing.featured}
                onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
                className="h-4 w-4 accent-[var(--accent-orange)]"
              />
              Featured
            </label>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="rounded-full bg-[var(--accent-cyan)] px-6 py-2.5 text-sm font-semibold text-[#080B16] disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Article'}
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search blog posts..."
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/70 py-2 pr-3 pl-9 text-sm text-[var(--text-primary)]"
            />
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as 'all' | 'published' | 'draft')}
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3 py-2 text-xs text-[var(--text-primary)]"
          >
            <option value="all">All Statuses</option>
            <option value="published">Published</option>
            <option value="draft">Drafts</option>
          </select>
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3 py-2 text-xs text-[var(--text-primary)]"
          >
            <option value="All">All Categories</option>
            {BLOG_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={() => setEditing({ ...EMPTY_FORM })}
          className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-cyan)] px-4 py-2 text-xs font-semibold text-[#080B16]"
        >
          <Plus className="h-4 w-4" /> New Article
        </button>
      </div>

      <div className="space-y-3">
        {filtered.map((post) => (
          <div
            key={post.id}
            className="glass-panel flex flex-wrap items-center justify-between gap-4 rounded-2xl p-4"
          >
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] uppercase ${
                    post.published
                      ? 'bg-emerald-500/15 text-emerald-400'
                      : 'bg-amber-500/15 text-amber-400'
                  }`}
                >
                  {post.published ? 'Published' : 'Draft'}
                </span>
                <span className="font-mono text-[11px] text-[var(--accent-cyan)]">{post.category}</span>
                {post.featured && (
                  <span className="font-mono text-[10px] text-[var(--accent-orange)]">★ Featured</span>
                )}
              </div>
              <h3 className="mt-1 truncate font-display text-base font-bold text-[var(--text-primary)]">
                {post.title}
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                /{post.slug} · {formatDate(post.updated_at)}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => openEdit(post)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] px-3 py-1.5 text-xs text-[var(--text-secondary)] hover:border-[var(--accent-cyan)] hover:text-[var(--text-primary)]"
              >
                <Edit3 className="h-3.5 w-3.5" /> Edit
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(post)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/30 px-3 py-1.5 text-xs text-red-400 hover:bg-red-500/10"
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </button>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <p className="py-12 text-center text-sm text-[var(--text-muted)]">No matching articles.</p>
        )}
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Article"
        description={`Are you sure you want to permanently delete "${deleteTarget?.title}"?`}
        loading={saving}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
