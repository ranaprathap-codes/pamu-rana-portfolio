'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Edit3, Plus, Search, Trash2 } from 'lucide-react';
import { deleteSkill, saveSkill } from '@/app/admin/actions';
import { SKILL_CATEGORIES } from '@/lib/validators';
import { ConfirmModal } from '@/components/admin/ConfirmModal';
import type { Skill, SkillCategory } from '@/types/database';

interface SkillFormState {
  id: string | null;
  name: string;
  category: SkillCategory;
  proficiency: number;
  description: string;
  icon: string;
  featured: boolean;
  display_order: number;
}

const EMPTY_SKILL: SkillFormState = {
  id: null,
  name: '',
  category: 'Languages',
  proficiency: 85,
  description: '',
  icon: 'code',
  featured: true,
  display_order: 0,
};

export function SkillsManager({ initialSkills }: { initialSkills: Skill[] }) {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('All');
  const [editing, setEditing] = useState<SkillFormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Skill | null>(null);

  const filtered = useMemo(() => {
    return initialSkills.filter((s) => {
      if (filterCat !== 'All' && s.category !== filterCat) return false;
      if (search.trim()) {
        return s.name.toLowerCase().includes(search.trim().toLowerCase());
      }
      return true;
    });
  }, [filterCat, initialSkills, search]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const res = await saveSkill(editing.id, {
        name: editing.name,
        category: editing.category,
        proficiency: Number(editing.proficiency),
        description: editing.description,
        icon: editing.icon || 'code',
        featured: editing.featured,
        display_order: Number(editing.display_order) || 0,
      });
      if (!res.ok) {
        toast.error(res.error || 'Failed to save skill.');
        return;
      }
      toast.success(editing.id ? 'Skill updated.' : 'Skill added.');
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
      const res = await deleteSkill(deleteTarget.id);
      if (!res.ok) {
        toast.error(res.error || 'Failed to delete skill.');
        return;
      }
      toast.success('Skill deleted.');
      setDeleteTarget(null);
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {editing && (
        <form onSubmit={handleSave} className="glass-panel rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              {editing.id ? `Edit Skill: ${editing.name}` : 'Add Skill'}
            </h2>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="text-xs text-[var(--text-muted)]"
            >
              Cancel
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-4">
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)]">Name *</label>
              <input
                type="text"
                required
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/80 px-3 py-2 text-sm text-[var(--text-primary)]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)]">Category *</label>
              <select
                value={editing.category}
                onChange={(e) => setEditing({ ...editing, category: e.target.value as SkillCategory })}
                className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3 py-2 text-sm text-[var(--text-primary)]"
              >
                {SKILL_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Proficiency ({editing.proficiency}%)
              </label>
              <input
                type="range"
                min={1}
                max={100}
                value={editing.proficiency}
                onChange={(e) => setEditing({ ...editing, proficiency: Number(e.target.value) })}
                className="mt-3 w-full accent-[var(--accent-cyan)]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)]">Order</label>
              <input
                type="number"
                value={editing.display_order}
                onChange={(e) => setEditing({ ...editing, display_order: Number(e.target.value) })}
                className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/80 px-3 py-2 text-sm text-[var(--text-primary)]"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[var(--text-secondary)]">Description</label>
              <input
                type="text"
                value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/80 px-3 py-2 text-sm text-[var(--text-primary)]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)]">Icon Key</label>
              <input
                type="text"
                value={editing.icon}
                onChange={(e) => setEditing({ ...editing, icon: e.target.value })}
                placeholder="code, cpu, database, cloud..."
                className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/80 px-3 py-2 font-mono text-sm text-[var(--text-primary)]"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <label className="inline-flex items-center gap-2 text-sm text-[var(--text-secondary)]">
              <input
                type="checkbox"
                checked={editing.featured}
                onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
                className="h-4 w-4 accent-[var(--accent-cyan)]"
              />
              Featured
            </label>
            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-[var(--accent-cyan)] px-5 py-2 text-xs font-semibold text-[#080B16]"
            >
              {saving ? 'Saving...' : 'Save Skill'}
            </button>
          </div>
        </form>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="relative min-w-[200px] flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search skills..."
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/70 py-2 pr-3 pl-9 text-sm text-[var(--text-primary)]"
            />
          </div>
          <select
            value={filterCat}
            onChange={(e) => setFilterCat(e.target.value)}
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3 py-2 text-xs text-[var(--text-primary)]"
          >
            <option value="All">All Categories</option>
            {SKILL_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={() => setEditing({ ...EMPTY_SKILL })}
          className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-cyan)] px-4 py-2 text-xs font-semibold text-[#080B16]"
        >
          <Plus className="h-4 w-4" /> Add Skill
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((skill) => (
          <div key={skill.id} className="glass-panel rounded-2xl p-4 flex flex-col justify-between gap-3">
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase text-[var(--accent-cyan)]">
                  {skill.category}
                </span>
                <span className="font-mono text-xs text-[var(--accent-orange)]">{skill.proficiency}%</span>
              </div>
              <h3 className="mt-1 font-display text-base font-bold text-[var(--text-primary)]">
                {skill.name}
              </h3>
              <p className="mt-1 line-clamp-2 text-xs text-[var(--text-muted)]">{skill.description}</p>
            </div>
            <div className="flex items-center justify-end gap-2 border-t border-[var(--border-subtle)] pt-3">
              <button
                type="button"
                onClick={() =>
                  setEditing({
                    id: skill.id,
                    name: skill.name,
                    category: skill.category,
                    proficiency: skill.proficiency,
                    description: skill.description,
                    icon: skill.icon,
                    featured: skill.featured,
                    display_order: skill.display_order,
                  })
                }
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2.5 py-1 text-xs text-[var(--text-secondary)]"
              >
                <Edit3 className="h-3 w-3" /> Edit
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(skill)}
                className="inline-flex items-center gap-1 rounded-lg border border-red-500/30 px-2.5 py-1 text-xs text-red-400"
              >
                <Trash2 className="h-3 w-3" /> Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Skill"
        description={`Remove "${deleteTarget?.name}" from your skills matrix?`}
        loading={saving}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
