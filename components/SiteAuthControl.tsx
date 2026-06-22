'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { supabaseBrowser } from '@/lib/supabaseBrowser';
import { isLight } from '@/lib/colorUtils';
import { useEditMode } from './EditModeProvider';
import { bannerExpiryUtcISO, bannerExpired } from '@/lib/bannerExpiry';
import CustomersPanel from './CustomersPanel';

// Engine chrome: the site-wide login / owner entry. On desktop it's a fixed
// top-right pill. On mobile it moves into the header's hamburger menu via the
// [data-wf-auth-slot] a nav exposes; if no such nav is present it falls back to
// a bottom-right pill.
//
// Ownership/auth state comes from EditModeProvider (single source of truth).
// demoEditing (showroom builds only) lets a non-owner enter the editor as a
// preview — edits show but never persist (EditModeProvider.saveOverride no-ops
// for non-owners). Ejected buyer builds pass demoEditing={false} so a buyer's
// live visitors never get the editor.
// Curated, DST-correct zone list: ~24 friendly entries instead of the full
// IANA catalog. Values are real region zones so "midnight" tracks daylight
// saving (a fixed UTC offset would drift an hour for half the year).
const TIMEZONES: { label: string; value: string }[] = [
  { label: 'US Eastern (New York)', value: 'America/New_York' },
  { label: 'US Central (Chicago)', value: 'America/Chicago' },
  { label: 'US Mountain (Denver)', value: 'America/Denver' },
  { label: 'Arizona (Phoenix, no DST)', value: 'America/Phoenix' },
  { label: 'US Pacific (Los Angeles)', value: 'America/Los_Angeles' },
  { label: 'Alaska (Anchorage)', value: 'America/Anchorage' },
  { label: 'Hawaii (Honolulu)', value: 'Pacific/Honolulu' },
  { label: 'Atlantic Canada (Halifax)', value: 'America/Halifax' },
  { label: 'Mexico City', value: 'America/Mexico_City' },
  { label: 'Brazil (São Paulo)', value: 'America/Sao_Paulo' },
  { label: 'Argentina (Buenos Aires)', value: 'America/Argentina/Buenos_Aires' },
  { label: 'UK & Ireland (London)', value: 'Europe/London' },
  { label: 'Central Europe (Berlin)', value: 'Europe/Berlin' },
  { label: 'Eastern Europe (Athens)', value: 'Europe/Athens' },
  { label: 'Moscow', value: 'Europe/Moscow' },
  { label: 'Gulf (Dubai)', value: 'Asia/Dubai' },
  { label: 'India (Kolkata)', value: 'Asia/Kolkata' },
  { label: 'Southeast Asia (Bangkok)', value: 'Asia/Bangkok' },
  { label: 'China & Singapore (Shanghai)', value: 'Asia/Shanghai' },
  { label: 'Japan & Korea (Tokyo)', value: 'Asia/Tokyo' },
  { label: 'Australia East (Sydney)', value: 'Australia/Sydney' },
  { label: 'Australia West (Perth)', value: 'Australia/Perth' },
  { label: 'New Zealand (Auckland)', value: 'Pacific/Auckland' },
  { label: 'UTC', value: 'UTC' },
];

export default function SiteAuthControl({ slug, brandColor, demoEditing = false }: { slug: string; brandColor?: string; demoEditing?: boolean }) {
  const color = brandColor || '#111827';
  const textColor = isLight(color) ? '#111827' : '#ffffff';
  const edit = useEditMode();

  const user = edit?.user ?? null;
  const isOwner = edit?.isOwner ?? false;

  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [mounted, setMounted] = useState(false);
  const [isDesktop, setIsDesktop] = useState(true);
  const [slotEl, setSlotEl] = useState<HTMLElement | null>(null);
  const [hasHost, setHasHost] = useState(false);

  const [bannerOpen, setBannerOpen] = useState(false);
  const [bEnabled, setBEnabled] = useState(false);
  const [bMessage, setBMessage] = useState('');
  const [bCtaText, setBCtaText] = useState('');
  const [bCtaLink, setBCtaLink] = useState('');
  const [bBusy, setBBusy] = useState(false);
  const [bErr, setBErr] = useState<string | null>(null);
  const [bHasActive, setBHasActive] = useState(false);
  const [bExpiresOn, setBExpiresOn] = useState('');
  const [bTimezone, setBTimezone] = useState('UTC');
  const [custOpen, setCustOpen] = useState(false);
  const [signedUp, setSignedUp] = useState(false);

  useEffect(() => {
    setMounted(true);
    const mq = window.matchMedia('(min-width: 768px)');
    const apply = () => setIsDesktop(mq.matches);
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, []);

  useEffect(() => {
    const scan = () => {
      setSlotEl(document.querySelector<HTMLElement>('[data-wf-auth-slot]'));
      setHasHost(!!document.querySelector('[data-wf-auth-host]'));
    };
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => mo.disconnect();
  }, []);

  async function sendLink() {
    setBusy(true); setStatus(null);
    try {
      const res = await fetch('/api/owner/request-link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug, email, redirectTo: window.location.href }),
      });
      // The response is byte-identical for owner vs. non-owner by design
      // (anti-enumeration) — we deliberately do NOT branch on it. The success
      // copy is fixed and covers both cases.
      await res.json().catch(() => ({}));
      setSignedUp(true);
    } catch {
      setStatus('Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  async function openBanner() {
    if (!isOwner) { setBErr(null); setBTimezone(Intl.DateTimeFormat().resolvedOptions().timeZone ?? 'UTC'); setBannerOpen(true); return; }
    setBannerOpen(true); setBErr(null); setBTimezone(Intl.DateTimeFormat().resolvedOptions().timeZone ?? 'UTC');
    const { data, error } = await supabaseBrowser
      .from('site_banners')
      .select('enabled, message, cta_text, cta_link, expires_on, timezone, expires_at')
      .eq('business_slug', slug)
      .maybeSingle();
    if (error) setBErr(error.message);
    if (data) {
      setBEnabled(!!data.enabled); setBMessage(data.message ?? ''); setBCtaText(data.cta_text ?? ''); setBCtaLink(data.cta_link ?? '');
      setBExpiresOn(data.expires_on ?? '');
      setBTimezone(data.timezone ?? Intl.DateTimeFormat().resolvedOptions().timeZone ?? 'UTC');
    }
    setBHasActive(!!data?.enabled && !bannerExpired(data?.expires_at));
  }
  async function saveBanner() {
    const expiresAt = bExpiresOn ? bannerExpiryUtcISO(bExpiresOn, bTimezone) : null;
    if (bEnabled && expiresAt && bannerExpired(expiresAt)) { setBErr('The end date is in the past.'); return; }
    const rawLink = bCtaLink.trim();
    // Owners type bare domains ("youtube.com"); as an href that resolves
    // relative to the page and 404s. Prefix https:// unless it's already a
    // URL with a scheme, an in-page anchor (#contact), a path (/about), or
    // tel:/mailto:.
    const ctaLink = !rawLink ? null
      : /^(https?:|tel:|mailto:|#|\/)/i.test(rawLink) ? rawLink
      : 'https://' + rawLink;
    if (!isOwner) {
      window.dispatchEvent(new CustomEvent('wf-demo-banner', { detail: { enabled: bEnabled, message: bMessage.trim(), cta_text: bCtaText.trim() || null, cta_link: ctaLink, expires_at: expiresAt } }));
      setBannerOpen(false);
      return;
    }
    setBBusy(true); setBErr(null);
    const { error } = await supabaseBrowser.from('site_banners').upsert(
      {
        business_slug: slug,
        enabled: bEnabled,
        message: bMessage.trim(),
        cta_text: bCtaText.trim() || null,
        cta_link: ctaLink,
        expires_on: bExpiresOn || null,
        timezone: bExpiresOn ? bTimezone : null,
        expires_at: expiresAt,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'business_slug' }
    );
    setBBusy(false);
    if (error) { setBErr(error.message); return; }
    setBannerOpen(false);
    window.location.reload();
  }

  async function signOut() {
    if (edit) edit.setMode('off');
    await supabaseBrowser.auth.signOut();
    setOpen(false);
  }

  const label = isOwner
    ? (edit?.editing ? 'Editing' : 'Owner')
    : edit?.editing
      ? 'Previewing'
      : user ? 'Account' : 'Stay in touch';

  const panelBody = (
    <>
      {!user ? (
        <>
          <p className="text-sm font-semibold">Stay in touch</p>
          <p className="mt-1 text-xs text-zinc-500">Drop your email for occasional updates. Own this site? Enter your owner email and we&apos;ll send you a link to manage it.</p>
          {!signedUp ? (
            <>
              <input
                type="email"
                placeholder="you@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mb-2 mt-3 w-full rounded-lg border border-black/15 px-3 py-2 text-sm outline-none focus:border-black/40"
              />
              <button
                onClick={sendLink}
                disabled={busy || !email}
                className="w-full rounded-lg px-3 py-2 text-sm font-medium disabled:opacity-40"
                style={{ backgroundColor: color, color: textColor }}
              >
                {busy ? 'Working…' : 'Continue'}
              </button>
              {status && <p className="mt-2 text-center text-xs text-zinc-600">{status}</p>}
            </>
          ) : (
            <div className="mt-2 rounded-xl bg-zinc-50 px-3 py-4 text-center">
              <p className="text-sm font-semibold">✓ Thanks! If you&apos;re the site owner, check your inbox for your login link — otherwise, you&apos;re on the list and we&apos;ll be in touch.</p>
              <p className="mt-2 text-[11px] text-zinc-400">Used the wrong email? Reload the page to try again.</p>
            </div>
          )}
        </>
      ) : (
        <>
          <p className="text-sm font-semibold">{isOwner ? 'Owner' : 'Signed in'}</p>
          <p className="mt-1 truncate text-xs text-zinc-500">{user.email}</p>
          {isOwner && (
            edit?.mode === 'off' ? (
              <>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button
                  className="rounded-lg px-3 py-2 text-sm font-medium"
                  style={{ backgroundColor: color, color: textColor }}
                  onClick={() => { edit?.setMode('text'); setOpen(false); }}
                >
                  Edit text
                </button>
                <button
                  className="rounded-lg px-3 py-2 text-sm font-medium"
                  style={{ backgroundColor: color, color: textColor }}
                  onClick={() => { edit?.setMode('image'); setOpen(false); }}
                >
                  Edit images
                </button>
              </div>
              <button className="mt-2 w-full rounded-lg px-3 py-2 text-sm font-medium" style={{ backgroundColor: color, color: textColor }} onClick={() => { edit?.setMode('link'); setOpen(false); }}>Edit links</button>
              <button className="mt-2 w-full rounded-lg border border-black/15 px-3 py-2 text-sm font-medium hover:border-black/40" onClick={() => { setOpen(false); openBanner(); }}>Special offer…</button>
              <button className="mt-2 w-full rounded-lg border border-black/15 px-3 py-2 text-sm font-medium hover:border-black/40" onClick={() => { setOpen(false); setCustOpen(true); }}>Customers…</button>
              </>
            ) : (
              <button
                className="mt-3 w-full rounded-lg px-3 py-2 text-sm font-medium"
                style={{ backgroundColor: color, color: textColor }}
                onClick={() => { edit?.setMode('off'); setOpen(false); }}
              >
                Stop editing
              </button>
            )
          )}
          <button
            onClick={signOut}
            className="mt-2 w-full rounded-lg border border-black/15 px-3 py-2 text-sm hover:border-black/40"
          >
            Sign out
          </button>
          {status && <p className="mt-2 text-center text-xs text-zinc-600">{status}</p>}
        </>
      )}

      {edit && demoEditing && !isOwner && edit.mode === 'off' && (
        <>
          <p className="mb-1 mt-3 text-center text-[11px] text-zinc-400">Just browsing? Preview the editor.</p>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => { edit.setMode('text'); setOpen(false); }}
              className="rounded-lg border border-black/15 px-3 py-2 text-sm font-medium hover:border-black/40"
            >
              Try text editing
            </button>
            <button
              onClick={() => { edit.setMode('image'); setOpen(false); }}
              className="rounded-lg border border-black/15 px-3 py-2 text-sm font-medium hover:border-black/40"
            >
              Try image editing
            </button>
          </div>
          <button onClick={() => { edit.setMode('link'); setOpen(false); }} className="mt-2 w-full rounded-lg border border-black/15 px-3 py-2 text-sm font-medium hover:border-black/40">Try editing links</button>
          <button onClick={() => { setOpen(false); openBanner(); }} className="mt-2 w-full rounded-lg border border-black/15 px-3 py-2 text-sm font-medium hover:border-black/40">Try the special offer banner</button>
          <button onClick={() => { setOpen(false); setCustOpen(true); }} className="mt-2 w-full rounded-lg border border-black/15 px-3 py-2 text-sm font-medium hover:border-black/40">See the customer list</button>
        </>
      )}
    </>
  );

  const floatingPill = (posClasses: string, reverse: boolean) => (
    <div className={`fixed z-[10000] flex ${reverse ? 'flex-col-reverse' : 'flex-col'} items-end gap-2 text-sm ${posClasses}`}>
      <button
        onClick={() => { setOpen((v) => !v); setStatus(null); }}
        className="rounded-full px-4 py-2 font-medium shadow-lg"
        style={{ backgroundColor: color, color: textColor }}
      >
        {label}
      </button>
      {open && (
        <div className="w-72 rounded-2xl border border-black/10 bg-white p-4 text-zinc-900 shadow-2xl">
          {panelBody}
        </div>
      )}
    </div>
  );

  const slotPanel = (
    <div className="w-full text-sm" data-wf-noedit>
      <button
        onClick={() => { setOpen((v) => !v); setStatus(null); }}
        className="block w-full rounded-full px-4 py-3 text-center font-semibold"
        style={{ backgroundColor: color, color: textColor }}
      >
        {label}
      </button>
      {open && (
        <div className="mt-2 rounded-2xl border border-black/10 bg-white p-4 text-zinc-900 shadow-xl">
          {panelBody}
        </div>
      )}
    </div>
  );

  return (
    <>
      {edit?.editing && (
        <div className="fixed bottom-4 left-1/2 z-[10000] flex -translate-x-1/2 items-center gap-3 rounded-full border border-black/10 bg-white px-4 py-2 text-sm text-zinc-900 shadow-2xl md:bottom-auto md:top-4">
          <span>
            {!isOwner
              ? (edit.mode === 'image'
                  ? 'Demo — tap the icon on any image to replace it. Changes are not saved.'
                  : edit.mode === 'link'
                    ? 'Demo — tap the icon on any link or button to change where it goes. Changes are not saved.'
                    : 'Demo — click highlighted text to edit. Changes are not saved.')
              : edit.mode === 'image'
                ? 'Editing images — tap the icon on any image to replace it.'
                : edit.mode === 'link'
                  ? 'Editing links — tap the icon on any link or button to change where it goes.'
                  : 'Editing text — click highlighted text to change it.'}
          </span>
          <button
            onClick={() => edit.setMode('off')}
            className="rounded-full px-3 py-1 text-xs font-medium"
            style={{ backgroundColor: color, color: textColor }}
          >
            Done
          </button>
        </div>
      )}

      {mounted &&
        (isDesktop
          ? floatingPill('right-4 top-4', false)
          : slotEl
            ? createPortal(slotPanel, slotEl)
            : hasHost
              ? null
              : floatingPill('right-4 bottom-4', true))}

      {bannerOpen && (isOwner || demoEditing) && (
        <div className="fixed inset-0 z-[10001] flex items-center justify-center bg-black/50 p-4" onClick={() => setBannerOpen(false)}>
          <div className="w-full max-w-sm rounded-2xl bg-white p-5 text-zinc-900 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <p className="text-base font-semibold">Special offer banner</p>
            <p className="mt-1 text-xs text-zinc-500">A strip across the top of your site. Turn it on for a promotion, off when it ends.</p>
            {!isOwner && <p className="mt-1 text-xs text-amber-600">Preview — your banner shows for you only and isn't saved.</p>}
            <label className="mt-3 flex items-center gap-2 text-sm">
              <input type="checkbox" checked={bEnabled} onChange={(e) => setBEnabled(e.target.checked)} />
              Show the banner
            </label>
            <input type="text" value={bMessage} onChange={(e) => setBMessage(e.target.value)} placeholder="Spring special: 20% off through May" className="mt-3 w-full rounded-lg border border-black/15 px-3 py-2 text-sm outline-none focus:border-black/40" />
            <div className="mt-2 flex gap-2">
              <input type="text" value={bCtaText} onChange={(e) => setBCtaText(e.target.value)} placeholder="Button text (optional)" className="w-1/2 rounded-lg border border-black/15 px-3 py-2 text-sm outline-none focus:border-black/40" />
              <input type="text" value={bCtaLink} onChange={(e) => setBCtaLink(e.target.value)} placeholder="#contact or https://…" className="w-1/2 rounded-lg border border-black/15 px-3 py-2 text-sm outline-none focus:border-black/40" />
            </div>
            <label className="mt-3 block text-xs font-medium text-zinc-600">Last day of the offer (optional)</label>
            <div className="mt-1 flex gap-2">
              <input type="date" value={bExpiresOn} onChange={(e) => setBExpiresOn(e.target.value)} className="w-1/2 rounded-lg border border-black/15 px-3 py-2 text-sm outline-none focus:border-black/40" />
              <select value={bTimezone} onChange={(e) => setBTimezone(e.target.value)} className="w-1/2 rounded-lg border border-black/15 px-3 py-2 text-sm outline-none focus:border-black/40">
                {!TIMEZONES.some((t) => t.value === bTimezone) && <option value={bTimezone}>{bTimezone.replace(/_/g, ' ')}</option>}
                {TIMEZONES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
            </div>
            <p className="mt-1 text-xs text-zinc-500">The offer stays up through this whole day in your timezone, then disappears automatically. Leave empty for no end date.</p>
            {bErr && <p className="mt-2 text-xs text-red-600">{bErr}</p>}
            {bHasActive && (
              <button
                onClick={async () => { setBEnabled(false); setBBusy(true); const { error } = await supabaseBrowser.from('site_banners').update({ enabled: false, updated_at: new Date().toISOString() }).eq('business_slug', slug); setBBusy(false); if (error) { setBErr(error.message); return; } setBannerOpen(false); window.location.reload(); }}
                disabled={bBusy}
                className="mt-3 w-full rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 hover:border-red-400 disabled:opacity-40"
              >
                End this offer now
              </button>
            )}
            <div className="mt-4 flex justify-end gap-2">
              <button onClick={() => setBannerOpen(false)} className="rounded-lg border border-black/15 px-4 py-2 text-sm hover:border-black/40">Cancel</button>
              <button onClick={saveBanner} disabled={bBusy || (bEnabled && !bMessage.trim())} className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-40">{bBusy ? 'Saving…' : 'Save'}</button>
            </div>
          </div>
        </div>
      )}

      <CustomersPanel slug={slug} isOwner={isOwner} open={custOpen} onClose={() => setCustOpen(false)} />
    </>
  );
}
