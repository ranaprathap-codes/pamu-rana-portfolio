'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Calendar,
  Clock,
  Code2,
  Cpu,
  GraduationCap,
  Layers,
  Mail,
  Newspaper,
  Send,
  Sparkles,
} from 'lucide-react';
import { GithubIcon, LinkedinIcon } from '@/components/ui/SocialIcons';
import { HeroExperience } from '@/components/three/HeroExperience';
import { SkillsConstellation } from '@/components/three/SkillsConstellation';
import { TiltCard } from '@/components/ui/TiltCard';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { formatDate } from '@/lib/utils';
import type { BlogPost, DiaryEntry, Profile, Project, Skill } from '@/types/database';

gsap.registerPlugin(ScrollTrigger);

interface HomeExperienceProps {
  profile: Profile;
  projects: Project[];
  skills: Skill[];
  posts: BlogPost[];
  diaryEntries: DiaryEntry[];
}

export function HomeExperience({
  profile,
  projects,
  skills,
  posts,
  diaryEntries,
}: HomeExperienceProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !containerRef.current) return;

    const ctx = gsap.context(() => {
      const sections = gsap.utils.toArray<HTMLElement>('.story-reveal');
      sections.forEach((section) => {
        gsap.fromTo(
          section,
          { opacity: 0, y: 28 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: section,
              start: 'top 84%',
              once: true,
            },
          }
        );
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  const statusLabel = (status: Project['status']) => {
    switch (status) {
      case 'in_development':
        return { text: 'In Development', color: 'text-[var(--accent-orange)] border-[var(--accent-orange)]/40 bg-[var(--accent-orange-soft)]' };
      case 'completed':
        return { text: 'Completed', color: 'text-[var(--accent-cyan)] border-[var(--accent-cyan)]/40 bg-[var(--accent-cyan-soft)]' };
      case 'research':
        return { text: 'Research', color: 'text-emerald-400 border-emerald-400/40 bg-emerald-500/10' };
      default:
        return { text: 'Archived', color: 'text-[var(--text-muted)] border-[var(--border-subtle)] bg-white/5' };
    }
  };

  return (
    <div ref={containerRef} className="relative">
      {/* 1. Cinematic 3D Hero */}
      <HeroExperience profile={profile} />

      {/* 2. About & Education Narrative */}
      <section id="about" className="story-reveal mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-[var(--accent-cyan)]">
              01 // Identity &amp; Trajectory
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
              Grounded in Core CS. Building for the Real World.
            </h2>
            <p className="mt-5 text-base leading-relaxed text-[var(--text-secondary)]">
              {profile.bio}
            </p>

            <div className="mt-6 flex flex-wrap gap-2">
              {profile.interests.map((interest) => (
                <span
                  key={interest}
                  className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 px-3 py-1 font-mono text-xs text-[var(--text-secondary)]"
                >
                  {interest}
                </span>
              ))}
            </div>

            <div className="mt-8">
              <MagneticButton>
                <Link
                  href="/about"
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--accent-cyan-soft)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-cyan)] transition-colors hover:bg-[var(--accent-cyan)] hover:text-[#080B16]"
                >
                  <span>Full Academic &amp; Engineering Story</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </MagneticButton>
            </div>
          </div>

          <div className="space-y-4 lg:col-span-7">
            {profile.education.map((edu, idx) => (
              <TiltCard
                key={`${edu.degree}-${idx}`}
                maxTilt={4}
                className="glass-panel rounded-2xl p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-3.5">
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--border-strong)] bg-[var(--accent-cyan-soft)] text-[var(--accent-cyan)]">
                      <GraduationCap className="h-5 w-5" />
                    </span>
                    <div>
                      <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
                        {edu.degree}
                      </h3>
                      <p className="text-sm text-[var(--text-secondary)]">{edu.institution}</p>
                    </div>
                  </div>
                  <span className="rounded-full border border-[var(--border-subtle)] px-3 py-1 font-mono text-[11px] text-[var(--accent-orange)]">
                    {edu.status}
                  </span>
                </div>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3 text-xs text-[var(--text-muted)]">
                  <span>{edu.period}</span>
                  <span className="font-medium text-[var(--text-secondary)]">{edu.highlight}</span>
                </div>
              </TiltCard>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Featured Projects — Product Case Studies */}
      <section id="projects" className="story-reveal border-y border-[var(--border-subtle)] bg-[var(--bg-secondary)]/40 py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.22em] text-[var(--accent-orange)]">
                02 // Selected Case Studies
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
                Featured Engineering Products
              </h2>
            </div>
            <Link
              href="/projects"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent-cyan)] hover:underline"
            >
              <span>View all case studies</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-8 lg:grid-cols-2">
            {projects.slice(0, 4).map((project, index) => {
              const badge = statusLabel(project.status);
              return (
                <TiltCard
                  key={project.id}
                  maxTilt={5}
                  className="glass-panel glass-panel-hover flex flex-col justify-between rounded-3xl p-6 sm:p-8"
                >
                  <div>
                    {/* Visual Case Study Header */}
                    <div className="relative mb-6 h-52 overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-gradient-to-br from-[var(--showcase-from)] via-[var(--showcase-via)] to-[var(--showcase-to)]">
                      {project.cover_image ? (
                        <Image
                          src={project.cover_image}
                          alt={project.title}
                          fill
                          sizes="(max-width: 1024px) 100vw, 50vw"
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col justify-between p-5">
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-xs uppercase tracking-widest text-[var(--accent-cyan)]">
                              Case Study 0{index + 1}
                            </span>
                            <Layers className="h-5 w-5 text-[var(--accent-orange)]" />
                          </div>
                          <div>
                            <p className="font-display text-3xl font-bold tracking-tight text-[#E9F4FF]">
                              {project.title}
                            </p>
                            <p className="mt-1 line-clamp-1 font-mono text-xs text-[#A4BDD8]">
                              {project.tech_stack.join(' · ')}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-display text-2xl font-bold text-[var(--text-primary)]">
                        {project.title}
                      </h3>
                      <span className={`rounded-full border px-3 py-1 font-mono text-[11px] ${badge.color}`}>
                        {badge.text}
                      </span>
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                      {project.summary}
                    </p>

                    {project.architecture && (
                      <div className="mt-4 rounded-xl border border-[var(--border-subtle)] bg-black/15 p-3.5">
                        <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--accent-cyan)]">
                          Architecture Snapshot
                        </p>
                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--text-muted)]">
                          {project.architecture}
                        </p>
                      </div>
                    )}

                    <div className="mt-5 flex flex-wrap gap-2">
                      {project.tech_stack.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-md border border-[var(--border-subtle)] px-2.5 py-1 font-mono text-[11px] text-[var(--text-secondary)]"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-5">
                    <Link
                      href={`/projects/${project.slug}`}
                      className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--accent-cyan)] hover:underline"
                    >
                      <span>Read Full Case Study</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>

                    <div className="flex items-center gap-3">
                      {project.github_url && (
                        <a
                          href={project.github_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                        >
                          <GithubIcon className="h-3.5 w-3.5" /> Source
                        </a>
                      )}
                      {project.live_url && (
                        <a
                          href={project.live_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs text-[var(--accent-orange)] hover:underline"
                        >
                          Live <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </TiltCard>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Interactive Skills Visualization */}
      <section id="skills" className="story-reveal mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <div className="mb-10 max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-[var(--accent-cyan)]">
            03 // Technical Matrix
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
            Interactive Skills Constellation
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            Filter across languages, web frameworks, relational databases, cloud infrastructure, and core CS foundations.
          </p>
        </div>

        <SkillsConstellation skills={skills} />
      </section>

      {/* 5. Latest Engineering Log */}
      <section id="blog" className="story-reveal border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)]/30 py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.22em] text-[var(--accent-cyan)]">
                04 // The Engineering Log
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
                Latest Technical Articles
              </h2>
            </div>
            <Link
              href="/blog"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent-cyan)] hover:underline"
            >
              <span>Browse all articles</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {posts.slice(0, 3).map((post) => (
              <Link
                key={post.id}
                href={`/blog/${post.slug}`}
                className="glass-panel glass-panel-hover group flex flex-col justify-between rounded-2xl p-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="rounded-full border border-[var(--border-strong)] bg-[var(--accent-cyan-soft)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--accent-cyan)]">
                      {post.category}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--text-muted)]">
                      <Clock className="h-3 w-3" /> {post.reading_time_minutes} min
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-lg font-bold leading-snug text-[var(--text-primary)] group-hover:text-[var(--accent-cyan)] transition-colors">
                    {post.title}
                  </h3>
                  <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {post.excerpt}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-[var(--border-subtle)] pt-4 text-xs text-[var(--text-muted)]">
                  <span>{formatDate(post.published_at || post.created_at)}</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-orange)]">
                    Read <BookOpen className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Selected Diary Entries — Vintage Editorial Newspaper Preview */}
      <section id="diary" className="story-reveal newsprint-surface border-y border-[var(--paper-rule)] py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="border-b-2 border-[var(--paper-ink)] pb-6">
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-[var(--paper-muted)]">
              <span>Vol. I · Personal Chronicle</span>
              <span>Hyderabad Edition</span>
            </div>
            <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
              <h2 className="font-editorial text-4xl font-bold tracking-tight text-[var(--paper-ink)] sm:text-5xl">
                The Rana Chronicle
              </h2>
              <Link
                href="/diary"
                className="inline-flex items-center gap-1.5 border-b border-[var(--paper-accent)] pb-0.5 font-newspaper text-sm font-semibold italic text-[var(--paper-accent)] hover:opacity-80"
              >
                <span>Open Full Newspaper Archive</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="mt-10 grid gap-8 md:grid-cols-2">
            {diaryEntries.slice(0, 2).map((entry) => (
              <Link
                key={entry.id}
                href={`/diary/${entry.slug}`}
                className="group border border-[var(--paper-rule)] bg-[var(--paper-surface)] p-6 sm:p-8 transition-colors hover:border-[var(--paper-accent)]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--paper-rule)] pb-3 font-mono text-[11px] uppercase tracking-widest text-[var(--paper-muted)]">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5" />
                    {formatDate(entry.entry_date, 'editorial')}
                  </span>
                  {entry.mood && <span>Mood: {entry.mood}</span>}
                </div>

                <h3 className="mt-5 font-editorial text-2xl font-bold leading-snug text-[var(--paper-ink)] group-hover:text-[var(--paper-accent)] transition-colors">
                  {entry.title}
                </h3>

                <p className="newsprint-dropcap mt-4 font-newspaper text-base leading-relaxed text-[var(--paper-ink)]/85">
                  {entry.excerpt || entry.content.slice(0, 240)}
                </p>

                <div className="mt-6 flex items-center justify-between border-t border-[var(--paper-rule)] pt-4 font-mono text-xs text-[var(--paper-muted)]">
                  <span className="inline-flex items-center gap-1.5">
                    <Newspaper className="h-3.5 w-3.5 text-[var(--paper-accent)]" />
                    Personal Dispatch
                  </span>
                  <span className="font-semibold text-[var(--paper-accent)]">Continue Reading →</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Contact Gateway */}
      <section id="contact" className="story-reveal mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <div className="glass-panel relative overflow-hidden rounded-3xl p-8 sm:p-12 lg:p-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[var(--accent-cyan)]/15 blur-[90px]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-[var(--accent-orange)]/15 blur-[90px]"
          />

          <div className="relative grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.22em] text-[var(--accent-orange)]">
                <Sparkles className="h-3.5 w-3.5" /> 05 // Open Collaboration
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-5xl">
                Let&apos;s Build Something Meaningful.
              </h2>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-[var(--text-secondary)]">
                Open to software engineering internships, collaborative builds, AI &amp; cloud product discussions, and thoughtful technical conversations.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <MagneticButton>
                  <Link
                    href="/contact"
                    className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-orange)] px-6 py-3 text-sm font-semibold text-white shadow-[0_0_28px_var(--accent-orange-soft)] transition-transform hover:scale-[1.02]"
                  >
                    <Send className="h-4 w-4" />
                    <span>Send a Message</span>
                  </Link>
                </MagneticButton>
                <a
                  href={`mailto:${profile.email}`}
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] px-5 py-3 text-sm font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)]"
                >
                  <Mail className="h-4 w-4 text-[var(--accent-cyan)]" />
                  <span>{profile.email}</span>
                </a>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:col-span-5">
              {profile.github_url && (
                <a
                  href={profile.github_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="glass-panel glass-panel-hover flex items-center gap-3 rounded-2xl p-4"
                >
                  <GithubIcon className="h-5 w-5 text-[var(--accent-cyan)]" />
                  <div>
                    <p className="font-display text-sm font-semibold text-[var(--text-primary)]">GitHub</p>
                    <p className="text-xs text-[var(--text-muted)]">@ranaprathap-codes</p>
                  </div>
                </a>
              )}
              {profile.linkedin_url && (
                <a
                  href={profile.linkedin_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="glass-panel glass-panel-hover flex items-center gap-3 rounded-2xl p-4"
                >
                  <LinkedinIcon className="h-5 w-5 text-[var(--accent-cyan)]" />
                  <div>
                    <p className="font-display text-sm font-semibold text-[var(--text-primary)]">LinkedIn</p>
                    <p className="text-xs text-[var(--text-muted)]">Pamu Rana Prathap</p>
                  </div>
                </a>
              )}
              {profile.leetcode_url && (
                <a
                  href={profile.leetcode_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="glass-panel glass-panel-hover flex items-center gap-3 rounded-2xl p-4"
                >
                  <Code2 className="h-5 w-5 text-[var(--accent-orange)]" />
                  <div>
                    <p className="font-display text-sm font-semibold text-[var(--text-primary)]">LeetCode</p>
                    <p className="text-xs text-[var(--text-muted)]">Pamu_Ranaprathap</p>
                  </div>
                </a>
              )}
              <div className="glass-panel flex items-center gap-3 rounded-2xl p-4">
                <Cpu className="h-5 w-5 text-[var(--accent-orange)]" />
                <div>
                  <p className="font-display text-sm font-semibold text-[var(--text-primary)]">Location</p>
                  <p className="text-xs text-[var(--text-muted)]">{profile.location}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
