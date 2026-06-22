import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { provisionOwner } from '@/lib/ownerProvision';
import { SITE_SLUG } from '@/lib/siteConfig';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// One-time "Activate editing" endpoint for a self-deployed site.
//
// The buyer visits this URL once after deploying. Ownership identity is read
// STRICTLY from server env (OWNER_EMAIL + SITE_SLUG) and NEVER from the request
// (no body, query, or header is consulted) — so hitting this link can never
// transfer ownership to an attacker-chosen email. It creates the owner's auth
// user + site_owners row (idempotent), which unblocks the magic-link login that
// request-link gates on an existing owner row.
//
// Anti-enumeration: the response never echoes OWNER_EMAIL (the endpoint is
// unauthenticated), matching request-link's posture. The slug is already public
// (it's in the deployed URLs), so showing it is fine.

function page(title: string, body: string, status = 200): NextResponse {
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><style>body{font-family:system-ui,-apple-system,sans-serif;max-width:34rem;margin:4rem auto;padding:0 1.5rem;line-height:1.6;color:#111}h1{font-size:1.4rem}code{background:#f3f4f6;padding:.1em .4em;border-radius:.3em;font-size:.9em}.ok{color:#15803d}.err{color:#b91c1c}</style></head><body>${body}</body></html>`;
  return new NextResponse(html, { status, headers: { 'content-type': 'text/html; charset=utf-8' } });
}

export async function GET(): Promise<NextResponse> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const email = process.env.OWNER_EMAIL;
  // Baked constant wins (eject overwrites lib/siteConfig.ts per buyer); env is a
  // fallback. The Netlify [build.environment] route does not reach the function
  // runtime, so the constant is the load-bearing source — see lib/siteConfig.ts.
  const slug = SITE_SLUG || process.env.SITE_SLUG;

  const missing = (
    [
      ['NEXT_PUBLIC_SUPABASE_URL', url],
      ['SUPABASE_SERVICE_ROLE_KEY', serviceKey],
      ['OWNER_EMAIL', email],
      ['SITE_SLUG', slug],
    ] as const
  )
    .filter(([, v]) => !v)
    .map(([k]) => k);

  if (missing.length) {
    return page(
      'Not configured',
      `<h1 class="err">Not configured yet</h1><p>These environment variables are still missing:</p><p><code>${missing.join('</code> <code>')}</code></p><p>Set them in your host dashboard (step 4 of SETUP), redeploy, then open this link again.</p>`,
      500,
    );
  }

  const admin = createClient(url!, serviceKey!, { auth: { persistSession: false } });
  try {
    const res = await provisionOwner(admin, slug!, email!);
    if (res.status === 'already') {
      return page(
        'Editing already active',
        `<h1 class="ok">Editing is already active</h1><p>Your site <code>${slug}</code> already has an owner.</p><p>Go to your site, click the owner button in the top-right corner, and sign in with the email address you set as <code>OWNER_EMAIL</code>.</p>`,
      );
    }
    return page(
      'Editing activated',
      `<h1 class="ok">Editing activated ✓</h1><p>You are now the owner of <code>${slug}</code>.</p><p><strong>Next:</strong> go to your site, click the owner button in the top-right corner, and enter the email address you set as <code>OWNER_EMAIL</code>. You'll get a magic link by email — click it to log in and start editing.</p>`,
    );
  } catch (err) {
    // Server-side visibility only; the page stays generic.
    console.error('[owner/claim] failed:', err instanceof Error ? err.message : err);
    return page(
      'Activation failed',
      `<h1 class="err">Activation failed</h1><p>Something went wrong setting up the owner. Check that <code>db/schema.sql</code> ran without errors and that your <code>SUPABASE_SERVICE_ROLE_KEY</code> is correct, then open this link again.</p>`,
      500,
    );
  }
}
