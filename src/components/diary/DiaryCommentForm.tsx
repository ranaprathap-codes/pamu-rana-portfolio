'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { AlertCircle, Send } from 'lucide-react';
import { diaryCommentSchema } from '@/lib/validators';
import { z } from 'zod';

type CommentValues = z.input<typeof diaryCommentSchema>;

export function DiaryCommentForm({ diaryEntryId }: { diaryEntryId: string }) {
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CommentValues>({
    resolver: zodResolver(diaryCommentSchema),
    defaultValues: {
      diary_entry_id: diaryEntryId,
      author_name: '',
      author_email: '',
      content: '',
      _hp_note: '',
    },
  });

  const onSubmit = async (values: CommentValues) => {
    setServerError(null);
    setSubmitted(false);
    try {
      const res = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      const json = await res.json();
      if (!res.ok) {
        const msg = json.error || 'Could not submit note.';
        setServerError(msg);
        toast.error(msg);
        return;
      }
      toast.success(json.message || 'Submitted for moderation.');
      setSubmitted(true);
      reset({
        diary_entry_id: diaryEntryId,
        author_name: '',
        author_email: '',
        content: '',
        _hp_note: '',
      });
    } catch {
      const msg = 'Network error submitting comment.';
      setServerError(msg);
      toast.error(msg);
    }
  };

  const onInvalid = () => {
    toast.error('Please enter your name and note.');
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit, onInvalid)}
      noValidate
      className="border border-[var(--paper-rule)] bg-[var(--paper-surface)] p-6 space-y-4"
    >
      <h3 className="font-editorial text-xl font-bold text-[var(--paper-ink)]">
        Letters to the Chronicle
      </h3>
      <p className="font-newspaper text-sm text-[var(--paper-muted)]">
        Leave a thoughtful note. All visitor letters are reviewed before appearing publicly.
      </p>

      {/* Honeypot */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="hp-note">Leave empty</label>
        <input
          id="hp-note"
          type="text"
          tabIndex={-1}
          autoComplete="new-password"
          {...register('_hp_note')}
        />
      </div>

      {serverError && (
        <div
          role="alert"
          className="flex items-center gap-2 border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-500"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{serverError}</span>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block font-mono text-[11px] uppercase tracking-wider text-[var(--paper-muted)]">
            Your Name *
          </label>
          <input
            type="text"
            {...register('author_name')}
            className="mt-1.5 w-full border border-[var(--paper-rule)] bg-transparent px-3 py-2 font-newspaper text-sm text-[var(--paper-ink)] focus:border-[var(--paper-accent)] focus:outline-none"
            placeholder="Reader name"
          />
          {errors.author_name && (
            <p className="mt-1 text-xs text-red-500">{errors.author_name.message}</p>
          )}
        </div>

        <div>
          <label className="block font-mono text-[11px] uppercase tracking-wider text-[var(--paper-muted)]">
            Email (optional, kept private)
          </label>
          <input
            type="email"
            {...register('author_email')}
            className="mt-1.5 w-full border border-[var(--paper-rule)] bg-transparent px-3 py-2 font-newspaper text-sm text-[var(--paper-ink)] focus:border-[var(--paper-accent)] focus:outline-none"
            placeholder="reader@example.com"
          />
          {errors.author_email && (
            <p className="mt-1 text-xs text-red-500">{errors.author_email.message}</p>
          )}
        </div>
      </div>

      <div>
        <label className="block font-mono text-[11px] uppercase tracking-wider text-[var(--paper-muted)]">
          Your Note *
        </label>
        <textarea
          rows={4}
          {...register('content')}
          className="mt-1.5 w-full border border-[var(--paper-rule)] bg-transparent px-3 py-2 font-newspaper text-sm text-[var(--paper-ink)] focus:border-[var(--paper-accent)] focus:outline-none"
          placeholder="Share a reflection..."
        />
        {errors.content && (
          <p className="mt-1 text-xs text-red-500">{errors.content.message}</p>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center gap-2 border border-[var(--paper-ink)] bg-[var(--paper-ink)] px-5 py-2 font-mono text-xs uppercase tracking-wider text-[var(--paper-bg)] transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          <Send className="h-3.5 w-3.5" />
          {isSubmitting ? 'Sending...' : 'Submit for Approval'}
        </button>

        {submitted && (
          <span className="font-newspaper text-sm italic text-[var(--paper-accent)]">
            Pending editorial review.
          </span>
        )}
      </div>
    </form>
  );
}
