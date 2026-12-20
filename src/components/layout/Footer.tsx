import React from 'react';
import Link from 'next/link';
import { cacheLife } from 'next/cache';
import { Code2, Mail, Rss } from 'lucide-react';
import { GithubIcon, LinkedinIcon } from '@/components/ui/SocialIcons';
import { PrLogo } from '@/components/layout/PrLogo';
import type { Profile } from '@/types/database';

async function getCurrentYear() {
  'use cache';
  cacheLife('days');
  return new Date().getFullYear();
}

export async function Footer({ profile }: { profile: Profile }) {
  const year = await getCurrentYear();
  return (
    <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)]/50">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-3">
              <PrLogo />
              <div>
                <p className="font-display text-base font-bold text-[var(--text-primary)]">
                  {profile.full_name}
                </p>
                <p className="text-xs text-[var(--text-muted)]">
                  {profile.identity_title} · {profile.location}
                </p>
              </div>
            </div>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[var(--text-secondary)]">
              {profile.bio}
            </p>
          </div>

          <div>
            <h3 className="font-mono text-xs uppercase tracking-[0.18em] text-[var(--accent-cyan)]">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[var(--text-secondary)]">
              <li><Link href="/about" className="hover:text-[var(--text-primary)]">About &amp; Education</Link></li>
              <li><Link href="/projects" className="hover:text-[var(--text-primary)]">Project Case Studies</Link></li>
              <li><Link href="/blog" className="hover:text-[var(--text-primary)]">Engineering Log</Link></li>
              <li><Link href="/diary" className="hover:text-[var(--text-primary)]">Personal Chronicle</Link></li>
              <li><Link href="/contact" className="hover:text-[var(--text-primary)]">Contact</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-mono text-xs uppercase tracking-[0.18em] text-[var(--accent-orange)]">
              Connect
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[var(--text-secondary)]">
              <li>
                <a
                  href={`mailto:${profile.email}`}
                  className="inline-flex items-center gap-2 hover:text-[var(--text-primary)]"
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
                    className="inline-flex items-center gap-2 hover:text-[var(--text-primary)]"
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
                    className="inline-flex items-center gap-2 hover:text-[var(--text-primary)]"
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
                    className="inline-flex items-center gap-2 hover:text-[var(--text-primary)]"
                  >
                    <Code2 className="h-4 w-4" /> LeetCode
                  </a>
                </li>
              )}
              <li>
                <Link
                  href="/rss.xml"
                  className="inline-flex items-center gap-2 hover:text-[var(--text-primary)]"
                >
                  <Rss className="h-4 w-4" /> RSS Feed
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-[var(--border-subtle)] pt-6 text-xs text-[var(--text-muted)] sm:flex-row sm:items-center">
          <p>© {year} {profile.full_name}. Crafted with Next.js, Three.js &amp; Supabase.</p>
          <div className="flex items-center gap-4">
            <span className="font-mono">Press Ctrl+K / ⌘K to navigate</span>
            <Link href="/admin" className="hover:text-[var(--text-primary)]">
              CMS
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
