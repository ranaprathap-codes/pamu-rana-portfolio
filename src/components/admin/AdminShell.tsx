'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  BookOpen,
  Cpu,
  ExternalLink,
  FolderGit2,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Newspaper,
  User,
} from 'lucide-react';
import { signOutAdmin } from '@/app/admin/actions';
import { PrLogo } from '@/components/layout/PrLogo';
import { BlogManager } from '@/components/admin/BlogManager';
import { DiaryManager } from '@/components/admin/DiaryManager';
import { ProjectManager } from '@/components/admin/ProjectManager';
import { SkillsManager } from '@/components/admin/SkillsManager';
import { MediaManager } from '@/components/admin/MediaManager';
import { ProfileManager } from '@/components/admin/ProfileManager';
import { ModerationManager } from '@/components/admin/ModerationManager';
import type {
  BlogPost,
  ContactMessage,
  DiaryComment,
  DiaryEntry,
  MediaAsset,
  Profile,
  Project,
  Skill,
} from '@/types/database';

type AdminTab =
  | 'dashboard'
  | 'blog'
  | 'diary'
  | 'projects'
  | 'skills'
  | 'media'
  | 'profile'
  | 'moderation';

interface AdminShellProps {
  adminEmail: string;
  profile: Profile;
  projects: Project[];
  skills: Skill[];
  posts: BlogPost[];
  diaryEntries: DiaryEntry[];
  comments: DiaryComment[];
  messages: ContactMessage[];
  mediaAssets: MediaAsset[];
}

export function AdminShell({
  adminEmail,
  profile,
  projects,
  skills,
  posts,
  diaryEntries,
  comments,
  messages,
  mediaAssets,
}: AdminShellProps) {
  const [tab, setTab] = useState<AdminTab>('dashboard');

  const pendingComments = comments.filter((c) => !c.approved).length;
  const unreadMessages = messages.filter((m) => m.status === 'unread').length;
  const publishedPosts = posts.filter((p) => p.published).length;
  const publishedDiary = diaryEntries.filter((d) => d.published).length;
  const publishedProjects = projects.filter((p) => p.published).length;

  const navItems: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }>; badge?: number }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'blog', label: 'Engineering Blog', icon: BookOpen, badge: posts.length },
    { id: 'diary', label: 'Personal Diary', icon: Newspaper, badge: diaryEntries.length },
    { id: 'projects', label: 'Projects', icon: FolderGit2, badge: projects.length },
    { id: 'skills', label: 'Skills', icon: Cpu, badge: skills.length },
    { id: 'media', label: 'Media Manager', icon: ImageIcon, badge: mediaAssets.length },
    { id: 'profile', label: 'Profile', icon: User },
    {
      id: 'moderation',
      label: 'Moderation & Inbox',
      icon: MessageSquare,
      badge: pendingComments + unreadMessages,
    },
  ];

  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      {/* Top CMS Bar */}
      <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-primary)]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <PrLogo />
            <div>
              <p className="font-display text-sm font-bold text-[var(--text-primary)]">
                Private CMS Workspace
              </p>
              <p className="font-mono text-[10px] text-[var(--accent-cyan)]">{adminEmail}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] px-3.5 py-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              View Public Site <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <form action={signOutAdmin}>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-full border border-red-500/30 px-3.5 py-1.5 text-xs text-red-400 hover:bg-red-500/10"
              >
                <LogOut className="h-3.5 w-3.5" /> Sign Out
              </button>
            </form>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Sidebar */}
        <aside className="lg:col-span-3">
          <nav aria-label="CMS modules" className="glass-panel flex flex-wrap gap-1.5 rounded-2xl p-2 lg:flex-col">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`flex items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-left text-xs font-medium transition-colors ${
                    active
                      ? 'bg-[var(--accent-cyan)] font-semibold text-[#080B16]'
                      : 'text-[var(--text-secondary)] hover:bg-white/5 hover:text-[var(--text-primary)]'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </span>
                  {typeof item.badge === 'number' && item.badge > 0 && (
                    <span
                      className={`rounded-full px-2 py-0.5 font-mono text-[10px] ${
                        active
                          ? 'bg-[#080B16]/20 text-[#080B16]'
                          : 'bg-white/10 text-[var(--text-secondary)]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Active Module Content */}
        <div className="lg:col-span-9">
          {tab === 'dashboard' && (
            <div className="space-y-8">
              <div>
                <h1 className="font-display text-3xl font-bold text-[var(--text-primary)]">
                  Digital Universe Telemetry
                </h1>
                <p className="mt-1 text-sm text-[var(--text-muted)]">
                  Live database counts directly from Supabase PostgreSQL.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div className="glass-panel rounded-2xl p-5">
                  <p className="font-mono text-xs uppercase text-[var(--accent-cyan)]">Blog Articles</p>
                  <p className="mt-2 font-display text-3xl font-bold text-[var(--text-primary)]">
                    {posts.length}
                  </p>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">
                    {publishedPosts} published · {posts.length - publishedPosts} drafts
                  </p>
                </div>

                <div className="glass-panel rounded-2xl p-5">
                  <p className="font-mono text-xs uppercase text-[var(--accent-orange)]">
                    Diary Entries
                  </p>
                  <p className="mt-2 font-display text-3xl font-bold text-[var(--text-primary)]">
                    {diaryEntries.length}
                  </p>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">
                    {publishedDiary} published · {diaryEntries.length - publishedDiary} drafts
                  </p>
                </div>

                <div className="glass-panel rounded-2xl p-5">
                  <p className="font-mono text-xs uppercase text-[var(--accent-cyan)]">
                    Project Case Studies
                  </p>
                  <p className="mt-2 font-display text-3xl font-bold text-[var(--text-primary)]">
                    {projects.length}
                  </p>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">
                    {publishedProjects} published
                  </p>
                </div>

                <div className="glass-panel rounded-2xl p-5">
                  <p className="font-mono text-xs uppercase text-[var(--accent-cyan)]">Tracked Skills</p>
                  <p className="mt-2 font-display text-3xl font-bold text-[var(--text-primary)]">
                    {skills.length}
                  </p>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">Active matrix nodes</p>
                </div>

                <div className="glass-panel rounded-2xl p-5">
                  <p className="font-mono text-xs uppercase text-[var(--accent-orange)]">
                    Pending Comments
                  </p>
                  <p className="mt-2 font-display text-3xl font-bold text-[var(--text-primary)]">
                    {pendingComments}
                  </p>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">
                    {comments.length} total visitor notes
                  </p>
                </div>

                <div className="glass-panel rounded-2xl p-5">
                  <p className="font-mono text-xs uppercase text-[var(--accent-orange)]">
                    Unread Messages
                  </p>
                  <p className="mt-2 font-display text-3xl font-bold text-[var(--text-primary)]">
                    {unreadMessages}
                  </p>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">
                    {mediaAssets.length} media assets stored
                  </p>
                </div>
              </div>
            </div>
          )}

          {tab === 'blog' && <BlogManager initialPosts={posts} />}
          {tab === 'diary' && <DiaryManager initialEntries={diaryEntries} />}
          {tab === 'projects' && <ProjectManager initialProjects={projects} />}
          {tab === 'skills' && <SkillsManager initialSkills={skills} />}
          {tab === 'media' && <MediaManager initialAssets={mediaAssets} />}
          {tab === 'profile' && <ProfileManager initialProfile={profile} />}
          {tab === 'moderation' && (
            <ModerationManager comments={comments} messages={messages} />
          )}
        </div>
      </div>
    </div>
  );
}
