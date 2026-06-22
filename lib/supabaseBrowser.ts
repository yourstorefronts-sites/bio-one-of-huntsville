'use client';

import { createClient, processLock } from '@supabase/supabase-js';

// Browser-only auth client. The server render path keeps using lib/supabaseClient.ts
// (anon, no session). This instance owns the owner's session in localStorage and uses
// implicit flow so magic-link tokens are auto-detected from the redirect URL on load.
export const supabaseBrowser = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  {
    auth: {
      flowType: 'implicit',
      detectSessionInUrl: true,
      persistSession: true,
      autoRefreshToken: true,
      // Use the in-process lock instead of navigator.locks. The default
      // cross-tab Web Lock can deadlock itself: an initialization callback
      // that never settles leaves lock:sb-<ref>-auth-token held forever,
      // and every later auth op (getUser, token attach for queries) hangs
      // silently — frozen "Sign up" pill, blank owner modal, no errors.
      // Observed live (1 held / 0 pending, single tab). Single-owner sites
      // don't need cross-tab refresh coordination; a rare refresh race is
      // recoverable, a deadlocked client is not.
      lock: processLock,
    },
  }
);
