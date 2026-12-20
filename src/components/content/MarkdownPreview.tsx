'use client';

import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

export function MarkdownPreview({ content }: { content: string }) {
  return (
    <div className="prose-engineering space-y-4 text-sm leading-relaxed text-[var(--text-secondary)]">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h2: ({ children }) => (
            <h2 className="mt-6 mb-2 font-display text-xl font-bold text-[var(--text-primary)]">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="mt-5 mb-2 font-display text-lg font-semibold text-[var(--text-primary)]">
              {children}
            </h3>
          ),
          ul: ({ children }) => <ul className="list-disc space-y-1.5 pl-5">{children}</ul>,
          ol: ({ children }) => <ol className="list-decimal space-y-1.5 pl-5">{children}</ol>,
          pre: ({ children }) => (
            <pre className="overflow-x-auto rounded-xl border border-[var(--border-subtle)] bg-[#0f172a] p-3.5 font-mono text-xs text-[#E9F4FF]">
              {children}
            </pre>
          ),
        }}
      >
        {content || '*Nothing written yet...*'}
      </ReactMarkdown>
    </div>
  );
}
