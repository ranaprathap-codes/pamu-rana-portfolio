import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, Calendar, MessageSquare } from 'lucide-react';
import { getDiaryEntryContext, getPublishedDiaryEntries } from '@/lib/data';

export async function generateStaticParams() {
  const { entries } = await getPublishedDiaryEntries({ limit: 50 });
  return entries.map((e) => ({ slug: e.slug }));
}
import { formatDate } from '@/lib/utils';
import { MarkdownArticle } from '@/components/content/MarkdownArticle';
import { DiaryCommentForm } from '@/components/diary/DiaryCommentForm';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { entry } = await getDiaryEntryContext(slug);
  if (!entry) return { title: 'Chronicle Entry Not Found' };

  return {
    title: `${entry.title} — The Rana Chronicle`,
    description: entry.excerpt || entry.content.slice(0, 150),
  };
}

export default async function DiaryEntryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { entry, prevEntry, nextEntry, related, comments } = await getDiaryEntryContext(slug);

  if (!entry) {
    notFound();
  }

  return (
    <div className="newsprint-surface min-h-[85vh]">
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="flex items-center justify-between border-b-2 border-[var(--paper-ink)] pb-4 font-mono text-xs uppercase tracking-widest text-[var(--paper-muted)]">
          <Link href="/diary" className="inline-flex items-center gap-2 text-[var(--paper-ink)] hover:text-[var(--paper-accent)]">
            <ArrowLeft className="h-3.5 w-3.5" />
            The Rana Chronicle
          </Link>
          <span>Personal Dispatch</span>
        </div>

        <article className="mt-8">
          <header className="border-b border-[var(--paper-rule)] pb-6">
            <div className="flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-wider text-[var(--paper-muted)]">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-[var(--paper-accent)]" />
                {formatDate(entry.entry_date, 'editorial')}
              </span>
              {entry.mood && <span>· Mood: {entry.mood}</span>}
            </div>

            <h1 className="mt-4 font-editorial text-4xl font-black leading-tight text-[var(--paper-ink)] sm:text-6xl">
              {entry.title}
            </h1>

            {entry.excerpt && (
              <p className="mt-4 font-newspaper text-xl italic leading-relaxed text-[var(--paper-muted)]">
                {entry.excerpt}
              </p>
            )}
          </header>

          {entry.cover_image && (
            <figure className="my-8 border border-[var(--paper-ink)] p-2 bg-[var(--paper-surface)]">
              <div className="relative aspect-video w-full overflow-hidden">
                <Image
                  src={entry.cover_image}
                  alt={entry.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 800px"
                  className="object-cover"
                  priority
                />
              </div>
            </figure>
          )}

          <div className="mt-8 newsprint-dropcap">
            <MarkdownArticle content={entry.content} variant="editorial" />
          </div>

          {entry.images.length > 0 && (
            <section className="mt-10 grid gap-4 sm:grid-cols-2">
              {entry.images.map((img, i) => (
                <div key={`${img}-${i}`} className="relative aspect-[4/3] border border-[var(--paper-rule)]">
                  <Image
                    src={img}
                    alt={`${entry.title} photograph ${i + 1}`}
                    fill
                    sizes="(max-width: 768px) 100vw, 400px"
                    className="object-cover"
                  />
                </div>
              ))}
            </section>
          )}

          {entry.tags.length > 0 && (
            <div className="mt-8 flex flex-wrap gap-2 border-t border-[var(--paper-rule)] pt-4">
              {entry.tags.map((tag) => (
                <Link
                  key={tag}
                  href={`/diary?tag=${encodeURIComponent(tag)}`}
                  className="border border-[var(--paper-rule)] px-2.5 py-0.5 font-mono text-[11px] uppercase text-[var(--paper-muted)] hover:border-[var(--paper-ink)] hover:text-[var(--paper-ink)]"
                >
                  #{tag}
                </Link>
              ))}
            </div>
          )}
        </article>

        {/* Previous / Next Entry Navigation */}
        {(prevEntry || nextEntry) && (
          <nav
            aria-label="Previous and next chronicle entries"
            className="mt-10 grid gap-4 border-y-2 border-[var(--paper-ink)] py-6 sm:grid-cols-2"
          >
            <div>
              {prevEntry && (
                <Link href={`/diary/${prevEntry.slug}`} className="group block">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--paper-muted)]">
                    ← Earlier Edition
                  </span>
                  <p className="mt-1 font-editorial text-lg font-bold text-[var(--paper-ink)] group-hover:text-[var(--paper-accent)]">
                    {prevEntry.title}
                  </p>
                </Link>
              )}
            </div>
            <div className="sm:text-right">
              {nextEntry && (
                <Link href={`/diary/${nextEntry.slug}`} className="group block">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--paper-muted)]">
                    Newer Edition →
                  </span>
                  <p className="mt-1 font-editorial text-lg font-bold text-[var(--paper-ink)] group-hover:text-[var(--paper-accent)]">
                    {nextEntry.title}
                  </p>
                </Link>
              )}
            </div>
          </nav>
        )}

        {/* Related Memories */}
        {related.length > 0 && (
          <section className="mt-10">
            <h2 className="font-mono text-xs uppercase tracking-[0.22em] text-[var(--paper-muted)]">
              More From The Archive
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              {related.map((item) => (
                <Link
                  key={item.id}
                  href={`/diary/${item.slug}`}
                  className="border border-[var(--paper-rule)] bg-[var(--paper-surface)] p-4 hover:border-[var(--paper-accent)]"
                >
                  <p className="font-mono text-[10px] text-[var(--paper-muted)]">
                    {formatDate(item.entry_date)}
                  </p>
                  <p className="mt-2 font-editorial text-base font-bold text-[var(--paper-ink)]">
                    {item.title}
                  </p>
                  <span className="mt-2 inline-flex items-center gap-1 font-mono text-[10px] text-[var(--paper-accent)]">
                    Read <ArrowRight className="h-3 w-3" />
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Visitor Comments (Approved Only) + Submission Form */}
        <section className="mt-12 space-y-6">
          <div className="border-t border-[var(--paper-rule)] pt-8">
            <h2 className="flex items-center gap-2 font-editorial text-2xl font-bold text-[var(--paper-ink)]">
              <MessageSquare className="h-5 w-5 text-[var(--paper-accent)]" />
              Reader Letters ({comments.length})
            </h2>

            {comments.length === 0 ? (
              <p className="mt-3 font-newspaper text-base italic text-[var(--paper-muted)]">
                No published letters on this edition yet.
              </p>
            ) : (
              <div className="mt-4 space-y-4">
                {comments.map((c) => (
                  <div
                    key={c.id}
                    className="border border-[var(--paper-rule)] bg-[var(--paper-surface)] p-5"
                  >
                    <div className="flex items-center justify-between font-mono text-xs text-[var(--paper-muted)]">
                      <span className="font-bold text-[var(--paper-ink)]">{c.author_name}</span>
                      <span>{formatDate(c.created_at)}</span>
                    </div>
                    <p className="mt-2 font-newspaper text-base leading-relaxed text-[var(--paper-ink)]/90">
                      {c.content}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <DiaryCommentForm diaryEntryId={entry.id} />
        </section>
      </div>
    </div>
  );
}
