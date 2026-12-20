import React from 'react';

export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="animate-pulse space-y-6">
        <div className="h-4 w-40 rounded-full bg-[var(--bg-elevated)]" />
        <div className="h-12 w-2/3 rounded-2xl bg-[var(--bg-elevated)]" />
        <div className="h-5 w-1/2 rounded-xl bg-[var(--bg-elevated)]" />
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-64 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/50" />
          ))}
        </div>
      </div>
    </div>
  );
}
