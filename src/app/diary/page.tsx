import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { getPublishedDiaryEntries } from '@/lib/data';
import { DiaryArchive } from '@/components/diary/DiaryArchive';

export const metadata: Metadata = {
  title: 'The Rana Chronicle — Personal Diary',
  description:
    'Vintage editorial personal chronicle of Pamu Rana Prathap — experiences, observations, memories, and reflections.',
};

export default async function DiaryPage() {
  const { entries, allTags } = await getPublishedDiaryEntries();

  return (
    <div className="newsprint-surface min-h-[85vh]">
      <Suspense fallback={<div className="mx-auto max-w-6xl px-4 py-16 text-center font-newspaper">Setting type for The Rana Chronicle...</div>}>
        <DiaryArchive entries={entries} allTags={allTags} />
      </Suspense>
    </div>
  );
}
