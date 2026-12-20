import { NextResponse } from 'next/server';
import { contactFormSchema } from '@/lib/validators';
import { checkRateLimit, getClientIp, hashIp } from '@/lib/rate-limit';
import { dbQuery, isDatabaseConfigured } from '@/lib/db';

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

    if (parsed.data._hp_trap && parsed.data._hp_trap.length > 0) {
      return NextResponse.json({ ok: true, message: 'Message received.' });
    }

    if (!isDatabaseConfigured()) {
      return NextResponse.json(
        { error: 'Database is not configured yet. Please reach out directly by email.' },
        { status: 503 }
      );
    }

    await dbQuery(
      `INSERT INTO contact_messages (name, email, subject, message, status, ip_hash)
       VALUES ($1, $2, $3, $4, 'unread', $5)`,
      [parsed.data.name, parsed.data.email, parsed.data.subject, parsed.data.message, ipHash]
    );

    return NextResponse.json(
      { ok: true, message: 'Thank you! Your message has been delivered to Pamu Rana Prathap.' },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: 'Unable to save your message right now. Please try emailing directly.' },
      { status: 500 }
    );
  }
}
