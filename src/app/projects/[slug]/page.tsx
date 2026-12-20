import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  Cpu,
  Layers,
  Lightbulb,
  Target,
  Wrench,
} from 'lucide-react';
import { GithubIcon } from '@/components/ui/SocialIcons';
import { getProjectBySlug, getPublishedProjects } from '@/lib/data';

export async function generateStaticParams() {
  const projects = await getPublishedProjects(false);
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) {
    return { title: 'Project Not Found' };
  }
  return {
    title: project.title,
    description: project.summary,
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  return (
    <article className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
      <Link
        href="/projects"
        className="inline-flex items-center gap-2 text-sm text-[var(--text-secondary)] hover:text-[var(--accent-cyan)]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Projects
      </Link>

      <header className="mt-8">
        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-full border border-[var(--accent-orange)]/40 bg-[var(--accent-orange-soft)] px-3.5 py-1 font-mono text-xs uppercase tracking-wider text-[var(--accent-orange)]">
            {project.status.replace('_', ' ')}
          </span>
          {project.featured && (
            <span className="rounded-full border border-[var(--border-strong)] bg-[var(--accent-cyan-soft)] px-3.5 py-1 font-mono text-xs uppercase tracking-wider text-[var(--accent-cyan)]">
              Featured Case Study
            </span>
          )}
        </div>

        <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-[var(--text-primary)] sm:text-5xl">
          {project.title}
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-[var(--text-secondary)]">
          {project.summary}
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          {project.github_url && (
            <a
              href={project.github_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--accent-cyan-soft)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-cyan)] hover:bg-[var(--accent-cyan)] hover:text-[#080B16] transition-colors"
            >
              <GithubIcon className="h-4 w-4" />
              View Repository
            </a>
          )}
          {project.live_url && (
            <a
              href={project.live_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-orange)] px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90 transition-opacity"
            >
              Live Product <ArrowUpRight className="h-4 w-4" />
            </a>
          )}
        </div>
      </header>

      {/* Cover Showcase */}
      <div className="glass-panel mt-10 overflow-hidden rounded-3xl">
        <div className="relative h-64 sm:h-96 w-full bg-gradient-to-br from-[var(--showcase-from)] via-[var(--showcase-via)] to-[var(--showcase-to)]">
          {project.cover_image ? (
            <Image
              src={project.cover_image}
              alt={project.title}
              fill
              sizes="(max-width: 1024px) 100vw, 960px"
              className="object-cover"
              priority
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center">
              <Layers className="h-12 w-12 text-[var(--accent-cyan)]" />
              <p className="mt-4 font-display text-3xl font-bold text-[#E9F4FF]">
                {project.title}
              </p>
              <p className="mt-2 font-mono text-xs text-[#A4BDD8]">
                Visual showcase ready — upload screenshots in CMS when available
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Case Study Sections */}
      <div className="mt-12 space-y-8">
        <section className="glass-panel rounded-3xl p-6 sm:p-8">
          <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
            Overview
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[var(--text-secondary)]">
            {project.overview}
          </p>
        </section>

        <div className="grid gap-6 md:grid-cols-2">
          <section className="glass-panel rounded-3xl p-6 sm:p-8">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[var(--accent-orange)]">
              <Target className="h-4 w-4" />
              <span>Problem Statement</span>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
              {project.problem || 'Problem details can be expanded in the CMS.'}
            </p>
          </section>

          <section className="glass-panel rounded-3xl p-6 sm:p-8">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[var(--accent-cyan)]">
              <Wrench className="h-4 w-4" />
              <span>Engineering Solution</span>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
              {project.solution || 'Solution details can be expanded in the CMS.'}
            </p>
          </section>
        </div>

        {project.features.length > 0 && (
          <section className="glass-panel rounded-3xl p-6 sm:p-8">
            <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
              Key Capabilities &amp; Features
            </h2>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2">
              {project.features.map((feature, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 rounded-2xl border border-[var(--border-subtle)] bg-black/15 p-4 text-sm text-[var(--text-secondary)]"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-cyan)]" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <div className="grid gap-6 md:grid-cols-2">
          <section className="glass-panel rounded-3xl p-6 sm:p-8">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[var(--accent-cyan)]">
              <Cpu className="h-4 w-4" />
              <span>Architecture</span>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
              {project.architecture || 'Architecture overview will be updated as the build progresses.'}
            </p>
          </section>

          <section className="glass-panel rounded-3xl p-6 sm:p-8">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[var(--accent-orange)]">
              <Lightbulb className="h-4 w-4" />
              <span>Engineering Learnings</span>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
              {project.learnings || 'Key learnings documented throughout development.'}
            </p>
          </section>
        </div>

        {/* Technology Stack */}
        <section className="glass-panel rounded-3xl p-6 sm:p-8">
          <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
            Technology Stack
          </h2>
          <div className="mt-4 flex flex-wrap gap-2.5">
            {project.tech_stack.map((tech) => (
              <span
                key={tech}
                className="rounded-full border border-[var(--border-strong)] bg-[var(--accent-cyan-soft)] px-4 py-1.5 font-mono text-xs font-medium text-[var(--accent-cyan)]"
              >
                {tech}
              </span>
            ))}
          </div>
        </section>

        {/* Screenshot Gallery */}
        {project.screenshots.length > 0 && (
          <section>
            <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
              Screenshot Gallery
            </h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              {project.screenshots.map((url, idx) => (
                <div
                  key={`${url}-${idx}`}
                  className="glass-panel relative aspect-video overflow-hidden rounded-2xl"
                >
                  <Image
                    src={url}
                    alt={`${project.title} screenshot ${idx + 1}`}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </article>
  );
}
