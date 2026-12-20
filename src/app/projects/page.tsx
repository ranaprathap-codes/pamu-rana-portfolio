import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, FolderGit2, Layers } from 'lucide-react';
import { GithubIcon } from '@/components/ui/SocialIcons';
import { getPublishedProjects } from '@/lib/data';
import { TiltCard } from '@/components/ui/TiltCard';

export const metadata: Metadata = {
  title: 'Projects',
  description:
    'Software engineering product case studies by Pamu Rana Prathap, including V-SURAKSHA and ClientLoop.',
};

export default async function ProjectsPage() {
  const projects = await getPublishedProjects(false);

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
      <div className="max-w-3xl">
        <p className="font-mono text-xs uppercase tracking-[0.22em] text-[var(--accent-orange)]">
          Product Case Studies
        </p>
        <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-[var(--text-primary)] sm:text-5xl">
          Engineering Systems &amp; Products
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[var(--text-secondary)]">
          Deep-dive case studies covering problem framing, system architecture, technology trade-offs, and iterative engineering learnings.
        </p>
      </div>

      {projects.length === 0 ? (
        <div className="glass-panel mt-12 flex flex-col items-center justify-center rounded-3xl py-20 text-center">
          <FolderGit2 className="h-10 w-10 text-[var(--text-muted)]" />
          <h2 className="mt-4 font-display text-xl font-semibold text-[var(--text-primary)]">
            No published projects yet
          </h2>
          <p className="mt-2 max-w-md text-sm text-[var(--text-muted)]">
            Projects published from the CMS will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="mt-12 grid gap-8 lg:grid-cols-2">
          {projects.map((project, idx) => (
            <TiltCard
              key={project.id}
              maxTilt={5}
              className="glass-panel glass-panel-hover flex flex-col justify-between rounded-3xl p-6 sm:p-8"
            >
              <div>
                <div className="relative mb-6 h-56 overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-gradient-to-br from-[var(--showcase-from)] via-[var(--showcase-via)] to-[var(--showcase-to)]">
                  {project.cover_image ? (
                    <Image
                      src={project.cover_image}
                      alt={project.title}
                      fill
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col justify-between p-6">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs uppercase tracking-widest text-[var(--accent-cyan)]">
                          Case Study 0{idx + 1}
                        </span>
                        <Layers className="h-5 w-5 text-[var(--accent-orange)]" />
                      </div>
                      <div>
                        <h2 className="font-display text-3xl font-bold text-[#E9F4FF]">
                          {project.title}
                        </h2>
                        <p className="mt-1 font-mono text-xs text-[#A4BDD8]">
                          {project.tech_stack.join(' · ')}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
                    {project.title}
                  </h2>
                  <span className="rounded-full border border-[var(--accent-orange)]/40 bg-[var(--accent-orange-soft)] px-3 py-1 font-mono text-[11px] uppercase text-[var(--accent-orange)]">
                    {project.status.replace('_', ' ')}
                  </span>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {project.summary}
                </p>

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

              <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-5">
                <Link
                  href={`/projects/${project.slug}`}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--accent-cyan)] hover:underline"
                >
                  <span>Open Case Study</span>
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
                      <GithubIcon className="h-3.5 w-3.5" /> GitHub
                    </a>
                  )}
                  {project.live_url && (
                    <a
                      href={project.live_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-[var(--accent-orange)] hover:underline"
                    >
                      Live Demo <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>
            </TiltCard>
          ))}
        </div>
      )}
    </div>
  );
}
