'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Check, Mail, MessageSquare, Trash2, X } from 'lucide-react';
import {
  deleteComment,
  deleteContactMessage,
  setCommentApproval,
  updateContactMessageStatus,
} from '@/app/admin/actions';
import { formatDate } from '@/lib/utils';
import { ConfirmModal } from '@/components/admin/ConfirmModal';
import type { ContactMessage, DiaryComment } from '@/types/database';

export function ModerationManager({
  comments,
  messages,
}: {
  comments: DiaryComment[];
  messages: ContactMessage[];
}) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteCommentTarget, setDeleteCommentTarget] = useState<DiaryComment | null>(null);
  const [deleteMessageTarget, setDeleteMessageTarget] = useState<ContactMessage | null>(null);

  const toggleApproval = async (comment: DiaryComment) => {
    setBusyId(comment.id);
    try {
      const res = await setCommentApproval(comment.id, !comment.approved);
      if (!res.ok) {
        toast.error(res.error || 'Update failed.');
        return;
      }
      toast.success(!comment.approved ? 'Comment approved and published.' : 'Comment moved to pending.');
      router.refresh();
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteComment = async () => {
    if (!deleteCommentTarget) return;
    setBusyId(deleteCommentTarget.id);
    try {
      const res = await deleteComment(deleteCommentTarget.id);
      if (!res.ok) {
        toast.error(res.error || 'Failed to delete comment.');
        return;
      }
      toast.success('Comment deleted.');
      setDeleteCommentTarget(null);
      router.refresh();
    } finally {
      setBusyId(null);
    }
  };

  const setMsgStatus = async (id: string, status: ContactMessage['status']) => {
    setBusyId(id);
    try {
      const res = await updateContactMessageStatus(id, status);
      if (!res.ok) {
        toast.error(res.error || 'Status update failed.');
        return;
      }
      toast.success(`Message marked ${status}.`);
      router.refresh();
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteMessage = async () => {
    if (!deleteMessageTarget) return;
    setBusyId(deleteMessageTarget.id);
    try {
      const res = await deleteContactMessage(deleteMessageTarget.id);
      if (!res.ok) {
        toast.error(res.error || 'Delete failed.');
        return;
      }
      toast.success('Message deleted.');
      setDeleteMessageTarget(null);
      router.refresh();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-10">
      {/* Diary Comment Moderation */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-5 w-5 text-[var(--accent-orange)]" />
          <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
            Diary Comment Moderation ({comments.length})
          </h2>
        </div>

        {comments.length === 0 ? (
          <div className="glass-panel rounded-2xl p-8 text-center text-sm text-[var(--text-muted)]">
            No visitor comments submitted yet.
          </div>
        ) : (
          <div className="space-y-3">
            {comments.map((comment) => (
              <div key={comment.id} className="glass-panel rounded-2xl p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] uppercase ${
                          comment.approved
                            ? 'bg-emerald-500/15 text-emerald-400'
                            : 'bg-amber-500/15 text-amber-400'
                        }`}
                      >
                        {comment.approved ? 'Approved' : 'Pending Approval'}
                      </span>
                      <span className="font-semibold text-sm text-[var(--text-primary)]">
                        {comment.author_name}
                      </span>
                      {comment.author_email && (
                        <span className="text-xs text-[var(--text-muted)]">({comment.author_email})</span>
                      )}
                    </div>
                    {comment.diary_entries && (
                      <p className="mt-1 font-mono text-[11px] text-[var(--accent-cyan)]">
                        On: {comment.diary_entries.title}
                      </p>
                    )}
                    <p className="mt-2 text-sm text-[var(--text-secondary)]">{comment.content}</p>
                    <p className="mt-2 font-mono text-[10px] text-[var(--text-muted)]">
                      {formatDate(comment.created_at)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={busyId === comment.id}
                      onClick={() => toggleApproval(comment)}
                      className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold ${
                        comment.approved
                          ? 'border border-amber-500/40 text-amber-400'
                          : 'bg-emerald-500 text-white'
                      }`}
                    >
                      {comment.approved ? <X className="h-3.5 w-3.5" /> : <Check className="h-3.5 w-3.5" />}
                      {comment.approved ? 'Unapprove' : 'Approve'}
                    </button>
                    <button
                      type="button"
                      disabled={busyId === comment.id}
                      onClick={() => setDeleteCommentTarget(comment)}
                      className="inline-flex items-center gap-1 rounded-xl border border-red-500/30 px-3 py-1.5 text-xs text-red-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Contact Messages Inbox */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Mail className="h-5 w-5 text-[var(--accent-cyan)]" />
          <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
            Contact Inbox ({messages.length})
          </h2>
        </div>

        {messages.length === 0 ? (
          <div className="glass-panel rounded-2xl p-8 text-center text-sm text-[var(--text-muted)]">
            No contact form submissions yet.
          </div>
        ) : (
          <div className="space-y-3">
            {messages.map((msg) => (
              <div key={msg.id} className="glass-panel rounded-2xl p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="max-w-2xl">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] uppercase ${
                          msg.status === 'unread'
                            ? 'bg-[var(--accent-orange-soft)] text-[var(--accent-orange)]'
                            : 'bg-white/10 text-[var(--text-muted)]'
                        }`}
                      >
                        {msg.status}
                      </span>
                      <span className="font-display text-sm font-bold text-[var(--text-primary)]">
                        {msg.subject}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[var(--accent-cyan)]">
                      From {msg.name} &lt;{msg.email}&gt; · {formatDate(msg.created_at)}
                    </p>
                    <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-[var(--text-secondary)]">
                      {msg.message}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={msg.status}
                      disabled={busyId === msg.id}
                      onChange={(e) =>
                        setMsgStatus(msg.id, e.target.value as ContactMessage['status'])
                      }
                      className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
                    >
                      <option value="unread">Unread</option>
                      <option value="read">Read</option>
                      <option value="archived">Archived</option>
                    </select>
                    <button
                      type="button"
                      disabled={busyId === msg.id}
                      onClick={() => setDeleteMessageTarget(msg)}
                      className="inline-flex items-center gap-1 rounded-xl border border-red-500/30 px-3 py-1.5 text-xs text-red-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <ConfirmModal
        open={Boolean(deleteCommentTarget)}
        title="Delete Comment"
        description={`Delete comment by "${deleteCommentTarget?.author_name}"?`}
        loading={Boolean(busyId)}
        onCancel={() => setDeleteCommentTarget(null)}
        onConfirm={handleDeleteComment}
      />

      <ConfirmModal
        open={Boolean(deleteMessageTarget)}
        title="Delete Contact Message"
        description={`Delete message "${deleteMessageTarget?.subject}"?`}
        loading={Boolean(busyId)}
        onCancel={() => setDeleteMessageTarget(null)}
        onConfirm={handleDeleteMessage}
      />
    </div>
  );
}
