'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookOpen,
  Code2,
  Compass,
  FolderGit2,
  Home,
  Lock,
  Mail,
  Moon,
  Newspaper,
  Search,
  Sun,
  Terminal,
  User,
  X,
} from 'lucide-react';
import { GithubIcon, LinkedinIcon } from '@/components/ui/SocialIcons';
import { useTheme } from '@/components/providers/ThemeProvider';

export interface SearchableItem {
  id: string;
  title: string;
  subtitle: string;
  href: string;
  group: 'Navigation' | 'Projects' | 'Engineering Log' | 'Personal Chronicle' | 'Actions' | 'Social';
  external?: boolean;
}

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projects: { title: string; slug: string; summary: string }[];
  posts: { title: string; slug: string; category: string; excerpt: string }[];
  entries: { title: string; slug: string; entry_date: string }[];
  social: {
    email: string;
    github_url: string | null;
    linkedin_url: string | null;
    leetcode_url: string | null;
  };
}

export function CommandPalette({
  open,
  onOpenChange,
  projects,
  posts,
  entries,
  social,
}: CommandPaletteProps) {
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        onOpenChange(!open);
      } else if (e.key === 'Escape' && open) {
        onOpenChange(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onOpenChange]);

  const items = useMemo<SearchableItem[]>(() => {
    const base: SearchableItem[] = [
      { id: 'nav-home', title: 'Home', subtitle: 'Digital Universe & 3D Showcase', href: '/', group: 'Navigation' },
      { id: 'nav-about', title: 'About', subtitle: 'CBIT Education, Journey & Profile', href: '/about', group: 'Navigation' },
      { id: 'nav-projects', title: 'Projects', subtitle: 'Case Studies & Architecture', href: '/projects', group: 'Navigation' },
      { id: 'nav-blog', title: 'Engineering Log', subtitle: 'Technical Articles & Notes', href: '/blog', group: 'Navigation' },
      { id: 'nav-diary', title: 'Personal Chronicle', subtitle: 'Vintage Editorial Diary', href: '/diary', group: 'Navigation' },
      { id: 'nav-contact', title: 'Contact', subtitle: 'Reach Out & Collaborate', href: '/contact', group: 'Navigation' },
      { id: 'nav-admin', title: 'Private CMS', subtitle: 'Authenticated Admin Workspace', href: '/admin', group: 'Navigation' },
      {
        id: 'act-theme',
        title: `Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`,
        subtitle: 'Toggle portfolio visual polarity',
        href: '#toggle-theme',
        group: 'Actions',
      },
      ...projects.map((p) => ({
        id: `proj-${p.slug}`,
        title: p.title,
        subtitle: p.summary,
        href: `/projects/${p.slug}`,
        group: 'Projects' as const,
      })),
      ...posts.map((p) => ({
        id: `post-${p.slug}`,
        title: p.title,
        subtitle: `${p.category} — ${p.excerpt}`,
        href: `/blog/${p.slug}`,
        group: 'Engineering Log' as const,
      })),
      ...entries.map((d) => ({
        id: `diary-${d.slug}`,
        title: d.title,
        subtitle: `Chronicle entry · ${d.entry_date}`,
        href: `/diary/${d.slug}`,
        group: 'Personal Chronicle' as const,
      })),
      {
        id: 'soc-email',
        title: 'Email Pamu Rana Prathap',
        subtitle: social.email,
        href: `mailto:${social.email}`,
        group: 'Social',
        external: true,
      },
    ];

    if (social.github_url) {
      base.push({
        id: 'soc-github',
        title: 'GitHub',
        subtitle: social.github_url,
        href: social.github_url,
        group: 'Social',
        external: true,
      });
    }
    if (social.linkedin_url) {
      base.push({
        id: 'soc-linkedin',
        title: 'LinkedIn',
        subtitle: social.linkedin_url,
        href: social.linkedin_url,
        group: 'Social',
        external: true,
      });
    }
    if (social.leetcode_url) {
      base.push({
        id: 'soc-leetcode',
        title: 'LeetCode',
        subtitle: social.leetcode_url,
        href: social.leetcode_url,
        group: 'Social',
        external: true,
      });
    }
    return base;
  }, [entries, posts, projects, social, theme]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q)
    );
  }, [items, query]);

  const safeActiveIndex = filtered.length > 0 ? Math.min(activeIndex, filtered.length - 1) : 0;

  const handleSelect = (item: SearchableItem) => {
    onOpenChange(false);
    setQuery('');
    if (item.href === '#toggle-theme') {
      toggleTheme();
      return;
    }
    if (item.external) {
      window.open(item.href, '_blank', 'noopener,noreferrer');
      return;
    }
    router.push(item.href);
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (filtered.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % filtered.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = filtered[safeActiveIndex];
      if (target) handleSelect(target);
    }
  };

  const getIcon = (item: SearchableItem) => {
    if (item.href === '#toggle-theme') return theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />;
    if (item.id === 'nav-home') return <Home className="h-4 w-4" />;
    if (item.id === 'nav-about') return <User className="h-4 w-4" />;
    if (item.id === 'nav-admin') return <Lock className="h-4 w-4" />;
    if (item.group === 'Projects') return <FolderGit2 className="h-4 w-4" />;
    if (item.group === 'Engineering Log') return <BookOpen className="h-4 w-4" />;
    if (item.group === 'Personal Chronicle') return <Newspaper className="h-4 w-4" />;
    if (item.id === 'soc-github') return <GithubIcon className="h-4 w-4" />;
    if (item.id === 'soc-linkedin') return <LinkedinIcon className="h-4 w-4" />;
    if (item.id === 'soc-leetcode') return <Code2 className="h-4 w-4" />;
    if (item.id === 'soc-email') return <Mail className="h-4 w-4" />;
    return <Compass className="h-4 w-4" />;
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-start justify-center bg-black/65 px-4 pt-20 backdrop-blur-md"
          onClick={() => onOpenChange(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -12 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-panel w-full max-w-2xl overflow-hidden rounded-2xl shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-[var(--border-subtle)] px-4 py-3.5">
              <Search className="h-4 w-4 shrink-0 text-[var(--accent-cyan)]" />
              <input
                autoFocus
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                onKeyDown={handleInputKeyDown}
                placeholder="Search pages, projects, blog articles, diary entries, or actions..."
                className="w-full bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
                aria-label="Search commands and content"
              />
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                className="rounded-lg p-1 text-[var(--text-muted)] hover:bg-[var(--accent-cyan-soft)] hover:text-[var(--text-primary)]"
                aria-label="Close command palette"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[60vh] overflow-y-auto p-2">
              {filtered.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 text-center text-sm text-[var(--text-muted)]">
                  <Terminal className="mb-2 h-6 w-6 opacity-60" />
                  <p>No matching routes, articles, or entries found.</p>
                </div>
              ) : (
                <ul className="space-y-1">
                  {filtered.map((item, idx) => {
                    const active = idx === safeActiveIndex;
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => handleSelect(item)}
                          onMouseEnter={() => setActiveIndex(idx)}
                          className={`flex w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left transition-colors ${
                            active
                              ? 'bg-[var(--accent-cyan-soft)] text-[var(--text-primary)]'
                              : 'text-[var(--text-secondary)] hover:bg-white/5'
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <span className={active ? 'text-[var(--accent-cyan)]' : 'text-[var(--text-muted)]'}>
                              {getIcon(item)}
                            </span>
                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium">{item.title}</p>
                              <p className="truncate text-xs text-[var(--text-muted)]">{item.subtitle}</p>
                            </div>
                          </div>
                          <span className="shrink-0 rounded-md border border-[var(--border-subtle)] px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                            {item.group}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-[var(--border-subtle)] px-4 py-2 text-[11px] text-[var(--text-muted)]">
              <span>Use ↑↓ to navigate, Enter to select</span>
              <span className="font-mono">ESC to close</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
