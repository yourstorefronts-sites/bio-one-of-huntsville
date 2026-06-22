import type { SupabaseClient, User } from '@supabase/supabase-js';

// Owner provisioning for a self-deployed site.
//
// This is a faithful port of the operator-side provisionOwner in
// webfactory-builder (src/outreach/ownerProvisioner.js). KEEP THE TWO IN
// LOCKSTEP: same find-or-create-user + upsert-site_owners logic, so a buyer who
// claims their own site lands in exactly the ownership state the operator flow
// produces. The operator runs that version at provision time with a service
// client; the buyer's deployment runs this version once via /api/owner/claim.
//
// Idempotent at the slug level: if the slug already has any owner row, this is a
// no-op (status 'already') and never creates a second auth user or owner row.

export type ClaimResult =
  | { status: 'already'; userId: null }
  | { status: 'claimed'; userId: string };

export async function provisionOwner(
  admin: SupabaseClient,
  slug: string,
  email: string,
): Promise<ClaimResult> {
  const e = String(email ?? '').trim().toLowerCase();
  const s = String(slug ?? '').trim();
  if (!s || !e || !/.+@.+\..+/.test(e)) {
    throw new Error('provisionOwner: valid slug and email required');
  }

  // Idempotent guard: a slug that already has an owner is left untouched.
  const { data: existing } = await admin
    .from('site_owners')
    .select('id')
    .eq('business_slug', s)
    .limit(1)
    .maybeSingle();
  if (existing) return { status: 'already', userId: null };

  // Find-or-create the auth user (mirror of the operator flow).
  let userId: string | null = null;
  const { data: created, error: createErr } = await admin.auth.admin.createUser({
    email: e,
    email_confirm: true,
  });
  if (!createErr) {
    userId = created.user.id;
  } else {
    // Probably already registered — look the user up by email (paginated;
    // single-tenant DB so user counts are tiny).
    for (let page = 1; page <= 20 && !userId; page++) {
      const { data: list, error: listErr } = await admin.auth.admin.listUsers({ page, perPage: 200 });
      if (listErr) throw listErr;
      const users: User[] = list?.users ?? [];
      const hit = users.find((u) => (u.email ?? '').toLowerCase() === e);
      if (hit) userId = hit.id;
      if (users.length < 200) break;
    }
    if (!userId) {
      throw new Error(`provisionOwner: createUser failed (${createErr.message}) and no existing user found for ${e}`);
    }
  }

  const { error: upsertErr } = await admin.from('site_owners').upsert(
    { business_slug: s, owner_user_id: userId, owner_email: e },
    { onConflict: 'business_slug,owner_user_id' },
  );
  if (upsertErr) throw upsertErr;
  return { status: 'claimed', userId };
}
