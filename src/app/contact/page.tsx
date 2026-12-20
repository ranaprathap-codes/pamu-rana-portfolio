import type { Metadata } from 'next';
import { Code2, Mail, MapPin } from 'lucide-react';
import { GithubIcon, LinkedinIcon } from '@/components/ui/SocialIcons';
import { getProfile } from '@/lib/data';
import { ContactForm } from '@/components/contact/ContactForm';

export const metadata: Metadata = {
  title: 'Contact',
  description:
    'Contact Pamu Rana Prathap via email, GitHub, LinkedIn, LeetCode, or the validated contact form.',
};

export default async function ContactPage() {
  const profile = await getProfile();

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
      <div className="grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-6">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-[var(--accent-orange)]">
            Contact // Signal Channel
          </p>
          <h1 className="font-display text-4xl font-bold tracking-tight text-[var(--text-primary)] sm:text-5xl">
            Get in Touch
          </h1>
          <p className="text-base leading-relaxed text-[var(--text-secondary)]">
            Whether you&apos;d like to discuss software engineering, collaborate on AI/cloud projects, or connect around opportunities, feel free to write directly.
          </p>

          <div className="space-y-3 pt-2">
            <a
              href={`mailto:${profile.email}`}
              className="glass-panel glass-panel-hover flex items-center gap-3.5 rounded-2xl p-4"
            >
              <Mail className="h-5 w-5 text-[var(--accent-cyan)]" />
              <div>
                <p className="text-xs text-[var(--text-muted)]">Email</p>
                <p className="text-sm font-semibold text-[var(--text-primary)]">{profile.email}</p>
              </div>
            </a>

            {profile.github_url && (
              <a
                href={profile.github_url}
                target="_blank"
                rel="noopener noreferrer"
                className="glass-panel glass-panel-hover flex items-center gap-3.5 rounded-2xl p-4"
              >
                <GithubIcon className="h-5 w-5 text-[var(--accent-cyan)]" />
                <div>
                  <p className="text-xs text-[var(--text-muted)]">GitHub</p>
                  <p className="text-sm font-semibold text-[var(--text-primary)]">
                    github.com/ranaprathap-codes
                  </p>
                </div>
              </a>
            )}

            {profile.linkedin_url && (
              <a
                href={profile.linkedin_url}
                target="_blank"
                rel="noopener noreferrer"
                className="glass-panel glass-panel-hover flex items-center gap-3.5 rounded-2xl p-4"
              >
                <LinkedinIcon className="h-5 w-5 text-[var(--accent-cyan)]" />
                <div>
                  <p className="text-xs text-[var(--text-muted)]">LinkedIn</p>
                  <p className="text-sm font-semibold text-[var(--text-primary)]">
                    Pamu Rana Prathap
                  </p>
                </div>
              </a>
            )}

            {profile.leetcode_url && (
              <a
                href={profile.leetcode_url}
                target="_blank"
                rel="noopener noreferrer"
                className="glass-panel glass-panel-hover flex items-center gap-3.5 rounded-2xl p-4"
              >
                <Code2 className="h-5 w-5 text-[var(--accent-orange)]" />
                <div>
                  <p className="text-xs text-[var(--text-muted)]">LeetCode</p>
                  <p className="text-sm font-semibold text-[var(--text-primary)]">
                    Pamu_Ranaprathap
                  </p>
                </div>
              </a>
            )}

            <div className="glass-panel flex items-center gap-3.5 rounded-2xl p-4">
              <MapPin className="h-5 w-5 text-[var(--accent-orange)]" />
              <div>
                <p className="text-xs text-[var(--text-muted)]">Location</p>
                <p className="text-sm font-semibold text-[var(--text-primary)]">{profile.location}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <ContactForm />
        </div>
      </div>
    </div>
  );
}
