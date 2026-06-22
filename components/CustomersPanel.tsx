'use client';

import { useEffect, useState } from 'react';
import { supabaseBrowser } from '@/lib/supabaseBrowser';

type Row = { email: string; created_at: string };

// Owner-facing customer list: emails captured by the sign-up pill (and later,
// contact forms — see client_signups.source). RLS (cs_select_owner) means a
// non-owner's fetch returns zero rows, so the demo path uses local sample
// data and never sees real PII. "Copy emails" yields a comma-separated list
// that pastes straight into an email client's BCC field.
const DEMO_ROWS: Row[] = [
  { email: 'jane.doe@example.com', created_at: '2026-05-02T14:10:00Z' },
  { email: 'mike@samplemail.com', created_at: '2026-05-21T09:45:00Z' },
  { email: 'rosa.g@example.org', created_at: '2026-06-04T18:30:00Z' },
];

export default function CustomersPanel({ slug, isOwner, open, onClose }: { slug: string; isOwner: boolean; open: boolean; onClose: () => void }) {
  const [rows, setRows] = useState<Row[]>([]);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) { setCopied(false); return; }
    if (!isOwner) { setRows(DEMO_ROWS); return; }
    let active = true;
    (async () => {
      setLoading(true); setErr(null);
      const { data, error } = await supabaseBrowser
        .from('client_signups')
        .select('email, created_at')
        .eq('business_slug', slug)
        .order('created_at', { ascending: false });
      if (!active) return;
      setLoading(false);
      if (error) { setErr(error.message); return; }
      setRows(data ?? []);
    })();
    return () => { active = false; };
  }, [open, isOwner, slug]);

  async function copyAll() {
    try {
      await navigator.clipboard.writeText(rows.map((r) => r.email).join(', '));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setErr('Copy failed — your browser may be blocking clipboard access.');
    }
  }

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[10001] flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div className="flex max-h-[80vh] w-full max-w-sm flex-col rounded-2xl bg-white p-5 text-zinc-900 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <p className="text-base font-semibold">Your customers</p>
        <p className="mt-1 text-xs text-zinc-500">People who signed up through your site, newest first.</p>
        {!isOwner && <p className="mt-1 text-xs text-amber-600">Preview — sample data. Your real customer list appears here.</p>}
        {err && <p className="mt-2 text-xs text-red-600">{err}</p>}
        <div className="mt-3 min-h-0 flex-1 overflow-y-auto rounded-lg border border-black/10">
          {loading ? (
            <p className="p-3 text-sm text-zinc-500">Loading…</p>
          ) : rows.length === 0 ? (
            <p className="p-3 text-sm text-zinc-500">No sign-ups yet. They'll show up here as people join.</p>
          ) : (
            rows.map((r) => (
              <div key={r.email + r.created_at} className="flex items-baseline justify-between gap-3 border-b border-black/5 px-3 py-2 last:border-b-0">
                <span className="truncate text-sm">{r.email}</span>
                <span className="shrink-0 text-xs text-zinc-400">{new Date(r.created_at).toLocaleDateString()}</span>
              </div>
            ))
          )}
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <button onClick={onClose} className="rounded-lg border border-black/15 px-4 py-2 text-sm hover:border-black/40">Close</button>
          <button onClick={copyAll} disabled={rows.length === 0} className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-40">{copied ? 'Copied!' : 'Copy emails'}</button>
        </div>
      </div>
    </div>
  );
}
