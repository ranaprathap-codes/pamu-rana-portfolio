'use client';

import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Atom,
  BookOpen,
  Box,
  Braces,
  Cloud,
  Code2,
  Coffee,
  Cpu,
  Database,
  Flame,
  GitBranch,
  Globe,
  HardDrive,
  Layers,
  Layout,
  Network,
  Palette,
  Server,
  ShieldCheck,
  Sparkles,
  Terminal,
  Zap,
} from 'lucide-react';
import { GithubIcon } from '@/components/ui/SocialIcons';
import { SKILL_CATEGORIES } from '@/lib/validators';
import { TiltCard } from '@/components/ui/TiltCard';
import type { Skill } from '@/types/database';

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  terminal: Terminal,
  cpu: Cpu,
  coffee: Coffee,
  'code-2': Code2,
  braces: Braces,
  server: Server,
  layout: Layout,
  palette: Palette,
  atom: Atom,
  globe: Globe,
  zap: Zap,
  flame: Flame,
  database: Database,
  'hard-drive': HardDrive,
  layers: Layers,
  'shield-check': ShieldCheck,
  cloud: Cloud,
  box: Box,
  'git-branch': GitBranch,
  github: GithubIcon,
  sparkles: Sparkles,
  network: Network,
  'book-open': BookOpen,
  code: Code2,
};

export function SkillsConstellation({ skills }: { skills: Skill[] }) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activeSkill, setActiveSkill] = useState<Skill | null>(skills[0] ?? null);

  const filtered = useMemo(() => {
    if (selectedCategory === 'All') return skills;
    return skills.filter((s) => s.category === selectedCategory);
  }, [selectedCategory, skills]);

  const categories = ['All', ...SKILL_CATEGORIES];

  return (
    <div className="space-y-8">
      {/* Category Filter Pills */}
      <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Skill categories">
        {categories.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setSelectedCategory(cat);
                const firstInCat = cat === 'All' ? skills[0] : skills.find((s) => s.category === cat);
                if (firstInCat) setActiveSkill(firstInCat);
              }}
              className={`rounded-full px-4 py-1.5 text-xs font-medium transition-all ${
                active
                  ? 'bg-[var(--accent-cyan)] text-[#080B16] font-semibold shadow-[0_0_20px_rgba(54,217,245,0.3)]'
                  : 'glass-panel text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Interactive Skill Grid */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:col-span-8">
          {filtered.map((skill) => {
            const Icon = ICON_MAP[skill.icon] ?? Code2;
            const isSelected = activeSkill?.id === skill.id;
            return (
              <button
                key={skill.id}
                type="button"
                onClick={() => setActiveSkill(skill)}
                onMouseEnter={() => setActiveSkill(skill)}
                className="text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-cyan)] rounded-2xl"
              >
                <TiltCard
                  maxTilt={6}
                  className={`glass-panel h-full rounded-2xl p-4 transition-colors ${
                    isSelected
                      ? 'border-[var(--accent-cyan)] bg-[var(--accent-cyan-soft)]'
                      : 'hover:border-[var(--border-strong)]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border ${
                        isSelected
                          ? 'border-[var(--accent-cyan)] bg-[var(--accent-cyan)]/15 text-[var(--accent-cyan)]'
                          : 'border-[var(--border-subtle)] bg-black/15 text-[var(--text-secondary)]'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="font-mono text-[11px] text-[var(--text-muted)]">
                      {skill.proficiency}%
                    </span>
                  </div>
                  <p className="mt-3 font-display text-sm font-semibold text-[var(--text-primary)]">
                    {skill.name}
                  </p>
                  <p className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                    {skill.category}
                  </p>
                  <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-white/10">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: `${skill.proficiency}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.6 }}
                      className="h-full rounded-full bg-gradient-to-r from-[var(--accent-cyan)] to-[var(--accent-orange)]"
                    />
                  </div>
                </TiltCard>
              </button>
            );
          })}
        </div>

        {/* Active Skill Inspector Panel */}
        <div className="lg:col-span-4">
          <div className="glass-panel sticky top-24 rounded-3xl p-6">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--accent-orange)]">
              Skill Telemetry
            </p>
            {activeSkill ? (
              <div className="mt-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-2xl font-bold text-[var(--text-primary)]">
                    {activeSkill.name}
                  </h3>
                  <span className="rounded-full border border-[var(--border-strong)] bg-[var(--accent-cyan-soft)] px-3 py-1 font-mono text-xs font-semibold text-[var(--accent-cyan)]">
                    {activeSkill.proficiency}%
                  </span>
                </div>
                <p className="mt-1 font-mono text-xs text-[var(--text-muted)]">
                  Domain: {activeSkill.category}
                </p>
                <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {activeSkill.description || 'Core engineering capability applied across projects and coursework.'}
                </p>

                <div className="mt-6 border-t border-[var(--border-subtle)] pt-4">
                  <div className="flex justify-between text-xs text-[var(--text-muted)]">
                    <span>Total Tracked Skills</span>
                    <span className="font-mono text-[var(--text-primary)]">{skills.length}</span>
                  </div>
                  <div className="mt-2 flex justify-between text-xs text-[var(--text-muted)]">
                    <span>Showing Category</span>
                    <span className="font-mono text-[var(--accent-cyan)]">{selectedCategory}</span>
                  </div>
                </div>
              </div>
            ) : (
              <p className="mt-4 text-sm text-[var(--text-muted)]">
                Select any node to inspect its engineering context.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
