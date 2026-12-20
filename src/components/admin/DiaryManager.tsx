'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Edit3, Eye, Plus, Search, Trash2 } from 'lucide-react';
import { deleteDiaryEntry, saveDiaryEntry } from '@/app/admin/actions';
import { formatDate, slugify } from '@/lib/utils';
import { MarkdownPreview } from '@/components/content/MarkdownPreview';
import { ConfirmModal } from '@/components/admin/ConfirmModal';
import type { DiaryEntry } from '@/types/database';

interface DiaryFormState {
  id: string | null;
  title: string;
  slug: string;
  entry_date: string;
  excerpt: string;
  content: string;
  mood: string;
  cover_image: string;
  imagesText: string;
  tagsText: string;
  published: boolean;
}

const EMPTY_DIARY: DiaryFormState = {
  id: null,
  title: '',
  slug: '',
  entry_date: new Date().toISOString().slice(0, 10),
  excerpt: '',
  content: '',
  mood: '',
  cover_image: '',
  imagesText: '',
  tagsText: '',
  published: false,
};

export function DiaryManager({ initialEntries }: { initialEntries: DiaryEntry[] }) {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'published' | 'draft'>('all');
  const [editing, setEditing] = useState<DiaryFormState | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<DiaryEntry | null>(null);

  const filtered = useMemo(() => {
    return initialEntries.filter((entry) => {
      if (filterStatus === 'published' && !entry.published) return false;
      if (filterStatus === 'draft' && entry.published) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        return (
          entry.title.toLowerCase().includes(q) ||
          entry.tags.some((t) => t.toLowerCase().includes(q)) ||
          (entry.mood || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [filterStatus, initialEntries, search]);

  const openEdit = (entry: DiaryEntry) => {
    setEditing({
      id: entry.id,
      title: entry.title,
      slug: entry.slug,
      entry_date: entry.entry_date,
      excerpt: entry.excerpt,
      content: entry.content,
      mood: entry.mood || '',
      cover_image: entry.cover_image || '',
      imagesText: entry.images.join('\n'),
      tagsText: entry.tags.join(', '),
      published: entry.published,
    });
    setShowPreview(false);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const tags = editing.tagsText.split(',').map((t) => t.trim()).filter(Boolean);
      const images = editing.imagesText.split('\n').map((u) => u.trim()).filter(Boolean);

      const res = await saveDiaryEntry(editing.id, {
        title: editing.title,
        slug: editing.slug || slugify(editing.title),
        entry_date: editing.entry_date,
        excerpt: editing.excerpt,
        content: editing.content,
        mood: editing.mood || null,
        cover_image: editing.cover_image || null,
        images,
        tags,
        published: editing.published,
      });

      if (!res.ok) {
        toast.error(res.error || 'Failed to save diary entry.');
        return;
      }
      toast.success(editing.id ? 'Chronicle entry updated.' : 'Chronicle entry created.');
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
      const res = await deleteDiaryEntry(deleteTarget.id);
      if (!res.ok) {
        toast.error(res.error || 'Failed to delete entry.');
        return;
      }
      toast.success('Diary entry deleted.');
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
            {editing.id ? 'Edit Chronicle Dispatch' : 'New Chronicle Dispatch'}
          </h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowPreview((p) => !p)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] px-3 py-1.5 text-xs text-[var(--text-secondary)]"
            >
              <Eye className="h-3.5 w-3.5" />
              {showPreview ? 'Hide Preview' : 'Preview'}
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
            <label className="block text-xs font-medium text-[var(--text-secondary)]">Headline *</label>
            <input
              type="text"
              required
              value={editing.title}
              onChange={(e) => {
                const title = e.target.value;
                setEditing((prev) =>
                  prev ? { ...prev, title, slug: prev.id ? prev.slug : slugify(title) } : null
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
            <label className="block text-xs font-medium text-[var(--text-secondary)]">Entry Date *</label>
            <input
              type="date"
              required
              value={editing.entry_date}
              onChange={(e) => setEditing({ ...editing, entry_date: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/80 px-3.5 py-2 text-sm text-[var(--text-primary)]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)]">Mood (optional)</label>
            <input
              type="text"
              value={editing.mood}
              onChange={(e) => setEditing({ ...editing, mood: e.target.value })}
              placeholder="Reflective, Focused, Grateful"
              className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/80 px-3.5 py-2 text-sm text-[var(--text-primary)]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)]">Tags (comma separated)</label>
            <input
              type="text"
              value={editing.tagsText}
              onChange={(e) => setEditing({ ...editing, tagsText: e.target.value })}
              placeholder="CBIT, Hyderabad, Reflection"
              className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/80 px-3.5 py-2 text-sm text-[var(--text-primary)]"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)]">Cover Image URL</label>
            <input
              type="url"
              value={editing.cover_image}
              onChange={(e) => setEditing({ ...editing, cover_image: e.target.value })}
              placeholder="https://..."
              className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/80 px-3.5 py-2 text-sm text-[var(--text-primary)]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)]">
              Gallery Image URLs (one per line)
            </label>
            <textarea
              rows={2}
              value={editing.imagesText}
              onChange={(e) => setEditing({ ...editing, imagesText: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/80 px-3.5 py-2 text-xs text-[var(--text-primary)]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">Subheadline / Excerpt</label>
          <textarea
            rows={2}
            value={editing.excerpt}
            onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })}
            className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/80 px-3.5 py-2 text-sm text-[var(--text-primary)]"
          />
        </div>

        <div className={showPreview ? 'grid gap-4 lg:grid-cols-2' : ''}>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)]">Markdown Content *</label>
            <textarea
              rows={12}
              required
              value={editing.content}
              onChange={(e) => setEditing({ ...editing, content: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/80 px-3.5 py-2.5 font-mono text-xs leading-relaxed text-[var(--text-primary)]"
            />
          </div>
          {showPreview && (
            <div className="rounded-xl border border-[var(--border-subtle)] bg-black/20 p-4 overflow-y-auto max-h-[340px]">
              <MarkdownPreview content={editing.content} />
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-4">
          <label className="inline-flex items-center gap-2 text-sm text-[var(--text-secondary)]">
            <input
              type="checkbox"
              checked={editing.published}
              onChange={(e) => setEditing({ ...editing, published: e.target.checked })}
              className="h-4 w-4 accent-[var(--accent-cyan)]"
            />
            Publish to The Rana Chronicle
          </label>
          <button
            type="submit"
            disabled={saving}
            className="rounded-full bg-[var(--accent-cyan)] px-6 py-2.5 text-sm font-semibold text-[#080B16] disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Entry'}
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
              placeholder="Search diary entries..."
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
        </div>

        <button
          type="button"
          onClick={() => setEditing({ ...EMPTY_DIARY })}
          className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-orange)] px-4 py-2 text-xs font-semibold text-white"
        >
          <Plus className="h-4 w-4" /> New Dispatch
        </button>
      </div>

      <div className="space-y-3">
        {filtered.map((entry) => (
          <div
            key={entry.id}
            className="glass-panel flex flex-wrap items-center justify-between gap-4 rounded-2xl p-4"
          >
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] uppercase ${
                    entry.published
                      ? 'bg-emerald-500/15 text-emerald-400'
                      : 'bg-amber-500/15 text-amber-400'
                  }`}
                >
                  {entry.published ? 'Published' : 'Draft'}
                </span>
                <span className="font-mono text-[11px] text-[var(--text-muted)]">
                  {formatDate(entry.entry_date)}
                </span>
                {entry.mood && (
                  <span className="font-mono text-[11px] text-[var(--accent-orange)]">
                    · {entry.mood}
                  </span>
                )}
              </div>
              <h3 className="mt-1 truncate font-display text-base font-bold text-[var(--text-primary)]">
                {entry.title}
              </h3>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => openEdit(entry)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] px-3 py-1.5 text-xs text-[var(--text-secondary)] hover:border-[var(--accent-cyan)] hover:text-[var(--text-primary)]"
              >
                <Edit3 className="h-3.5 w-3.5" /> Edit
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(entry)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/30 px-3 py-1.5 text-xs text-red-400 hover:bg-red-500/10"
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </button>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <p className="py-12 text-center text-sm text-[var(--text-muted)]">No matching diary entries.</p>
        )}
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Diary Entry"
        description={`Delete "${deleteTarget?.title}" and its associated comments?`}
        loading={saving}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
