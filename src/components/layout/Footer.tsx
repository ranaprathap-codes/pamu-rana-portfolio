import React, { Suspense } from 'react';
import { cacheLife } from 'next/cache';
import { FooterClient } from '@/components/layout/FooterClient';
import type { Profile } from '@/types/database';

async function getCurrentYear() {
  'use cache';
  cacheLife('days');
  return new Date().getFullYear();
}

export async function Footer({ profile }: { profile: Profile }) {
  const year = await getCurrentYear();
  return (
    <Suspense fallback={<div className="h-48 border-t border-[var(--border-subtle)]" />}>
      <FooterClient profile={profile} year={year} />
    </Suspense>
  );
}
