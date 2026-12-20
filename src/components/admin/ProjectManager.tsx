'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Edit3, Plus, Search, Trash2 } from 'lucide-react';
import { deleteProject, saveProject } from '@/app/admin/actions';
import { PROJECT_STATUSES } from '@/lib/validators';
import { slugify } from '@/lib/utils';
import { ConfirmModal } from '@/components/admin/ConfirmModal';
import type { Project, ProjectStatus } from '@/types/database';

interface ProjectFormState {
  id: string | null;
  title: string;
  slug: string;
  summary: string;
  overview: string;
  problem: string;
  solution: string;
  featuresText: string;
  techStackText: string;
  architecture: string;
  learnings: string;
  status: ProjectStatus;
  cover_image: string;
  screenshotsText: string;
  github_url: string;
  live_url: string;
  featured: boolean;
  display_order: number;
  published: boolean;
}

const EMPTY_PROJECT: ProjectFormState = {
  id: null,
  title: '',
  slug: '',
  summary: '',
  overview: '',
  problem: '',
  solution: '',
  featuresText: '',
  techStackText: '',
  architecture: '',
  learnings: '',
  status: 'in_development',
  cover_image: '',
  screenshotsText: '',
  github_url: '',
  live_url: '',
  featured: true,
  display_order: 0,
  published: false,
};

export function ProjectManager({ initialProjects }: { initialProjects: Project[] }) {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<ProjectFormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return initialProjects;
    return initialProjects.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.tech_stack.some((t) => t.toLowerCase().includes(q))
    );
  }, [initialProjects, search]);

  const openEdit = (p: Project) => {
    setEditing({
      id: p.id,
      title: p.title,
      slug: p.slug,
      summary: p.summary,
      overview: p.overview,
      problem: p.problem,
      solution: p.solution,
      featuresText: p.features.join('\n'),
      techStackText: p.tech_stack.join(', '),
      architecture: p.architecture,
      learnings: p.learnings,
      status: p.status,
      cover_image: p.cover_image || '',
      screenshotsText: p.screenshots.join('\n'),
      github_url: p.github_url || '',
      live_url: p.live_url || '',
      featured: p.featured,
      display_order: p.display_order,
      published: p.published,
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const res = await saveProject(editing.id, {
        title: editing.title,
        slug: editing.slug || slugify(editing.title),
        summary: editing.summary,
        overview: editing.overview,
        problem: editing.problem,
        solution: editing.solution,
        features: editing.featuresText.split('\n').map((s) => s.trim()).filter(Boolean),
        tech_stack: editing.techStackText.split(',').map((s) => s.trim()).filter(Boolean),
        architecture: editing.architecture,
        learnings: editing.learnings,
        status: editing.status,
        cover_image: editing.cover_image || null,
        screenshots: editing.screenshotsText.split('\n').map((s) => s.trim()).filter(Boolean),
        github_url: editing.github_url || null,
        live_url: editing.live_url || null,
        featured: editing.featured,
        display_order: Number(editing.display_order) || 0,
        published: editing.published,
      });
      if (!res.ok) {
        toast.error(res.error || 'Failed to save project.');
        return;
      }
      toast.success(editing.id ? 'Project updated.' : 'Project created.');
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
      const res = await deleteProject(deleteTarget.id);
      if (!res.ok) {
        toast.error(res.error || 'Delete failed.');
        return;
      }
      toast.success('Project deleted.');
      setDeleteTarget(null);
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  if (editing) {
    return (
      <form onSubmit={handleSave} className="glass-panel rounded-3xl p-6 space-y-5">
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
          <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
            {editing.id ? `Edit Case Study: ${editing.title}` : 'New Project Case Study'}
          </h2>
          <button
            type="button"
            onClick={() => setEditing(null)}
            className="rounded-xl border border-[var(--border-subtle)] px-3 py-1.5 text-xs text-[var(--text-muted)]"
          >
            Cancel
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)]">Title *</label>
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
              className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/80 px-3 py-2 text-sm text-[var(--text-primary)]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)]">Slug *</label>
            <input
              type="text"
              required
              value={editing.slug}
              onChange={(e) => setEditing({ ...editing, slug: slugify(e.target.value) })}
              className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/80 px-3 py-2 font-mono text-sm text-[var(--text-primary)]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)]">Status</label>
            <select
              value={editing.status}
              onChange={(e) => setEditing({ ...editing, status: e.target.value as ProjectStatus })}
              className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3 py-2 text-sm text-[var(--text-primary)]"
            >
              {PROJECT_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st.replace('_', ' ')}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">Summary *</label>
          <textarea
            rows={2}
            required
            value={editing.summary}
            onChange={(e) => setEditing({ ...editing, summary: e.target.value })}
            className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/80 px-3 py-2 text-sm text-[var(--text-primary)]"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">Overview *</label>
          <textarea
            rows={3}
            required
            value={editing.overview}
            onChange={(e) => setEditing({ ...editing, overview: e.target.value })}
            className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/80 px-3 py-2 text-sm text-[var(--text-primary)]"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)]">Problem</label>
            <textarea
              rows={3}
              value={editing.problem}
              onChange={(e) => setEditing({ ...editing, problem: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/80 px-3 py-2 text-sm text-[var(--text-primary)]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)]">Solution</label>
            <textarea
              rows={3}
              value={editing.solution}
              onChange={(e) => setEditing({ ...editing, solution: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/80 px-3 py-2 text-sm text-[var(--text-primary)]"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)]">Architecture</label>
            <textarea
              rows={3}
              value={editing.architecture}
              onChange={(e) => setEditing({ ...editing, architecture: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/80 px-3 py-2 text-sm text-[var(--text-primary)]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)]">Learnings</label>
            <textarea
              rows={3}
              value={editing.learnings}
              onChange={(e) => setEditing({ ...editing, learnings: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/80 px-3 py-2 text-sm text-[var(--text-primary)]"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)]">
              Features (one per line)
            </label>
            <textarea
              rows={3}
              value={editing.featuresText}
              onChange={(e) => setEditing({ ...editing, featuresText: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/80 px-3 py-2 text-xs text-[var(--text-primary)]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)]">
              Tech Stack (comma separated)
            </label>
            <input
              type="text"
              value={editing.techStackText}
              onChange={(e) => setEditing({ ...editing, techStackText: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/80 px-3 py-2 text-sm text-[var(--text-primary)]"
            />
            <label className="mt-3 block text-xs font-medium text-[var(--text-secondary)]">
              Display Order
            </label>
            <input
              type="number"
              value={editing.display_order}
              onChange={(e) => setEditing({ ...editing, display_order: Number(e.target.value) })}
              className="mt-1 w-28 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/80 px-3 py-1.5 text-sm text-[var(--text-primary)]"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)]">Cover Image URL</label>
            <input
              type="url"
              value={editing.cover_image}
              onChange={(e) => setEditing({ ...editing, cover_image: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/80 px-3 py-2 text-sm text-[var(--text-primary)]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)]">GitHub URL</label>
            <input
              type="url"
              value={editing.github_url}
              onChange={(e) => setEditing({ ...editing, github_url: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/80 px-3 py-2 text-sm text-[var(--text-primary)]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)]">Live URL</label>
            <input
              type="url"
              value={editing.live_url}
              onChange={(e) => setEditing({ ...editing, live_url: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/80 px-3 py-2 text-sm text-[var(--text-primary)]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Screenshot Gallery URLs (one per line)
          </label>
          <textarea
            rows={2}
            value={editing.screenshotsText}
            onChange={(e) => setEditing({ ...editing, screenshotsText: e.target.value })}
            className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/80 px-3 py-2 text-xs text-[var(--text-primary)]"
          />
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
              Featured on Home
            </label>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="rounded-full bg-[var(--accent-cyan)] px-6 py-2.5 text-sm font-semibold text-[#080B16] disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Case Study'}
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects..."
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/70 py-2 pr-3 pl-9 text-sm text-[var(--text-primary)]"
          />
        </div>

        <button
          type="button"
          onClick={() => setEditing({ ...EMPTY_PROJECT })}
          className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-cyan)] px-4 py-2 text-xs font-semibold text-[#080B16]"
        >
          <Plus className="h-4 w-4" /> New Project
        </button>
      </div>

      <div className="space-y-3">
        {filtered.map((proj) => (
          <div
            key={proj.id}
            className="glass-panel flex flex-wrap items-center justify-between gap-4 rounded-2xl p-4"
          >
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] uppercase ${
                    proj.published ? 'bg-emerald-500/15 text-emerald-400' : 'bg-amber-500/15 text-amber-400'
                  }`}
                >
                  {proj.published ? 'Published' : 'Draft'}
                </span>
                <span className="font-mono text-[10px] uppercase text-[var(--accent-orange)]">
                  {proj.status.replace('_', ' ')}
                </span>
              </div>
              <h3 className="mt-1 font-display text-base font-bold text-[var(--text-primary)]">
                {proj.title}
              </h3>
              <p className="truncate text-xs text-[var(--text-muted)]">{proj.tech_stack.join(' · ')}</p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => openEdit(proj)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] px-3 py-1.5 text-xs text-[var(--text-secondary)] hover:border-[var(--accent-cyan)]"
              >
                <Edit3 className="h-3.5 w-3.5" /> Edit
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(proj)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/30 px-3 py-1.5 text-xs text-red-400 hover:bg-red-500/10"
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Project"
        description={`Delete project case study "${deleteTarget?.title}"?`}
        loading={saving}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
