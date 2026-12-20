'use client';

import React, { useSyncExternalStore } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import Image from 'next/image';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Code2, Mail, MapPin, Sparkles, Terminal } from 'lucide-react';
import { GithubIcon, LinkedinIcon } from '@/components/ui/SocialIcons';
import { useTheme } from '@/components/providers/ThemeProvider';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { PrLogo } from '@/components/layout/PrLogo';
import type { Profile } from '@/types/database';

const HeroScene = dynamic(() => import('@/components/three/HeroScene'), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center">
      <div className="h-36 w-36 animate-pulse rounded-full border border-[var(--accent-cyan)]/30 bg-[var(--accent-cyan-soft)]" />
    </div>
  ),
});

function detectWebGL(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

function subscribeViewport(callback: () => void) {
  window.addEventListener('resize', callback);
  return () => window.removeEventListener('resize', callback);
}

function getViewportTier(): 'desktop' | 'tablet' | 'mobile' {
  const w = window.innerWidth;
  if (w >= 1024) return 'desktop';
  if (w >= 768) return 'tablet';
  return 'mobile';
}

function subscribeNoop() {
  return () => {};
}

let cachedWebgl: boolean | null = null;
function getWebglSnapshot(): boolean {
  if (cachedWebgl === null) {
    cachedWebgl = detectWebGL();
  }
  return cachedWebgl;
}

export function HeroExperience({ profile }: { profile: Profile }) {
  const { theme } = useTheme();
  const prefersReducedMotion = useReducedMotion();
  const tier = useSyncExternalStore(subscribeViewport, getViewportTier, () => 'mobile');
  const webglReady = useSyncExternalStore(subscribeNoop, getWebglSnapshot, () => false);

  const show3D = !prefersReducedMotion && webglReady && tier !== 'mobile';

  return (
    <section className="relative min-h-[90vh] overflow-hidden border-b border-[var(--border-subtle)] pt-10 pb-16 sm:pt-16 lg:pb-24">
      {/* Subtle Cosmic Backdrop Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/4 h-[34rem] w-[34rem] rounded-full bg-[var(--accent-cyan)]/10 blur-[130px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 bottom-0 h-[28rem] w-[28rem] rounded-full bg-[var(--accent-orange)]/10 blur-[120px]"
      />
      <div aria-hidden="true" className="universe-grid pointer-events-none absolute inset-0 opacity-35" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Left: Typography, Particle-Inspired Name Reveal & CTAs */}
        <div className="z-10 lg:col-span-7">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--accent-cyan-soft)] px-3.5 py-1.5 font-mono text-xs tracking-wider text-[var(--accent-cyan)] uppercase"
          >
            <Sparkles className="h-3.5 w-3.5 text-[var(--accent-orange)]" />
            <span>{profile.identity_title}</span>
          </motion.div>

          <motion.h1
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.08 }}
            className="mt-6 font-display text-4xl font-bold tracking-tight text-[var(--text-primary)] sm:text-6xl lg:text-[4.25rem] lg:leading-[1.04]"
          >
            <span className="block text-sm font-mono font-normal tracking-[0.26em] text-[var(--text-muted)] uppercase mb-3">
              PR // Personal Digital Universe
            </span>
            <span className="bg-gradient-to-r from-[var(--text-primary)] via-[var(--accent-cyan)] to-[var(--accent-orange)] bg-clip-text text-transparent">
              {profile.full_name}
            </span>
          </motion.h1>

          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.16 }}
            className="mt-5 max-w-2xl text-base font-medium leading-relaxed text-[var(--accent-cyan)] sm:text-lg"
          >
            {profile.tagline}
          </motion.p>

          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.22 }}
            className="mt-4 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base"
          >
            {profile.bio}
          </motion.p>

          {/* Profile Portrait Reveal Card + Academic Anchor */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.28 }}
            className="mt-7 flex flex-wrap items-center gap-4"
          >
            <div className="glass-panel flex items-center gap-3.5 rounded-2xl p-2.5 pr-4">
              <div className="relative h-14 w-14 overflow-hidden rounded-xl border border-[var(--border-strong)] bg-gradient-to-br from-[var(--showcase-from)] to-[var(--showcase-via)]">
                {profile.avatar_url ? (
                  <Image
                    src={profile.avatar_url}
                    alt={`${profile.full_name} portrait`}
                    fill
                    sizes="56px"
                    className="object-cover"
                    priority
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center text-center">
                    <PrLogo className="h-7 w-7" />
                  </div>
                )}
              </div>
              <div>
                <p className="font-display text-sm font-semibold text-[var(--text-primary)]">
                  B.Tech CSE · CBIT Hyderabad
                </p>
                <p className="flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
                  <MapPin className="h-3 w-3 text-[var(--accent-orange)]" />
                  {profile.location} · Class of 2029
                </p>
              </div>
            </div>
          </motion.div>

          {/* Primary CTAs */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.34 }}
            className="mt-8 flex flex-wrap items-center gap-3.5"
          >
            <MagneticButton>
              <Link
                href="/projects"
                className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-cyan)] px-6 py-3 text-sm font-semibold text-[#080B16] shadow-[0_0_30px_var(--border-strong)] transition-transform hover:scale-[1.02]"
              >
                <span>Explore Case Studies</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </MagneticButton>

            <MagneticButton>
              <Link
                href="/blog"
                className="glass-panel inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)]"
              >
                <Terminal className="h-4 w-4 text-[var(--accent-orange)]" />
                <span>Engineering Log</span>
              </Link>
            </MagneticButton>

            <MagneticButton>
              <Link
                href="/diary"
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] px-5 py-3 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--accent-orange)]/60 hover:text-[var(--text-primary)]"
              >
                <span>Personal Chronicle</span>
              </Link>
            </MagneticButton>
          </motion.div>

          {/* Social Links (GitHub, LinkedIn, LeetCode, Email — No Instagram) */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.65, delay: 0.42 }}
            className="mt-8 flex flex-wrap items-center gap-4 text-xs text-[var(--text-muted)]"
          >
            {profile.github_url && (
              <a
                href={profile.github_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-[var(--accent-cyan)] transition-colors"
              >
                <GithubIcon className="h-4 w-4" /> GitHub
              </a>
            )}
            {profile.linkedin_url && (
              <a
                href={profile.linkedin_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-[var(--accent-cyan)] transition-colors"
              >
                <LinkedinIcon className="h-4 w-4" /> LinkedIn
              </a>
            )}
            {profile.leetcode_url && (
              <a
                href={profile.leetcode_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-[var(--accent-orange)] transition-colors"
              >
                <Code2 className="h-4 w-4" /> LeetCode
              </a>
            )}
            <a
              href={`mailto:${profile.email}`}
              className="inline-flex items-center gap-1.5 hover:text-[var(--text-primary)] transition-colors"
            >
              <Mail className="h-4 w-4" /> {profile.email}
            </a>
          </motion.div>
        </div>

        {/* Right: Genuine 3D Interactive Canvas (Desktop/Tablet) or Lightweight Mobile Alternative */}
        <div className="relative h-[360px] sm:h-[460px] lg:col-span-5 lg:h-[560px]">
          <div className="glass-panel relative h-full w-full overflow-hidden rounded-3xl">
            <div className="pointer-events-none absolute top-4 left-4 z-10 flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-primary)]/70 px-3 py-1 font-mono text-[10px] tracking-widest text-[var(--text-secondary)] uppercase backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-cyan)] animate-pulse" />
              <span>{show3D ? 'Interactive 3D Core' : 'Geometric Prism'}</span>
            </div>

            {show3D ? (
              <HeroScene tier={tier === 'desktop' ? 'desktop' : 'tablet'} isDark={theme === 'dark'} />
            ) : (
              /* Lightweight mobile / reduced-motion visual alternative */
              <div className="relative flex h-full w-full flex-col items-center justify-center p-8 text-center">
                <div className="relative flex h-48 w-48 items-center justify-center">
                  <div className="absolute inset-0 rounded-full border border-dashed border-[var(--accent-cyan)]/40" />
                  <div className="absolute inset-4 rounded-full border border-[var(--accent-orange)]/35" />
                  <div className="glass-panel flex h-28 w-28 items-center justify-center rounded-2xl rotate-12 shadow-[0_0_40px_var(--border-strong)]">
                    <PrLogo className="h-14 w-14 -rotate-12" />
                  </div>
                </div>
                <p className="mt-6 font-mono text-xs uppercase tracking-[0.2em] text-[var(--accent-cyan)]">
                  PR // Interactive Core
                </p>
                <p className="mt-2 max-w-xs text-xs text-[var(--text-muted)]">
                  Optimized lightweight geometric mode active for mobile &amp; reduced-motion comfort.
                </p>
              </div>
            )}

            <div className="pointer-events-none absolute right-4 bottom-4 left-4 flex items-center justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/75 px-4 py-2.5 backdrop-blur-md">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                  Focus
                </p>
                <p className="text-xs font-medium text-[var(--text-primary)]">
                  Full-Stack · AI · Cloud
                </p>
              </div>
              <div className="text-right">
                <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                  Active Builds
                </p>
                <p className="text-xs font-medium text-[var(--accent-orange)]">
                  V-SURAKSHA &amp; ClientLoop
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
