'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { Command, Menu, Moon, Sun, X } from 'lucide-react';
import { useTheme } from '@/components/providers/ThemeProvider';
import { PrLogo } from '@/components/layout/PrLogo';
import { CommandPalette } from '@/components/layout/CommandPalette';
import { cn } from '@/lib/utils';

const NAV_LINKS = [
  { href: '/', label: 'Universe' },
  { href: '/about', label: 'About' },
  { href: '/projects', label: 'Projects' },
  { href: '/blog', label: 'Engineering Log' },
  { href: '/diary', label: 'Chronicle' },
  { href: '/contact', label: 'Contact' },
];

interface NavbarProps {
  searchData: {
    projects: { title: string; slug: string; summary: string }[];
    posts: { title: string; slug: string; category: string; excerpt: string }[];
    entries: { title: string; slug: string; entry_date: string }[];
  };
  social: {
    email: string;
    github_url: string | null;
    linkedin_url: string | null;
    leetcode_url: string | null;
  };
}

export function Navbar({ searchData, social }: NavbarProps) {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  const isAdminPath = pathname.startsWith('/admin');
  const isChronicle = pathname.startsWith('/diary');

  if (isAdminPath) {
    return null;
  }

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[120] focus:rounded-lg focus:bg-[var(--accent-cyan)] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#080B16]"
      >
        Skip to main content
      </a>

      <header
        className={cn(
          'sticky top-0 z-50 transition-colors duration-300',
          isChronicle
            ? 'newsprint-surface border-b-2 border-[var(--paper-ink)]'
            : 'border-b border-[var(--border-subtle)] bg-[var(--bg-primary)]/80 backdrop-blur-xl'
        )}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="group flex items-center gap-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-cyan)] rounded-lg"
          >
            <PrLogo className="transition-transform duration-300 group-hover:scale-105" />
            <div className="flex flex-col">
              <span
                className={cn(
                  'text-sm font-bold tracking-tight',
                  isChronicle
                    ? 'font-editorial text-[var(--paper-ink)]'
                    : 'font-display text-[var(--text-primary)]'
                )}
              >
                PAMU RANA PRATHAP
              </span>
              <span
                className={cn(
                  'font-mono text-[10px] tracking-[0.18em] uppercase',
                  isChronicle ? 'text-[var(--paper-accent)]' : 'text-[var(--accent-cyan)]'
                )}
              >
                {isChronicle ? 'The Rana Chronicle' : 'Digital Universe'}
              </span>
            </div>
          </Link>

          <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
            {NAV_LINKS.map((link) => {
              const active =
                link.href === '/' ? pathname === '/' : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    'relative rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors',
                    isChronicle && 'font-newspaper',
                    active
                      ? isChronicle
                        ? 'text-[var(--paper-ink)] font-semibold'
                        : 'text-[var(--text-primary)]'
                      : isChronicle
                      ? 'text-[var(--paper-muted)] hover:text-[var(--paper-ink)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-pill"
                      transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                      className={cn(
                        'absolute inset-0 -z-10 rounded-full border',
                        isChronicle
                          ? 'border-[var(--paper-accent)]/50 bg-[var(--paper-accent)]/12'
                          : 'border-[var(--border-strong)] bg-[var(--accent-cyan-soft)]'
                      )}
                    />
                  )}
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className={cn(
                'hidden items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors sm:inline-flex',
                isChronicle
                  ? 'border-[var(--paper-rule)] bg-[var(--paper-surface)] text-[var(--paper-ink)] hover:border-[var(--paper-accent)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
              )}
              aria-label="Open command palette (Ctrl+K)"
            >
              <Command
                className={cn(
                  'h-3.5 w-3.5',
                  isChronicle ? 'text-[var(--paper-accent)]' : 'text-[var(--accent-cyan)]'
                )}
              />
              <span>Search</span>
              <kbd className="rounded bg-black/15 px-1.5 py-0.5 font-mono text-[10px]">Ctrl K</kbd>
            </button>

            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className={cn(
                'inline-flex h-9 w-9 items-center justify-center rounded-full border sm:hidden',
                isChronicle
                  ? 'border-[var(--paper-rule)] text-[var(--paper-ink)]'
                  : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
              )}
              aria-label="Open command palette"
            >
              <Command className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              className={cn(
                'inline-flex h-9 w-9 items-center justify-center rounded-full border transition-colors',
                isChronicle
                  ? 'border-[var(--paper-rule)] text-[var(--paper-ink)] hover:border-[var(--paper-accent)] hover:text-[var(--paper-accent)]'
                  : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--accent-cyan)]'
              )}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className={cn(
                'inline-flex h-9 w-9 items-center justify-center rounded-full border md:hidden',
                isChronicle
                  ? 'border-[var(--paper-rule)] text-[var(--paper-ink)]'
                  : 'border-[var(--border-subtle)] text-[var(--text-primary)]'
              )}
              aria-expanded={mobileOpen}
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.22 }}
              className={cn(
                'overflow-hidden border-t md:hidden',
                isChronicle
                  ? 'newsprint-surface border-[var(--paper-rule)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-primary)]'
              )}
            >
              <nav aria-label="Mobile navigation" className="flex flex-col gap-1 px-4 py-4">
                {NAV_LINKS.map((link) => {
                  const active =
                    link.href === '/' ? pathname === '/' : pathname.startsWith(link.href);
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        'rounded-xl px-4 py-2.5 text-sm font-medium transition-colors',
                        isChronicle && 'font-newspaper',
                        active
                          ? isChronicle
                            ? 'bg-[var(--paper-accent)]/15 text-[var(--paper-accent)] font-semibold'
                            : 'bg-[var(--accent-cyan-soft)] text-[var(--accent-cyan)]'
                          : isChronicle
                          ? 'text-[var(--paper-ink)] hover:bg-black/5'
                          : 'text-[var(--text-secondary)] hover:bg-white/5 hover:text-[var(--text-primary)]'
                      )}
                    >
                      {link.label}
                    </Link>
                  );
                })}
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <CommandPalette
        open={paletteOpen}
        onOpenChange={setPaletteOpen}
        projects={searchData.projects}
        posts={searchData.posts}
        entries={searchData.entries}
        social={social}
      />
    </>
  );
}
