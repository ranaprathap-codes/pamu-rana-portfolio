import Link from 'next/link';
import { Compass } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-2xl flex-col items-center justify-center px-4 text-center">
      <p className="font-mono text-xs uppercase tracking-[0.26em] text-[var(--accent-orange)]">
        Error 404 // Uncharted Coordinates
      </p>
      <h1 className="mt-4 font-display text-5xl font-bold tracking-tight text-[var(--text-primary)] sm:text-6xl">
        Page Not Found
      </h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-[var(--text-secondary)]">
        The route, article, or chronicle entry you requested does not exist or has not been published yet.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-cyan)] px-6 py-3 text-sm font-semibold text-[#080B16]"
        >
          <Compass className="h-4 w-4" />
          Return to Universe
        </Link>
        <Link
          href="/blog"
          className="rounded-full border border-[var(--border-subtle)] px-5 py-3 text-sm font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)]"
        >
          Browse Engineering Log
        </Link>
      </div>
    </div>
  );
}
