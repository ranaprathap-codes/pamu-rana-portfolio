import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Calendar, Clock, ListTree, Tag } from 'lucide-react';
import { getBlogPostBySlug, getPublishedBlogPosts, getRelatedBlogPosts } from '@/lib/data';

export async function generateStaticParams() {
  const { posts } = await getPublishedBlogPosts({ pageSize: 50 });
  return posts.map((p) => ({ slug: p.slug }));
}
import { extractMarkdownHeadings, formatDate } from '@/lib/utils';
import { MarkdownArticle } from '@/components/content/MarkdownArticle';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);
  if (!post) return { title: 'Article Not Found' };

  return {
    title: post.title,
    description: post.excerpt,
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: 'article',
      publishedTime: post.published_at || post.created_at,
      tags: post.tags,
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const [headings, related] = await Promise.all([
    Promise.resolve(extractMarkdownHeadings(post.content)),
    getRelatedBlogPosts(post, 3),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
      <Link
        href="/blog"
        className="inline-flex items-center gap-2 text-sm text-[var(--text-secondary)] hover:text-[var(--accent-cyan)]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Engineering Log
      </Link>

      <div className="mt-8 grid gap-10 lg:grid-cols-12">
        {/* Main Article */}
        <article className="lg:col-span-8">
          <header className="border-b border-[var(--border-subtle)] pb-8">
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span className="rounded-full border border-[var(--border-strong)] bg-[var(--accent-cyan-soft)] px-3 py-1 font-mono text-[var(--accent-cyan)]">
                {post.category}
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono text-[var(--text-muted)]">
                <Calendar className="h-3.5 w-3.5" />
                {formatDate(post.published_at || post.created_at)}
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono text-[var(--text-muted)]">
                <Clock className="h-3.5 w-3.5" />
                {post.reading_time_minutes} min read
              </span>
            </div>

            <h1 className="mt-5 font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-5xl sm:leading-[1.12]">
              {post.title}
            </h1>

            <p className="mt-4 text-lg leading-relaxed text-[var(--text-secondary)]">
              {post.excerpt}
            </p>

            {post.tags.length > 0 && (
              <div className="mt-5 flex flex-wrap items-center gap-2">
                <Tag className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                {post.tags.map((tag) => (
                  <Link
                    key={tag}
                    href={`/blog?tag=${encodeURIComponent(tag)}`}
                    className="rounded-md border border-[var(--border-subtle)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--text-secondary)] hover:border-[var(--accent-cyan)]"
                  >
                    #{tag}
                  </Link>
                ))}
              </div>
            )}
          </header>

          {post.cover_image && (
            <div className="relative mt-8 aspect-video overflow-hidden rounded-3xl border border-[var(--border-subtle)]">
              <Image
                src={post.cover_image}
                alt={post.title}
                fill
                sizes="(max-width: 1024px) 100vw, 760px"
                className="object-cover"
                priority
              />
            </div>
          )}

          <div className="mt-8">
            <MarkdownArticle content={post.content} variant="engineering" />
          </div>
        </article>

        {/* Sidebar: Table of Contents & Related */}
        <aside className="space-y-6 lg:col-span-4">
          {headings.length > 0 && (
            <div className="glass-panel sticky top-24 rounded-3xl p-6">
              <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[var(--accent-cyan)]">
                <ListTree className="h-4 w-4" />
                <span>Table of Contents</span>
              </div>
              <nav aria-label="Article table of contents" className="mt-4 space-y-2">
                {headings.map((heading) => (
                  <a
                    key={heading.id}
                    href={`#${heading.id}`}
                    className={`block text-sm transition-colors hover:text-[var(--accent-cyan)] ${
                      heading.level === 3
                        ? 'pl-4 text-xs text-[var(--text-muted)]'
                        : 'font-medium text-[var(--text-secondary)]'
                    }`}
                  >
                    {heading.text}
                  </a>
                ))}
              </nav>
            </div>
          )}

          {related.length > 0 && (
            <div className="glass-panel rounded-3xl p-6">
              <p className="font-mono text-xs uppercase tracking-widest text-[var(--accent-orange)]">
                Related Engineering Notes
              </p>
              <div className="mt-4 space-y-4">
                {related.map((item) => (
                  <Link
                    key={item.id}
                    href={`/blog/${item.slug}`}
                    className="block rounded-2xl border border-[var(--border-subtle)] p-4 transition-colors hover:border-[var(--border-strong)]"
                  >
                    <p className="font-mono text-[10px] uppercase text-[var(--accent-cyan)]">
                      {item.category}
                    </p>
                    <h3 className="mt-1 font-display text-sm font-semibold text-[var(--text-primary)]">
                      {item.title}
                    </h3>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
