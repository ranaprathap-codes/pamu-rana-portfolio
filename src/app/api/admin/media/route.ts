import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { del, put } from '@vercel/blob';
import { getVerifiedAdmin } from '@/lib/auth';
import { dbQuery, isDatabaseConfigured } from '@/lib/db';
import type { MediaAsset } from '@/types/database';

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
  'image/gif',
]);

const MAX_BYTES = 10 * 1024 * 1024; // 10 MB

export async function POST(request: Request) {
  const admin = await getVerifiedAdmin();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  if (!isDatabaseConfigured() || !process.env.BLOB_READ_WRITE_TOKEN) {
    return NextResponse.json(
      { error: 'Vercel Blob or DATABASE_URL is not configured yet.' },
      { status: 503 }
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file');
    const folderRaw = String(formData.get('folder') || 'general');
    const altText = String(formData.get('alt_text') || '').trim().slice(0, 200);

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'No image file provided.' }, { status: 400 });
    }

    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: 'Unsupported file type. Allowed: JPEG, PNG, WebP, AVIF, GIF.' },
        { status: 400 }
      );
    }

    if (file.size <= 0 || file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: 'File must be between 1 byte and 10 MB.' },
        { status: 400 }
      );
    }

    const folder = folderRaw.replace(/[^a-z0-9-_]/gi, '').toLowerCase() || 'general';
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-').toLowerCase();
    const pathname = `portfolio/${folder}/${Date.now()}-${safeName}`;

    const blob = await put(pathname, file, {
      access: 'public',
      contentType: file.type,
    });

    const { rows } = await dbQuery<MediaAsset>(
      `INSERT INTO media_assets (file_name, storage_path, public_url, mime_type, size_bytes, alt_text, folder, uploaded_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [file.name, blob.pathname, blob.url, file.type, file.size, altText, folder, admin.userId]
    );

    revalidatePath('/admin');
    return NextResponse.json({ ok: true, asset: rows[0] }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Upload failed.' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const admin = await getVerifiedAdmin();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'Missing asset id.' }, { status: 400 });
    }

    const { rows } = await dbQuery<{ id: string; public_url: string }>(
      'SELECT id, public_url FROM media_assets WHERE id = $1 LIMIT 1',
      [id]
    );

    const asset = rows[0];
    if (!asset) {
      return NextResponse.json({ error: 'Asset not found.' }, { status: 404 });
    }

    if (process.env.BLOB_READ_WRITE_TOKEN) {
      await del(asset.public_url);
    }

    await dbQuery('DELETE FROM media_assets WHERE id = $1', [id]);
    revalidatePath('/admin');
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Delete failed.' },
      { status: 500 }
    );
  }
}
