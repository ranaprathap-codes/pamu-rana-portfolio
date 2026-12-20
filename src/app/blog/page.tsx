import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { getPublishedBlogPosts } from '@/lib/data';
import { BlogExplorer } from '@/components/blog/BlogExplorer';

export const metadata: Metadata = {
  title: 'Engineering Log',
  description:
    'Technical articles by Pamu Rana Prathap covering Engineering, AI, Cloud Computing, Software Development, Projects, and Problem Solving.',
};

export default async function BlogPage() {
  const { posts, allTags } = await getPublishedBlogPosts({ pageSize: 100 });

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
      <Suspense fallback={<div className="h-96 animate-pulse rounded-3xl bg-[var(--bg-elevated)]/40" />}>
        <BlogExplorer posts={posts} allTags={allTags} />
      </Suspense>
    </div>
  );
}
