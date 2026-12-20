import React from 'react';
import { HomeExperience } from '@/components/home/HomeExperience';
import {
  getProfile,
  getPublishedBlogPosts,
  getPublishedDiaryEntries,
  getPublishedProjects,
  getSkills,
} from '@/lib/data';

export default async function HomePage() {
  const [profile, projects, skills, blogData, diaryData] = await Promise.all([
    getProfile(),
    getPublishedProjects(false),
    getSkills(),
    getPublishedBlogPosts({ pageSize: 3 }),
    getPublishedDiaryEntries({ limit: 2 }),
  ]);

  return (
    <HomeExperience
      profile={profile}
      projects={projects}
      skills={skills}
      posts={blogData.posts}
      diaryEntries={diaryData.entries}
    />
  );
}
