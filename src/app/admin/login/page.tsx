'use client';

import React, { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import { ArrowLeft, KeyRound, Lock, Mail, UserPlus } from 'lucide-react';
import { authClient } from '@/lib/auth-client';
import { PrLogo } from '@/components/layout/PrLogo';

function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get('next') || '/admin';

  const [mode, setMode] = useState<'signin' | 'setup'>('signin');
  const [name, setName] = useState('Pamu Rana Prathap');
  const [email, setEmail] = useState('ranaprathap401@gmail.com');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (mode === 'signin') {
        const { data, error } = await authClient.signIn.email({
          email: email.trim(),
          password,
        });
        if (error) {
          toast.error(error.message || 'Sign in failed.');
          return;
        }
        if (data?.user) {
          toast.success('Authenticated. Entering private CMS...');
          router.push(nextPath.startsWith('/') ? nextPath : '/admin');
          router.refresh();
        }
      } else {
        const { data, error } = await authClient.signUp.email({
          name: name.trim(),
          email: email.trim(),
          password,
        });
        if (error) {
          toast.error(error.message || 'Setup failed.');
          return;
        }
        if (data?.user) {
          toast.success('Admin account created! Entering private CMS...');
          router.push('/admin');
          router.refresh();
        }
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Authentication service unavailable.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-12">
      <Link
        href="/"
        className="mb-8 inline-flex items-center gap-2 text-sm text-[var(--text-secondary)] hover:text-[var(--accent-cyan)]"
      >
        <ArrowLeft className="h-4 w-4" />
        Return to Digital Universe
      </Link>

      <div className="glass-panel rounded-3xl p-8">
        <div className="flex items-center gap-3">
          <PrLogo />
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--accent-cyan)]">
              Private CMS Access
            </p>
            <h1 className="font-display text-2xl font-bold text-[var(--text-primary)]">
              Admin Sign In
            </h1>
          </div>
        </div>

        <p className="mt-4 text-xs leading-relaxed text-[var(--text-muted)]">
          Secured with Better Auth + Neon PostgreSQL and server-side administrator verification.
        </p>

        <div className="mt-6 grid grid-cols-2 gap-2 rounded-xl border border-[var(--border-subtle)] bg-black/20 p-1">
          <button
            type="button"
            onClick={() => setMode('signin')}
            className={`rounded-lg py-2 text-xs font-semibold transition-colors ${
              mode === 'signin'
                ? 'bg-[var(--accent-cyan)] text-[#080B16]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setMode('setup')}
            className={`rounded-lg py-2 text-xs font-semibold transition-colors ${
              mode === 'setup'
                ? 'bg-[var(--accent-cyan)] text-[#080B16]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            First-Time Setup
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {mode === 'setup' && (
            <div>
              <label htmlFor="admin-name" className="block text-xs font-medium text-[var(--text-secondary)]">
                Name
              </label>
              <input
                id="admin-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/80 px-4 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-cyan)] focus:outline-none"
              />
            </div>
          )}

          <div>
            <label htmlFor="admin-email" className="block text-xs font-medium text-[var(--text-secondary)]">
              Admin Email
            </label>
            <div className="relative mt-1.5">
              <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/80 py-2.5 pr-4 pl-10 text-sm text-[var(--text-primary)] focus:border-[var(--accent-cyan)] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="admin-password" className="block text-xs font-medium text-[var(--text-secondary)]">
              Password {mode === 'setup' && '(min 8 characters)'}
            </label>
            <div className="relative mt-1.5">
              <KeyRound className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                id="admin-password"
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/80 py-2.5 pr-4 pl-10 text-sm text-[var(--text-primary)] focus:border-[var(--accent-cyan)] focus:outline-none"
                placeholder="Enter your password"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--accent-cyan)] px-6 py-3 text-sm font-semibold text-[#080B16] shadow-[0_0_24px_rgba(54,217,245,0.28)] transition-transform hover:scale-[1.01] disabled:opacity-50"
          >
            {mode === 'signin' ? <Lock className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
            {loading
              ? 'Verifying...'
              : mode === 'signin'
              ? 'Sign In to CMS'
              : 'Create Admin Account'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-md py-24 text-center text-sm">Loading authentication...</div>}>
      <AdminLoginForm />
    </Suspense>
  );
}
