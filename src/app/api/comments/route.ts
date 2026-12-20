import { NextResponse } from 'next/server';
import { diaryCommentSchema } from '@/lib/validators';
import { checkRateLimit, getClientIp, hashIp } from '@/lib/rate-limit';
import { dbQuery, isDatabaseConfigured } from '@/lib/db';

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const ipHash = hashIp(ip);
    const limit = checkRateLimit(`comment:${ipHash}`, 5, 15 * 60 * 1000);

    if (!limit.allowed) {
      return NextResponse.json(
        { error: `Rate limit reached. Try again in ${limit.retryAfterSeconds}s.` },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = diaryCommentSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid comment data.' },
        { status: 400 }
      );
    }

    if (parsed.data._hp_note && parsed.data._hp_note.length > 0) {
      return NextResponse.json({
        ok: true,
        message: 'Comment submitted for moderation.',
      });
    }

    const urlMatches = parsed.data.content.match(/https?:\/\//gi) ?? [];
    if (urlMatches.length > 2) {
      return NextResponse.json(
        { error: 'Please remove excessive links from your comment.' },
        { status: 400 }
      );
    }

    if (!isDatabaseConfigured()) {
      return NextResponse.json(
        { error: 'Comment storage is not configured yet.' },
        { status: 503 }
      );
    }

    const { rows } = await dbQuery<{ id: string }>(
      'SELECT id FROM diary_entries WHERE id = $1 AND published = true LIMIT 1',
      [parsed.data.diary_entry_id]
    );

    if (rows.length === 0) {
      return NextResponse.json({ error: 'Diary entry not found.' }, { status: 404 });
    }

    await dbQuery(
      `INSERT INTO comments (diary_entry_id, author_name, author_email, content, approved, ip_hash)
       VALUES ($1, $2, $3, $4, false, $5)`,
      [
        parsed.data.diary_entry_id,
        parsed.data.author_name,
        parsed.data.author_email || null,
        parsed.data.content,
        ipHash,
      ]
    );

    return NextResponse.json(
      {
        ok: true,
        message: 'Thank you! Your note has been received and will appear after admin review.',
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: 'Failed to submit comment. Please try again later.' },
      { status: 500 }
    );
  }
}
