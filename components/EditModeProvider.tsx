'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { supabaseBrowser } from '@/lib/supabaseBrowser';
import type { User } from '@supabase/supabase-js';

export type EditMode = 'off' | 'text' | 'image' | 'link';

type EditModeValue = {
  mode: EditMode;
  setMode: (m: EditMode) => void;
  editing: boolean; // derived convenience: any edit mode is active
  slug: string;
  pageRoute: string;
  user: User | null;
  isOwner: boolean;
  saveOverride: (sectionIndex: number, component: string, propPath: string, value: unknown) => Promise<{ error: string | null }>;
  undoOverride: (sectionIndex: number, propPath: string) => Promise<{ error: string | null; restored: unknown }>;
  restoreOriginal: (sectionIndex: number, propPath: string) => Promise<{ error: string | null }>;
};

const EditModeContext = createContext<EditModeValue | null>(null);

export function useEditMode() {
  return useContext(EditModeContext);
}

// Dev-only editability diagnostics flag. Append ?wfdebug to any page URL to
// enable. Matches the per-file derivation in SectionEditor/ImageEditor. When
// absent, the debug hook below is a no-op and never touches window.
const WF_EDIT_DEBUG = typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('wfdebug');

export function EditModeProvider({
  slug,
  pageRoute,
  children,
}: {
  slug: string;
  pageRoute: string;
  children: ReactNode;
}) {
  const [mode, setMode] = useState<EditMode>('off');
  const editing = mode !== 'off';

  // Ownership resolves here so the auth control and the editors share one
  // source of truth. site_owners RLS (owner_user_id = auth.uid()) means the
  // row only returns for the actual owner of this slug, so a non-owner — or
  // anon — reads as not-owner.
  const [user, setUser] = useState<User | null>(null);
  const [isOwner, setIsOwner] = useState(false);

  useEffect(() => {
    let active = true;
    async function resolve() {
      const { data: { user } } = await supabaseBrowser.auth.getUser();
      // The magic-link landing leaves an auth hash (#access_token=... or
      // #error=otp_expired...) in the URL, and supabase-js does not reliably
      // remove it. A later reload then re-processes the stale fragment, which
      // can drop the live session or leave the auth client wedged (blank
      // owner modal, vanished banner). Strip it once auth has had its pass.
      if (typeof window !== 'undefined') {
        const h = window.location.hash;
        if (h && /access_token=|refresh_token=|error_code=|error=|type=magiclink|type=recovery/.test(h)) {
          window.history.replaceState(null, '', window.location.pathname + window.location.search);
        }
      }
      if (!active) return;
      setUser(user ?? null);
      if (user) {
        const { data } = await supabaseBrowser
          .from('site_owners')
          .select('business_slug')
          .eq('business_slug', slug)
          .maybeSingle();
        if (active) setIsOwner(!!data);
      } else {
        setIsOwner(false);
      }
    }
    resolve();
    const { data: sub } = supabaseBrowser.auth.onAuthStateChange(() => resolve());
    return () => { active = false; sub.subscription.unsubscribe(); };
  }, [slug]);

  // Dev-only: under ?wfdebug, let a headless verifier drive the editor scans
  // without auth or UI. Flag-gated — owners/visitors never see this otherwise.
  // Only toggles the visual scan; saveOverride stays owner-gated.
  useEffect(() => {
    if (!WF_EDIT_DEBUG) return;
    const w = window as any;
    w.__WF_SETMODE__ = (m: EditMode) => setMode(m); // 'text' | 'image' | 'off'
    return () => { delete w.__WF_SETMODE__; };
  }, [setMode]);

  // Persist an owner edit. For anyone who isn't the owner of this slug this is
  // a no-op success: the editor's DOM change still shows (the prospect demo),
  // but nothing is written, so it resets on reload. content_overrides write RLS
  // would reject a non-owner anyway; short-circuiting keeps the demo smooth
  // instead of surfacing an RLS error.
  async function saveOverride(sectionIndex: number, component: string, propPath: string, value: unknown) {
    if (!isOwner) return { error: null };
    // Capture the value being replaced so this single edit can be undone.
    const { data: existing } = await supabaseBrowser
      .from('content_overrides')
      .select('value')
      .eq('business_slug', slug)
      .eq('page_route', pageRoute)
      .eq('section_index', sectionIndex)
      .eq('prop_path', propPath)
      .maybeSingle();
    const { error } = await supabaseBrowser.from('content_overrides').upsert(
      {
        business_slug: slug,
        page_route: pageRoute,
        section_index: sectionIndex,
        component,
        prop_path: propPath,
        value,
        previous_value: existing ? existing.value : null,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'business_slug,page_route,section_index,prop_path' }
    );
    return { error: error?.message ?? null };
  }

  // Undo the most recent edit to one field. If a prior value exists, swap it
  // back in and clear the history (single level). If not (the field's only edit
  // was its first), delete the override so the generated original renders.
  // Returns the value to show live: a prior value, or null when the row was
  // deleted (the editor restores the original it already holds).
  async function undoOverride(sectionIndex: number, propPath: string) {
    if (!isOwner) return { error: null, restored: undefined };
    const { data: row } = await supabaseBrowser
      .from('content_overrides')
      .select('value, previous_value')
      .eq('business_slug', slug)
      .eq('page_route', pageRoute)
      .eq('section_index', sectionIndex)
      .eq('prop_path', propPath)
      .maybeSingle();
    if (!row) return { error: null, restored: undefined };
    if (row.previous_value == null) {
      const { error } = await supabaseBrowser
        .from('content_overrides')
        .delete()
        .eq('business_slug', slug)
        .eq('page_route', pageRoute)
        .eq('section_index', sectionIndex)
        .eq('prop_path', propPath);
      return { error: error?.message ?? null, restored: null };
    }
    const { error } = await supabaseBrowser
      .from('content_overrides')
      .update({ value: row.previous_value, previous_value: null, updated_at: new Date().toISOString() })
      .eq('business_slug', slug)
      .eq('page_route', pageRoute)
      .eq('section_index', sectionIndex)
      .eq('prop_path', propPath);
    return { error: error?.message ?? null, restored: row.previous_value };
  }

  // Drop the override entirely so the generated baseline renders again.
  async function restoreOriginal(sectionIndex: number, propPath: string) {
    if (!isOwner) return { error: null };
    const { error } = await supabaseBrowser
      .from('content_overrides')
      .delete()
      .eq('business_slug', slug)
      .eq('page_route', pageRoute)
      .eq('section_index', sectionIndex)
      .eq('prop_path', propPath);
    return { error: error?.message ?? null };
  }

  return (
    <EditModeContext.Provider value={{ mode, setMode, editing, slug, pageRoute, user, isOwner, saveOverride, undoOverride, restoreOriginal }}>
      {children}
    </EditModeContext.Provider>
  );
}
