'use client';

import React, { useMemo, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Copy, ImagePlus, Trash2, UploadCloud } from 'lucide-react';
import { formatBytes } from '@/lib/utils';
import { ConfirmModal } from '@/components/admin/ConfirmModal';
import type { MediaAsset } from '@/types/database';

export function MediaManager({ initialAssets }: { initialAssets: MediaAsset[] }) {
  const router = useRouter();
  const [folder, setFolder] = useState('general');
  const [altText, setAltText] = useState('');
  const [filterFolder, setFilterFolder] = useState('all');
  const [uploading, setUploading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<MediaAsset | null>(null);
  const [deleting, setDeleting] = useState(false);

  const folders = useMemo(() => {
    return ['all', ...Array.from(new Set(initialAssets.map((a) => a.folder)))];
  }, [initialAssets]);

  const filtered = useMemo(() => {
    if (filterFolder === 'all') return initialAssets;
    return initialAssets.filter((a) => a.folder === filterFolder);
  }, [filterFolder, initialAssets]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', folder);
      formData.append('alt_text', altText);

      const res = await fetch('/api/admin/media', {
        method: 'POST',
        body: formData,
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error || 'Upload failed.');
        return;
      }
      toast.success('Image uploaded to Supabase Storage.');
      setAltText('');
      router.refresh();
    } catch {
      toast.error('Upload request failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/media?id=${encodeURIComponent(deleteTarget.id)}`, {
        method: 'DELETE',
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error || 'Delete failed.');
        return;
      }
      toast.success('Asset removed from storage.');
      setDeleteTarget(null);
      router.refresh();
    } finally {
      setDeleting(false);
    }
  };

  const copyUrl = async (url: string) => {
    await navigator.clipboard.writeText(url);
    toast.success('Public URL copied to clipboard.');
  };

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-3xl p-6">
        <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
          Upload to Supabase Storage (portfolio-media)
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)]">Folder</label>
            <select
              value={folder}
              onChange={(e) => setFolder(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3 py-2 text-sm text-[var(--text-primary)]"
            >
              <option value="general">general</option>
              <option value="profile">profile</option>
              <option value="projects">projects</option>
              <option value="blog">blog</option>
              <option value="diary">diary</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)]">Alt Text</label>
            <input
              type="text"
              value={altText}
              onChange={(e) => setAltText(e.target.value)}
              placeholder="Describe the image"
              className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]/80 px-3 py-2 text-sm text-[var(--text-primary)]"
            />
          </div>
          <div className="flex items-end">
            <label className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[var(--accent-cyan)] px-4 py-2.5 text-xs font-semibold text-[#080B16] hover:opacity-90">
              <UploadCloud className="h-4 w-4" />
              <span>{uploading ? 'Uploading...' : 'Select Image (Max 10MB)'}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
                disabled={uploading}
                onChange={handleUpload}
                className="hidden"
              />
            </label>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {folders.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilterFolder(f)}
            className={`rounded-full px-3.5 py-1 text-xs font-medium ${
              filterFolder === f
                ? 'bg-[var(--accent-cyan)] text-[#080B16]'
                : 'border border-[var(--border-subtle)] text-[var(--text-secondary)]'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="glass-panel flex flex-col items-center justify-center rounded-3xl py-16 text-center">
          <ImagePlus className="h-8 w-8 text-[var(--text-muted)]" />
          <p className="mt-3 text-sm text-[var(--text-muted)]">No uploaded images yet.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((asset) => (
            <div key={asset.id} className="glass-panel overflow-hidden rounded-2xl">
              <div className="relative aspect-video w-full bg-black/30">
                <Image
                  src={asset.public_url}
                  alt={asset.alt_text || asset.file_name}
                  fill
                  sizes="(max-width: 1024px) 100vw, 33vw"
                  className="object-cover"
                />
              </div>
              <div className="p-4 space-y-2">
                <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                  {asset.file_name}
                </p>
                <p className="font-mono text-[11px] text-[var(--text-muted)]">
                  {asset.folder} · {formatBytes(asset.size_bytes)}
                </p>
                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => copyUrl(asset.public_url)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2.5 py-1 text-xs text-[var(--accent-cyan)]"
                  >
                    <Copy className="h-3 w-3" /> Copy URL
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(asset)}
                    className="inline-flex items-center gap-1 rounded-lg border border-red-500/30 px-2.5 py-1 text-xs text-red-400"
                  >
                    <Trash2 className="h-3 w-3" /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Media Asset"
        description={`Remove "${deleteTarget?.file_name}" permanently from Supabase Storage?`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
