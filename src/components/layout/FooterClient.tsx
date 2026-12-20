'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Code2, Mail, Rss } from 'lucide-react';
import { GithubIcon, LinkedinIcon } from '@/components/ui/SocialIcons';
import { PrLogo } from '@/components/layout/PrLogo';
import { cn } from '@/lib/utils';
import type { Profile } from '@/types/database';

export function FooterClient({ profile, year }: { profile: Profile; year: number }) {
  const pathname = usePathname();

  if (pathname.startsWith('/admin')) {
    return null;
  }

  const isChronicle = pathname.startsWith('/diary');

  return (
    <footer
      className={cn(
        'transition-colors duration-300',
        isChronicle
          ? 'newsprint-surface border-t-2 border-[var(--paper-ink)]'
          : 'border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)]/50'
      )}
    >
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-3">
              <PrLogo />
              <div>
                <p
                  className={cn(
                    'text-base font-bold',
                    isChronicle
                      ? 'font-editorial text-[var(--paper-ink)]'
                      : 'font-display text-[var(--text-primary)]'
                  )}
                >
                  {profile.full_name}
                </p>
                <p
                  className={cn(
                    'text-xs',
                    isChronicle ? 'font-mono text-[var(--paper-muted)]' : 'text-[var(--text-muted)]'
                  )}
                >
                  {profile.identity_title} · {profile.location}
                </p>
              </div>
            </div>
            <p
              className={cn(
                'mt-4 max-w-md text-sm leading-relaxed',
                isChronicle
                  ? 'font-newspaper text-[var(--paper-ink)]/85'
                  : 'text-[var(--text-secondary)]'
              )}
            >
              {profile.bio}
            </p>
          </div>

          <div>
            <h3
              className={cn(
                'font-mono text-xs uppercase tracking-[0.18em]',
                isChronicle ? 'text-[var(--paper-accent)]' : 'text-[var(--accent-cyan)]'
              )}
            >
              Explore
            </h3>
            <ul
              className={cn(
                'mt-4 space-y-2.5 text-sm',
                isChronicle
                  ? 'font-newspaper text-[var(--paper-ink)]/85'
                  : 'text-[var(--text-secondary)]'
              )}
            >
              <li>
                <Link
                  href="/about"
                  className={isChronicle ? 'hover:text-[var(--paper-accent)]' : 'hover:text-[var(--text-primary)]'}
                >
                  About &amp; Education
                </Link>
              </li>
              <li>
                <Link
                  href="/projects"
                  className={isChronicle ? 'hover:text-[var(--paper-accent)]' : 'hover:text-[var(--text-primary)]'}
                >
                  Project Case Studies
                </Link>
              </li>
              <li>
                <Link
                  href="/blog"
                  className={isChronicle ? 'hover:text-[var(--paper-accent)]' : 'hover:text-[var(--text-primary)]'}
                >
                  Engineering Log
                </Link>
              </li>
              <li>
                <Link
                  href="/diary"
                  className={isChronicle ? 'hover:text-[var(--paper-accent)]' : 'hover:text-[var(--text-primary)]'}
                >
                  Personal Chronicle
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className={isChronicle ? 'hover:text-[var(--paper-accent)]' : 'hover:text-[var(--text-primary)]'}
                >
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3
              className={cn(
                'font-mono text-xs uppercase tracking-[0.18em]',
                isChronicle ? 'text-[var(--paper-accent)]' : 'text-[var(--accent-orange)]'
              )}
            >
              Connect
            </h3>
            <ul
              className={cn(
                'mt-4 space-y-2.5 text-sm',
                isChronicle
                  ? 'font-newspaper text-[var(--paper-ink)]/85'
                  : 'text-[var(--text-secondary)]'
              )}
            >
              <li>
                <a
                  href={`mailto:${profile.email}`}
                  className={cn(
                    'inline-flex items-center gap-2',
                    isChronicle ? 'hover:text-[var(--paper-accent)]' : 'hover:text-[var(--text-primary)]'
                  )}
                >
                  <Mail className="h-4 w-4" /> Email
                </a>
              </li>
              {profile.github_url && (
                <li>
                  <a
                    href={profile.github_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(
                      'inline-flex items-center gap-2',
                      isChronicle ? 'hover:text-[var(--paper-accent)]' : 'hover:text-[var(--text-primary)]'
                    )}
                  >
                    <GithubIcon className="h-4 w-4" /> GitHub
                  </a>
                </li>
              )}
              {profile.linkedin_url && (
                <li>
                  <a
                    href={profile.linkedin_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(
                      'inline-flex items-center gap-2',
                      isChronicle ? 'hover:text-[var(--paper-accent)]' : 'hover:text-[var(--text-primary)]'
                    )}
                  >
                    <LinkedinIcon className="h-4 w-4" /> LinkedIn
                  </a>
                </li>
              )}
              {profile.leetcode_url && (
                <li>
                  <a
                    href={profile.leetcode_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(
                      'inline-flex items-center gap-2',
                      isChronicle ? 'hover:text-[var(--paper-accent)]' : 'hover:text-[var(--text-primary)]'
                    )}
                  >
                    <Code2 className="h-4 w-4" /> LeetCode
                  </a>
                </li>
              )}
              <li>
                <Link
                  href="/rss.xml"
                  className={cn(
                    'inline-flex items-center gap-2',
                    isChronicle ? 'hover:text-[var(--paper-accent)]' : 'hover:text-[var(--text-primary)]'
                  )}
                >
                  <Rss className="h-4 w-4" /> RSS Feed
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div
          className={cn(
            'mt-10 flex flex-col items-start justify-between gap-4 border-t pt-6 text-xs sm:flex-row sm:items-center',
            isChronicle
              ? 'border-[var(--paper-rule)] text-[var(--paper-muted)]'
              : 'border-[var(--border-subtle)] text-[var(--text-muted)]'
          )}
        >
          <p className={isChronicle ? 'font-newspaper' : undefined}>
            © {year} {profile.full_name}. Crafted with Next.js, Three.js &amp; Neon.
          </p>
          <div className="flex items-center gap-4">
            <span className="font-mono">Press Ctrl+K / ⌘K to navigate</span>
            <Link
              href="/admin"
              className={isChronicle ? 'hover:text-[var(--paper-ink)]' : 'hover:text-[var(--text-primary)]'}
            >
              CMS
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
