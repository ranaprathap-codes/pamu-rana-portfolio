import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  Code2,
  Compass,
  GraduationCap,
  Mail,
  MapPin,
} from 'lucide-react';
import { GithubIcon, LinkedinIcon } from '@/components/ui/SocialIcons';
import { getProfile, getSkills } from '@/lib/data';
import { SKILL_CATEGORIES } from '@/lib/validators';
import { PrLogo } from '@/components/layout/PrLogo';

export const metadata: Metadata = {
  title: 'About',
  description:
    'About Pamu Rana Prathap — B.Tech CSE student at CBIT Hyderabad (expected 2029), Diploma in CSE graduate, software engineer in the making.',
};

export default async function AboutPage() {
  const [profile, skills] = await Promise.all([getProfile(), getSkills()]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
      {/* Header & Portrait */}
      <div className="grid items-start gap-10 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className="glass-panel overflow-hidden rounded-3xl p-4">
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-gradient-to-br from-[var(--showcase-from)] via-[var(--showcase-via)] to-[var(--showcase-to)]">
              {profile.avatar_url ? (
                <Image
                  src={profile.avatar_url}
                  alt={profile.full_name}
                  fill
                  sizes="(max-width: 1024px) 100vw, 33vw"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
                  <PrLogo className="h-20 w-20" />
                  <p className="mt-5 font-display text-lg font-bold text-[#E9F4FF]">
                    {profile.full_name}
                  </p>
                  <p className="mt-1 font-mono text-xs uppercase tracking-widest text-[var(--accent-cyan)]">
                    Portrait Slot · Editable via CMS
                  </p>
                </div>
              )}
            </div>

            <div className="mt-4 space-y-2 px-2 pb-2 text-sm">
              <p className="font-display text-lg font-bold text-[var(--text-primary)]">
                {profile.full_name}
              </p>
              <p className="text-xs font-medium text-[var(--accent-cyan)]">
                {profile.identity_title}
              </p>
              <p className="flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
                <MapPin className="h-3.5 w-3.5 text-[var(--accent-orange)]" />
                {profile.location}
              </p>
            </div>
          </div>

          <div className="glass-panel mt-5 rounded-2xl p-5">
            <p className="font-mono text-[11px] uppercase tracking-widest text-[var(--accent-orange)]">
              Profiles &amp; Direct Links
            </p>
            <div className="mt-3 flex flex-col gap-2.5 text-sm">
              <a
                href={`mailto:${profile.email}`}
                className="inline-flex items-center gap-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <Mail className="h-4 w-4 text-[var(--accent-cyan)]" />
                {profile.email}
              </a>
              {profile.github_url && (
                <a
                  href={profile.github_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  <GithubIcon className="h-4 w-4 text-[var(--accent-cyan)]" />
                  GitHub
                </a>
              )}
              {profile.linkedin_url && (
                <a
                  href={profile.linkedin_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  <LinkedinIcon className="h-4 w-4 text-[var(--accent-cyan)]" />
                  LinkedIn
                </a>
              )}
              {profile.leetcode_url && (
                <a
                  href={profile.leetcode_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  <Code2 className="h-4 w-4 text-[var(--accent-orange)]" />
                  LeetCode
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Right Narrative & Academic Timeline */}
        <div className="space-y-10 lg:col-span-8">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-[var(--accent-cyan)]">
              About // Biography &amp; Mission
            </p>
            <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-[var(--text-primary)] sm:text-5xl">
              {profile.tagline}
            </h1>
            <p className="mt-6 text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
              {profile.bio}
            </p>
          </div>

          {/* Interests */}
          <div className="glass-panel rounded-3xl p-6 sm:p-8">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[var(--accent-orange)]">
              <Compass className="h-4 w-4" />
              <span>Engineering Interests</span>
            </div>
            <div className="mt-4 flex flex-wrap gap-2.5">
              {profile.interests.map((interest) => (
                <span
                  key={interest}
                  className="rounded-full border border-[var(--border-strong)] bg-[var(--accent-cyan-soft)] px-4 py-1.5 text-sm font-medium text-[var(--text-primary)]"
                >
                  {interest}
                </span>
              ))}
            </div>
          </div>

          {/* Education */}
          <div>
            <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
              Academic Foundation
            </h2>
            <div className="mt-5 space-y-4">
              {profile.education.map((edu, index) => (
                <div key={`${edu.degree}-${index}`} className="glass-panel rounded-2xl p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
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
                    <span className="rounded-full border border-[var(--border-subtle)] px-3 py-1 font-mono text-xs text-[var(--accent-orange)]">
                      {edu.status}
                    </span>
                  </div>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3 text-xs text-[var(--text-muted)]">
                    <span>{edu.period}</span>
                    <span className="font-medium text-[var(--text-secondary)]">{edu.highlight}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Technical Capabilities Breakdown */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
                Technical Stack &amp; Core CS
              </h2>
              <Link
                href="/projects"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent-cyan)] hover:underline"
              >
                See applied projects <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {SKILL_CATEGORIES.map((category) => {
                const group = skills.filter((s) => s.category === category);
                if (group.length === 0) return null;
                return (
                  <div key={category} className="glass-panel rounded-2xl p-5">
                    <h3 className="font-mono text-xs uppercase tracking-widest text-[var(--accent-cyan)]">
                      {category}
                    </h3>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {group.map((skill) => (
                        <span
                          key={skill.id}
                          className="rounded-lg border border-[var(--border-subtle)] bg-black/15 px-3 py-1 text-xs font-medium text-[var(--text-primary)]"
                        >
                          {skill.name}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
