'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { AlertTriangle, RotateCcw } from 'lucide-react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Application route error:', error);
  }, [error]);

  return (
    <div className="mx-auto flex min-h-[65vh] max-w-xl flex-col items-center justify-center px-4 text-center">
      <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--accent-orange)]/40 bg-[var(--accent-orange-soft)] text-[var(--accent-orange)]">
        <AlertTriangle className="h-7 w-7" />
      </span>
      <h1 className="mt-6 font-display text-3xl font-bold text-[var(--text-primary)]">
        Something interrupted this view
      </h1>
      <p className="mt-3 text-sm text-[var(--text-secondary)]">
        An unexpected error occurred while loading this page. You can retry safely or return home.
      </p>
      <div className="mt-7 flex items-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-cyan)] px-5 py-2.5 text-sm font-semibold text-[#080B16]"
        >
          <RotateCcw className="h-4 w-4" />
          Try Again
        </button>
        <Link
          href="/"
          className="rounded-full border border-[var(--border-subtle)] px-5 py-2.5 text-sm font-medium text-[var(--text-primary)]"
        >
          Back to Universe
        </Link>
      </div>
    </div>
  );
}
