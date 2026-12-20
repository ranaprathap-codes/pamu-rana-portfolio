import { NextResponse } from 'next/server';
import { contactFormSchema } from '@/lib/validators';
import { checkRateLimit, getClientIp, hashIp } from '@/lib/rate-limit';
import { createPublicClient, isSupabaseConfigured } from '@/lib/supabase/server';

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const ipHash = hashIp(ip);
    const limit = checkRateLimit(`contact:${ipHash}`, 5, 15 * 60 * 1000);

    if (!limit.allowed) {
      return NextResponse.json(
        { error: `Too many requests. Please wait ${limit.retryAfterSeconds} seconds before trying again.` },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = contactFormSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid form input.' },
        { status: 400 }
      );
    }

    // Silent honeypot success so bots do not retry
    if (parsed.data.website && parsed.data.website.length > 0) {
      return NextResponse.json({ ok: true, message: 'Message received.' });
    }

    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        { error: 'Database service is not configured yet. Please reach out directly by email.' },
        { status: 503 }
      );
    }

    const supabase = createPublicClient();
    if (!supabase) {
      return NextResponse.json({ error: 'Database client unavailable.' }, { status: 503 });
    }

    const { error } = await supabase.from('contact_messages').insert({
      name: parsed.data.name,
      email: parsed.data.email,
      subject: parsed.data.subject,
      message: parsed.data.message,
      status: 'unread',
      ip_hash: ipHash,
    });

    if (error) {
      return NextResponse.json(
        { error: 'Unable to save your message right now. Please try emailing directly.' },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { ok: true, message: 'Thank you! Your message has been delivered to Pamu Rana Prathap.' },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 });
  }
}
