import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Sends a magic login link ONLY if the requested email is the registered owner
// email for the given site. The owner-email lookup uses the service-role key
// (server-only) so it bypasses RLS; the check must happen here on the server
// because a browser-side check could simply be skipped. The response is always
// the same generic message, so this endpoint can't be used to discover which
// email owns a site.
export async function POST(req: NextRequest) {
  const generic = NextResponse.json({
    message: 'Thanks for signing up!',
  });

  let body: { slug?: string; email?: string; redirectTo?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ message: 'Invalid request.' }, { status: 400 });
  }

  const slug = (body.slug ?? '').trim();
  const email = (body.email ?? '').trim();
  if (!slug || !email) {
    return NextResponse.json({ message: 'Missing details.' }, { status: 400 });
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !anonKey || !serviceKey) {
    return NextResponse.json({ message: 'Server not configured.' }, { status: 500 });
  }

  // Privileged lookup of the registered owner email (bypasses RLS).
  const admin = createClient(url, serviceKey, { auth: { persistSession: false } });
  // Multi-owner since 025: match the (slug, email) pair directly — a slug can
  // have several owner rows (operator + the business's real owner).
  const { data: owner } = await admin
    .from('site_owners')
    .select('id')
    .eq('business_slug', slug)
    .eq('owner_email', email.toLowerCase())
    .maybeSingle();

  if (!owner) {
    // Not the owner → a client-list signup. Service-role insert bypasses RLS;
    // the unique (business_slug, email) constraint dedupes resubmits. Errors are
    // swallowed so the response stays byte-identical to the owner path
    // (anti-enumeration) and never leaks DB state.
    try {
      await admin
        .from('client_signups')
        .upsert({ business_slug: slug, email: email.toLowerCase() }, { onConflict: 'business_slug,email', ignoreDuplicates: true });
    } catch {
      /* ignore — still return the generic response */
    }
    return generic;
  }

  // Only allow a same-origin redirect target.
  let redirectTo = `${req.nextUrl.origin}/`;
  if (body.redirectTo) {
    try {
      const r = new URL(body.redirectTo);
      if (r.origin === req.nextUrl.origin) redirectTo = r.toString();
    } catch {
      /* ignore bad redirect */
    }
  }

  const sender = createClient(url, anonKey, { auth: { persistSession: false } });
  const { error: otpError } = await sender.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: redirectTo, shouldCreateUser: false },
  });
  // Server-side visibility only — the client response stays generic
  // (anti-enumeration). Rate limits and SMTP failures land in Vercel logs
  // instead of looking identical to success.
  if (otpError) console.error('[request-link] signInWithOtp failed:', otpError.message);

  return generic;
}
