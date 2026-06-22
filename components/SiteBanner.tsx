'use client';

import { useEffect, useRef, useState } from 'react';
import { supabaseBrowser } from '@/lib/supabaseBrowser';
import { isLight } from '@/lib/colorUtils';
import { useEditMode } from './EditModeProvider';
import { bannerExpired } from '@/lib/bannerExpiry';

type Banner = { enabled: boolean; message: string; cta_text: string | null; cta_link: string | null; expires_at?: string | null };

// Owner-controlled special-offer strip. Fixed at the very top of the viewport,
// ABOVE the floating navbar (z-60 vs the navbar's z-50). It publishes its own
// height as --wf-banner-offset on <html>; top-anchored fixed chrome (the navbar)
// adds that var to its top offset, and the in-flow spacer below pushes the page
// content down by the same amount — so an enabled banner behaves like an extra
// always-on-screen section above the header. Banner off => var removed => the
// page renders exactly as without the feature.
//
// The strip itself carries NO controls. Cancellation happens through the
// Special offer modal in SiteAuthControl — owner: "End this offer now" or
// uncheck + Save; demo: uncheck + Save (or just reload, nothing persists).
export default function SiteBanner({ brandColor }: { brandColor?: string }) {
  const edit = useEditMode();
  const slug = edit?.slug;
  const [banner, setBanner] = useState<Banner | null>(null);
  const [shown, setShown] = useState(false);
  const stripRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!slug) return;
    let active = true;
    (async () => {
      try {
        const { data } = await supabaseBrowser
          .from('site_banners')
          .select('enabled, message, cta_text, cta_link, expires_at')
          .eq('business_slug', slug)
          .maybeSingle();
        if (active && data?.enabled && data.message && !bannerExpired(data.expires_at)) {
          setBanner(data as Banner);
          requestAnimationFrame(() => setShown(true));
        }
      } catch { /* no banner on any failure */ }
    })();
    return () => { active = false; };
  }, [slug]);

  // Demo preview: SiteAuthControl dispatches wf-demo-banner with the form's
  // content; the strip shows it locally without any DB write.
  useEffect(() => {
    const onDemo = (e: Event) => {
      const d = (e as CustomEvent).detail as Banner;
      if (d?.enabled && d.message && !bannerExpired(d.expires_at)) { setBanner(d); requestAnimationFrame(() => setShown(true)); }
      else { setBanner(null); }
    };
    window.addEventListener('wf-demo-banner', onDemo);
    return () => window.removeEventListener('wf-demo-banner', onDemo);
  }, []);

  // Publish the strip's height while it is visible; remove on hide/unmount.
  useEffect(() => {
    const root = document.documentElement;
    if (!banner) { root.style.removeProperty('--wf-banner-offset'); return; }
    const el = stripRef.current;
    if (!el) return;
    const publish = () => root.style.setProperty('--wf-banner-offset', el.offsetHeight + 'px');
    publish();
    const ro = new ResizeObserver(publish);
    ro.observe(el);
    return () => { ro.disconnect(); root.style.removeProperty('--wf-banner-offset'); };
  }, [banner]);

  // If the cutoff passes while the page is open, slide the strip away live.
  useEffect(() => {
    if (!banner?.expires_at) return;
    const ms = Date.parse(banner.expires_at) - Date.now();
    if (ms <= 0) { setBanner(null); return; }
    if (ms > 2_147_483_000) return; // beyond setTimeout range; a reload will handle it
    const t = setTimeout(() => setBanner(null), ms);
    return () => clearTimeout(t);
  }, [banner]);

  if (!banner) return null;
  const bg = brandColor || '#111827';
  const textColor = isLight(bg) ? '#111827' : '#ffffff';
  const inner = (
    <>
      {banner.message}
      {banner.cta_text && <span className="ml-2 underline">{banner.cta_text}</span>}
    </>
  );
  const cls = 'block w-full py-2.5 text-center text-sm font-bold tracking-wide transition-opacity hover:opacity-90 md:py-3 md:text-base';
  return (
    <>
      <div
        ref={stripRef}
        data-wf-noedit
        className="fixed left-0 right-0 top-0 z-[60] w-full"
        style={{ transform: shown ? 'translateY(0)' : 'translateY(-100%)', transition: 'transform 0.5s cubic-bezier(0.22, 1, 0.36, 1)' }}
      >
        {banner.cta_link ? (
          <a href={banner.cta_link} className={cls} style={{ backgroundColor: bg, color: textColor }}>{inner}</a>
        ) : (
          <div className={cls} style={{ backgroundColor: bg, color: textColor }}>{inner}</div>
        )}
      </div>
      <div aria-hidden style={{ height: 'var(--wf-banner-offset, 0px)' }} />
    </>
  );
}
