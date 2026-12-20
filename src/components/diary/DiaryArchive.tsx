'use client';

import React, { useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Calendar, Newspaper, Search, Tag } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import type { DiaryEntry } from '@/types/database';

interface DiaryArchiveProps {
  entries: DiaryEntry[];
  allTags: string[];
}

export function DiaryArchive({ entries, allTags }: DiaryArchiveProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const query = searchParams.get('q') || '';
  const activeTag = searchParams.get('tag') || '';

  const updateParams = (updates: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([k, v]) => {
      if (!v) params.delete(k);
      else params.set(k, v);
    });
    const qs = params.toString();
    router.push(qs ? `/diary?${qs}` : '/diary', { scroll: false });
  };

  const filtered = useMemo(() => {
    return entries.filter((e) => {
      if (activeTag && !e.tags.includes(activeTag)) return false;
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        return (
          e.title.toLowerCase().includes(q) ||
          e.excerpt.toLowerCase().includes(q) ||
          e.content.toLowerCase().includes(q) ||
          e.tags.some((t) => t.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [activeTag, entries, query]);

  const leadStory = filtered[0] ?? null;
  const secondaryStories = filtered.slice(1);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      {/* Vintage Masthead */}
      <header className="border-y-4 border-double border-[var(--paper-ink)] py-6 text-center">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--paper-rule)] pb-3 font-mono text-[11px] uppercase tracking-[0.22em] text-[var(--paper-muted)]">
          <span>Hyderabad · India</span>
          <span>Personal Diary &amp; Reflections</span>
          <span>{entries.length} Published Dispatches</span>
        </div>

        <h1 className="mt-5 font-editorial text-5xl font-black tracking-tight text-[var(--paper-ink)] sm:text-7xl">
          The Rana Chronicle
        </h1>

        <p className="mx-auto mt-3 max-w-2xl font-newspaper text-base italic text-[var(--paper-muted)] sm:text-lg">
          &ldquo;Personal experiences, observations, memories, and quiet notes printed apart from the engineering log.&rdquo;
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--paper-rule)] pt-3 font-mono text-[11px] uppercase tracking-widest text-[var(--paper-muted)]">
          <span>Editor: Pamu Rana Prathap</span>
          <span>{formatDate(leadStory?.entry_date || '2026-12-20', 'editorial')}</span>
          <span>Morning &amp; Midnight Editions</span>
        </div>
      </header>

      {/* Archive Search & Tag Bar */}
      <section className="mt-8 border border-[var(--paper-rule)] bg-[var(--paper-surface)] p-4 sm:p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--paper-muted)]" />
            <input
              type="search"
              value={query}
              onChange={(e) => updateParams({ q: e.target.value || null })}
              placeholder="Search chronicle entries, memories, or reflections..."
              className="w-full border border-[var(--paper-rule)] bg-transparent py-2 pr-4 pl-9 font-newspaper text-sm text-[var(--paper-ink)] placeholder:text-[var(--paper-muted)] focus:border-[var(--paper-accent)] focus:outline-none"
              aria-label="Search diary entries"
            />
          </div>
          {(query || activeTag) && (
            <button
              type="button"
              onClick={() => router.push('/diary')}
              className="border border-[var(--paper-ink)] px-3.5 py-2 font-mono text-xs uppercase tracking-wider text-[var(--paper-ink)] hover:bg-[var(--paper-ink)] hover:text-[var(--paper-bg)] transition-colors"
            >
              Clear Archive Filter
            </button>
          )}
        </div>

        {allTags.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[var(--paper-rule)] pt-3">
            <span className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-wider text-[var(--paper-muted)]">
              <Tag className="h-3 w-3" /> Index:
            </span>
            {allTags.map((tag) => {
              const active = activeTag === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => updateParams({ tag: active ? null : tag })}
                  className={`border px-2.5 py-0.5 font-mono text-[11px] transition-colors ${
                    active
                      ? 'border-[var(--paper-accent)] bg-[var(--paper-accent)] text-white'
                      : 'border-[var(--paper-rule)] text-[var(--paper-muted)] hover:border-[var(--paper-ink)] hover:text-[var(--paper-ink)]'
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Newspaper Front Page */}
      {filtered.length === 0 ? (
        <div className="mt-10 border border-[var(--paper-rule)] bg-[var(--paper-surface)] py-20 text-center">
          <Newspaper className="mx-auto h-10 w-10 text-[var(--paper-muted)]" />
          <h2 className="mt-4 font-editorial text-2xl font-bold text-[var(--paper-ink)]">
            No Chronicle Editions Match
          </h2>
          <p className="mt-2 font-newspaper text-base text-[var(--paper-muted)]">
            Adjust your archive filter or check back for new personal dispatches.
          </p>
        </div>
      ) : (
        <div className="mt-10 space-y-12">
          {/* Lead Edition Story */}
          {leadStory && (
            <article className="border-b-2 border-[var(--paper-ink)] pb-10">
              <div className="grid gap-8 lg:grid-cols-12">
                <div className={leadStory.cover_image ? 'lg:col-span-7' : 'lg:col-span-12'}>
                  <div className="flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-widest text-[var(--paper-muted)]">
                    <span className="bg-[var(--paper-accent)] px-2 py-0.5 text-white">Lead Edition</span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {formatDate(leadStory.entry_date, 'editorial')}
                    </span>
                    {leadStory.mood && <span>· Mood: {leadStory.mood}</span>}
                  </div>

                  <Link href={`/diary/${leadStory.slug}`} className="group block">
                    <h2 className="mt-4 font-editorial text-3xl font-black leading-tight text-[var(--paper-ink)] group-hover:text-[var(--paper-accent)] sm:text-5xl">
                      {leadStory.title}
                    </h2>
                  </Link>

                  <p className="newsprint-dropcap mt-5 font-newspaper text-lg leading-relaxed text-[var(--paper-ink)]/90 md:columns-2 md:gap-8">
                    {leadStory.excerpt || leadStory.content.slice(0, 420)}
                  </p>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--paper-rule)] pt-4">
                    <div className="flex flex-wrap gap-2">
                      {leadStory.tags.map((tag) => (
                        <span
                          key={tag}
                          className="border border-[var(--paper-rule)] px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[var(--paper-muted)]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                    <Link
                      href={`/diary/${leadStory.slug}`}
                      className="font-newspaper text-base font-semibold italic text-[var(--paper-accent)] underline underline-offset-4 hover:opacity-80"
                    >
                      Read Full Dispatch →
                    </Link>
                  </div>
                </div>

                {leadStory.cover_image && (
                  <div className="lg:col-span-5">
                    <Link
                      href={`/diary/${leadStory.slug}`}
                      className="relative block aspect-[4/3] overflow-hidden border border-[var(--paper-ink)]"
                    >
                      <Image
                        src={leadStory.cover_image}
                        alt={leadStory.title}
                        fill
                        sizes="(max-width: 1024px) 100vw, 420px"
                        className="object-cover grayscale-[20%] contrast-[1.04]"
                      />
                    </Link>
                  </div>
                )}
              </div>
            </article>
          )}

          {/* Secondary Multi-Column Archive */}
          {secondaryStories.length > 0 && (
            <section>
              <h3 className="border-b border-[var(--paper-rule)] pb-2 font-mono text-xs uppercase tracking-[0.22em] text-[var(--paper-muted)]">
                Chronicle Columns &amp; Past Editions
              </h3>
              <div className="mt-6 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                {secondaryStories.map((entry) => (
                  <article
                    key={entry.id}
                    className="flex flex-col justify-between border border-[var(--paper-rule)] bg-[var(--paper-surface)] p-6"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 border-b border-[var(--paper-rule)] pb-2 font-mono text-[10px] uppercase tracking-wider text-[var(--paper-muted)]">
                        <span>{formatDate(entry.entry_date)}</span>
                        {entry.mood && <span>{entry.mood}</span>}
                      </div>
                      <Link href={`/diary/${entry.slug}`} className="group block">
                        <h4 className="mt-4 font-editorial text-2xl font-bold leading-snug text-[var(--paper-ink)] group-hover:text-[var(--paper-accent)]">
                          {entry.title}
                        </h4>
                      </Link>
                      <p className="mt-3 font-newspaper text-base leading-relaxed text-[var(--paper-ink)]/85">
                        {entry.excerpt || entry.content.slice(0, 180)}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-[var(--paper-rule)] pt-3 font-mono text-xs">
                      <span className="text-[var(--paper-muted)]">
                        {entry.tags[0] ? `#${entry.tags[0]}` : 'Chronicle'}
                      </span>
                      <Link
                        href={`/diary/${entry.slug}`}
                        className="font-semibold text-[var(--paper-accent)] hover:underline"
                      >
                        Open Edition →
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
