import React from 'react';
import { cacheLife } from 'next/cache';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { codeToHtml } from 'shiki';
import { slugify } from '@/lib/utils';

function extractText(node: React.ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(extractText).join('');
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) {
    return extractText(node.props.children);
  }
  return '';
}

async function highlightCode(code: string, lang: string): Promise<string | null> {
  'use cache';
  cacheLife('max');
  try {
    return await codeToHtml(code, {
      lang: lang || 'text',
      theme: 'tokyo-night',
    });
  } catch {
    return null;
  }
}

async function ShikiCodeBlock({
  code,
  lang,
}: {
  code: string;
  lang: string;
}) {
  const html = await highlightCode(code, lang);

  if (html) {
    return (
      <div
        className="my-5 overflow-hidden rounded-xl border border-[var(--border-subtle)] text-sm [&>pre]:m-0 [&>pre]:overflow-x-auto [&>pre]:p-4"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  return (
    <pre className="my-5 overflow-x-auto rounded-xl border border-[var(--border-subtle)] bg-[#0f172a] p-4 font-mono text-sm text-[#E9F4FF]">
      <code>{code}</code>
    </pre>
  );
}

export async function MarkdownArticle({
  content,
  variant = 'engineering',
}: {
  content: string;
  variant?: 'engineering' | 'editorial';
}) {
  const isEditorial = variant === 'editorial';

  return (
    <div
      className={
        isEditorial
          ? 'font-newspaper text-lg leading-[1.85] text-[var(--paper-ink)]/90 space-y-5'
          : 'prose-engineering text-base leading-relaxed text-[var(--text-secondary)] space-y-5'
      }
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h2: ({ children }) => {
            const text = extractText(children);
            const id = slugify(text);
            return (
              <h2
                id={id}
                className={
                  isEditorial
                    ? 'mt-10 mb-4 border-b border-[var(--paper-rule)] pb-2 font-editorial text-2xl font-bold text-[var(--paper-ink)]'
                    : 'mt-10 mb-4 font-display text-2xl font-bold text-[var(--text-primary)]'
                }
              >
                {children}
              </h2>
            );
          },
          h3: ({ children }) => {
            const text = extractText(children);
            const id = slugify(text);
            return (
              <h3
                id={id}
                className={
                  isEditorial
                    ? 'mt-8 mb-3 font-editorial text-xl font-bold text-[var(--paper-ink)]'
                    : 'mt-8 mb-3 font-display text-xl font-semibold text-[var(--text-primary)]'
                }
              >
                {children}
              </h3>
            );
          },
          p: ({ children }) => <p className="leading-relaxed">{children}</p>,
          ul: ({ children }) => <ul className="list-disc space-y-2 pl-6">{children}</ul>,
          ol: ({ children }) => <ol className="list-decimal space-y-2 pl-6">{children}</ol>,
          blockquote: ({ children }) => (
            <blockquote
              className={
                isEditorial
                  ? 'my-6 border-l-2 border-[var(--paper-accent)] pl-5 italic text-[var(--paper-muted)]'
                  : 'my-6 rounded-r-xl border-l-2 border-[var(--accent-cyan)] bg-[var(--accent-cyan-soft)] px-5 py-3 text-[var(--text-primary)]'
              }
            >
              {children}
            </blockquote>
          ),
          a: ({ href, children }) => {
            const safeHref = href && /^(https?:|mailto:|\/)/i.test(href) ? href : '#';
            const external = safeHref.startsWith('http');
            return (
              <a
                href={safeHref}
                target={external ? '_blank' : undefined}
                rel={external ? 'noopener noreferrer' : undefined}
                className={
                  isEditorial
                    ? 'underline decoration-[var(--paper-accent)] underline-offset-4 hover:text-[var(--paper-accent)]'
                    : 'font-medium text-[var(--accent-cyan)] underline decoration-[var(--accent-cyan)]/40 underline-offset-4 hover:decoration-[var(--accent-cyan)]'
                }
              >
                {children}
              </a>
            );
          },
          code: ({ className, children }) => {
            const match = /language-(\w+)/.exec(className || '');
            const text = String(children).replace(/\n$/, '');
            const isBlock = Boolean(match) || text.includes('\n');
            if (isBlock) {
              return <ShikiCodeBlock code={text} lang={match?.[1] || 'text'} />;
            }
            return (
              <code className="rounded bg-[var(--accent-cyan-soft)] px-1.5 py-0.5 font-mono text-[0.86em] text-[var(--accent-cyan)]">
                {children}
              </code>
            );
          },
          pre: ({ children }) => <>{children}</>,
          table: ({ children }) => (
            <div className="my-6 overflow-x-auto rounded-xl border border-[var(--border-subtle)]">
              <table className="w-full border-collapse text-left text-sm">{children}</table>
            </div>
          ),
          th: ({ children }) => (
            <th className="border-b border-[var(--border-subtle)] bg-black/15 px-4 py-2.5 font-semibold text-[var(--text-primary)]">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="border-b border-[var(--border-subtle)] px-4 py-2.5">{children}</td>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
