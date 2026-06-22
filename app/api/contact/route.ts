import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Receives contact-form submissions from generated sites. Service-role
// inserts (the tables deliberately have no anon insert policy): the message
// lands in contact_messages and the sender's email joins client_signups
// tagged source='contact_form'. Honeypot: bots that fill the hidden
// "company" field get a fake success and nothing is stored.
export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return NextResponse.json({ ok: false, message: 'Invalid request.' }, { status: 400 }); }

  const s = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
  const slug = s(body.slug, 200);
  const name = s(body.name, 200);
  const email = s(body.email, 320).toLowerCase();
  const phone = s(body.phone, 50) || null;
  const message = s(body.message, 5000);
  const honeypot = s(body.company, 200);

  if (honeypot) return NextResponse.json({ ok: true });
  if (!slug || !email || !/.+@.+\..+/.test(email)) {
    return NextResponse.json({ ok: false, message: 'Please enter a valid email.' }, { status: 400 });
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return NextResponse.json({ ok: false, message: 'Server not configured.' }, { status: 500 });

  const admin = createClient(url, serviceKey, { auth: { persistSession: false } });
  const { error: msgError } = await admin.from('contact_messages').insert({ business_slug: slug, name, email, phone, message });
  if (msgError) {
    console.error('[contact] insert failed:', msgError.message);
    return NextResponse.json({ ok: false, message: 'Something went wrong. Please try again.' }, { status: 500 });
  }
  const { error: signupError } = await admin
    .from('client_signups')
    .upsert({ business_slug: slug, email, source: 'contact_form' }, { onConflict: 'business_slug,email', ignoreDuplicates: true });
  if (signupError) console.error('[contact] signup upsert failed:', signupError.message);

  return NextResponse.json({ ok: true });
}
