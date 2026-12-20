'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { AlertCircle, CheckCircle2, Send } from 'lucide-react';
import { contactFormSchema } from '@/lib/validators';
import type { z } from 'zod';

type ContactValues = z.input<typeof contactFormSchema>;

export function ContactForm() {
  const [sent, setSent] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactValues>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      name: '',
      email: '',
      subject: '',
      message: '',
      _hp_trap: '',
    },
  });

  const onSubmit = async (values: ContactValues) => {
    setServerError(null);
    setSent(false);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      const json = await res.json();
      if (!res.ok) {
        const msg = json.error || 'Could not send message.';
        setServerError(msg);
        toast.error(msg);
        return;
      }
      toast.success(json.message || 'Message sent!');
      setSent(true);
      reset();
    } catch {
      const msg = 'Network error while sending message.';
      setServerError(msg);
      toast.error(msg);
    }
  };

  const onInvalid = () => {
    toast.error('Please fill in all required fields accurately.');
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit, onInvalid)}
      noValidate
      className="glass-panel rounded-3xl p-6 sm:p-8 space-y-5"
    >
      <div>
        <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
          Send a Direct Message
        </h2>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Validated &amp; delivered straight to Pamu Rana Prathap&apos;s private CMS inbox.
        </p>
      </div>

      {/* Honeypot (non-autofill name) */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="hp-trap">Leave this field empty</label>
        <input
          id="hp-trap"
          type="text"
          tabIndex={-1}
          autoComplete="new-password"
          {...register('_hp_trap')}
        />
      </div>

      {serverError && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs text-red-300"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{serverError}</span>
        </div>
      )}

      {sent && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-300"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>Thank you! Your message has been delivered to the private inbox.</span>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="block text-xs font-medium text-[var(--text-secondary)]">
            Name
          </label>
          <input
            id="contact-name"
            type="text"
            {...register('name')}
            className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/70 px-4 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-cyan)] focus:outline-none"
            placeholder="Your name"
          />
          {errors.name && <p className="mt-1 text-xs text-red-400">{errors.name.message}</p>}
        </div>

        <div>
          <label htmlFor="contact-email" className="block text-xs font-medium text-[var(--text-secondary)]">
            Email
          </label>
          <input
            id="contact-email"
            type="email"
            {...register('email')}
            className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/70 px-4 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-cyan)] focus:outline-none"
            placeholder="you@example.com"
          />
          {errors.email && <p className="mt-1 text-xs text-red-400">{errors.email.message}</p>}
        </div>
      </div>

      <div>
        <label htmlFor="contact-subject" className="block text-xs font-medium text-[var(--text-secondary)]">
          Subject
        </label>
        <input
          id="contact-subject"
          type="text"
          {...register('subject')}
          className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/70 px-4 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-cyan)] focus:outline-none"
          placeholder="Project idea, opportunity, or question"
        />
        {errors.subject && <p className="mt-1 text-xs text-red-400">{errors.subject.message}</p>}
      </div>

      <div>
        <label htmlFor="contact-message" className="block text-xs font-medium text-[var(--text-secondary)]">
          Message
        </label>
        <textarea
          id="contact-message"
          rows={5}
          {...register('message')}
          className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/70 px-4 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-cyan)] focus:outline-none"
          placeholder="Write your message..."
        />
        {errors.message && <p className="mt-1 text-xs text-red-400">{errors.message.message}</p>}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-cyan)] px-6 py-3 text-sm font-semibold text-[#080B16] shadow-[0_0_24px_var(--border-strong)] transition-transform hover:scale-[1.02] disabled:opacity-50"
        >
          <Send className="h-4 w-4" />
          {isSubmitting ? 'Sending...' : 'Send Message'}
        </button>
      </div>
    </form>
  );
}
