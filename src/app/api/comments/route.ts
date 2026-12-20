import { NextResponse } from 'next/server';
import { diaryCommentSchema } from '@/lib/validators';
import { checkRateLimit, getClientIp, hashIp } from '@/lib/rate-limit';
import { createPublicClient, isSupabaseConfigured } from '@/lib/supabase/server';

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

    // Honeypot spam protection
    if (parsed.data.company && parsed.data.company.length > 0) {
      return NextResponse.json({
        ok: true,
        message: 'Comment submitted for moderation.',
      });
    }

    // Basic spam URL check (reject excessive external URLs in short comments)
    const urlMatches = parsed.data.content.match(/https?:\/\//gi) ?? [];
    if (urlMatches.length > 2) {
      return NextResponse.json(
        { error: 'Please remove excessive links from your comment.' },
        { status: 400 }
      );
    }

    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        { error: 'Comment storage is not configured yet.' },
        { status: 503 }
      );
    }

    const supabase = createPublicClient();
    if (!supabase) {
      return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });
    }

    // Confirm diary entry exists and is published
    const { data: entry } = await supabase
      .from('diary_entries')
      .select('id')
      .eq('id', parsed.data.diary_entry_id)
      .eq('published', true)
      .maybeSingle();

    if (!entry) {
      return NextResponse.json({ error: 'Diary entry not found.' }, { status: 404 });
    }

    const { error } = await supabase.from('comments').insert({
      diary_entry_id: parsed.data.diary_entry_id,
      author_name: parsed.data.author_name,
      author_email: parsed.data.author_email || null,
      content: parsed.data.content,
      approved: false,
      ip_hash: ipHash,
    });

    if (error) {
      return NextResponse.json(
        { error: 'Failed to submit comment. Please try again later.' },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        ok: true,
        message: 'Thank you! Your note has been received and will appear after admin review.',
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 });
  }
}
