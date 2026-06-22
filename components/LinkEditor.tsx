'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useEditMode } from './EditModeProvider';
import { getByPath } from '@/lib/getByPath';

type Block = { componentName: string; props: Record<string, any> };
type Target = { id: number; el: HTMLElement; sectionIndex: number; component: string; path: string; kind: 'href' | 'tel' | 'email'; currentHref: string };

// Page-level editor for link/button TARGETS. Mirrors ImageEditor: in 'link' mode
// it scans [data-wf-href] (direct URL) plus [data-wf-tel]/[data-wf-email] (contact
// value) markers, overlays a chip, and opens a modal that saves through saveOverride.
// For tel/email the edited value is the phone number / email written to its source
// prop (the component recomputes the tel:/mailto: href), not a raw URL.
// Navigation through a marked link is suppressed while the mode is active.
// Page-navigation links (nav menu, logo, footer nav columns) carry NO marker by
// design, so they can't be retargeted here.
export default function LinkEditor({ blocks }: { blocks: Block[] }) {
  const edit = useEditMode();
  const active = edit?.mode === 'link';

  const [targets, setTargets] = useState<Target[]>([]);
  const [rects, setRects] = useState<Record<number, DOMRect>>({});
  const [activeId, setActiveId] = useState<number | null>(null);
  const [value, setValue] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const idRef = useRef(0);

  useEffect(() => {
    if (!active) { setTargets([]); setRects({}); setActiveId(null); return; }
    const found: Target[] = [];
    const seen = new Set<HTMLElement>();
    const cleanups: (() => void)[] = [];
    document.querySelectorAll<HTMLElement>('[data-wf-section-index] [data-wf-href], [data-wf-section-index] [data-wf-tel], [data-wf-section-index] [data-wf-email]').forEach((el) => {
      if (seen.has(el)) return;
      const kind: 'href' | 'tel' | 'email' = el.hasAttribute('data-wf-tel') ? 'tel' : el.hasAttribute('data-wf-email') ? 'email' : 'href';
      const path = el.getAttribute('data-wf-' + kind);
      if (!path) return;
      const wrapper = el.closest('[data-wf-section-index]') as HTMLElement | null;
      if (!wrapper) return;
      const sectionIndex = Number(wrapper.dataset.wfSectionIndex);
      if (!Number.isFinite(sectionIndex)) return;
      const block = blocks[sectionIndex];
      if (!block) return;
      const rawHref = el.getAttribute('href') || '';
      const current = kind === 'tel' ? rawHref.replace(/^tel:/, '') : kind === 'email' ? rawHref.replace(/^mailto:/, '') : rawHref;
      seen.add(el);
      found.push({ id: idRef.current++, el, sectionIndex, component: wrapper.dataset.wfSectionComponent || block.componentName, path, kind, currentHref: current });
      const suppressNav = (e: MouseEvent) => { e.preventDefault(); e.stopPropagation(); };
      el.addEventListener('click', suppressNav, true);
      cleanups.push(() => el.removeEventListener('click', suppressNav, true));
    });
    setTargets(found);
    return () => cleanups.forEach((c) => c());
  }, [active, blocks]);

  const measure = useCallback(() => {
    setRects(() => {
      const next: Record<number, DOMRect> = {};
      for (const t of targets) next[t.id] = t.el.getBoundingClientRect();
      return next;
    });
  }, [targets]);

  useEffect(() => {
    if (!active) return;
    measure();
    let raf = 0;
    const onScroll = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(measure); };
    window.addEventListener('scroll', onScroll, true);
    window.addEventListener('resize', onScroll);
    const interval = window.setInterval(measure, 500);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll, true);
      window.removeEventListener('resize', onScroll);
      window.clearInterval(interval);
    };
  }, [active, measure]);

  if (!active || !edit) return null;

  const activeTarget = targets.find((t) => t.id === activeId) || null;
  const openModal = (t: Target) => { setActiveId(t.id); setValue(t.currentHref); setErr(null); };
  const closeModal = () => { setActiveId(null); setValue(''); setErr(null); };

  const originalFor = (t: Target) => getByPath(blocks[t.sectionIndex]?.props, t.path);
  const applyRestored = (t: Target, raw: unknown) => {
    const s = raw == null ? '' : String(raw);
    const live = t.kind === 'tel' ? (s ? 'tel:' + s.replace(/\D/g, '') : '') : t.kind === 'email' ? (s ? 'mailto:' + s : '') : s;
    if (live) t.el.setAttribute('href', live); else t.el.removeAttribute('href');
    setTargets((ts) => ts.map((x) => (x.id === t.id ? { ...x, currentHref: s } : x)));
  };

  const save = async () => {
    if (!activeTarget) return;
    const next = value.trim();
    if (!next) return;
    setBusy(true); setErr(null);
    const { error } = await edit.saveOverride(activeTarget.sectionIndex, activeTarget.component, activeTarget.path, next);
    setBusy(false);
    if (error) { setErr(error); return; }
    const liveHref = activeTarget.kind === 'tel' ? 'tel:' + next.replace(/\D/g, '') : activeTarget.kind === 'email' ? 'mailto:' + next : next;
    activeTarget.el.setAttribute('href', liveHref);
    setTargets((ts) => ts.map((t) => (t.id === activeTarget.id ? { ...t, currentHref: next } : t)));
    closeModal();
  };

  const undo = async () => {
    if (!activeTarget) return;
    if (!edit.isOwner) { applyRestored(activeTarget, originalFor(activeTarget)); closeModal(); return; }
    setBusy(true); setErr(null);
    const { error, restored } = await edit.undoOverride(activeTarget.sectionIndex, activeTarget.path);
    setBusy(false);
    if (error) { setErr(error); return; }
    if (restored === undefined) { closeModal(); return; }
    applyRestored(activeTarget, restored === null ? originalFor(activeTarget) : restored);
    closeModal();
  };
  const restore = async () => {
    if (!activeTarget) return;
    if (!edit.isOwner) { applyRestored(activeTarget, originalFor(activeTarget)); closeModal(); return; }
    setBusy(true); setErr(null);
    const { error } = await edit.restoreOriginal(activeTarget.sectionIndex, activeTarget.path);
    setBusy(false);
    if (error) { setErr(error); return; }
    applyRestored(activeTarget, originalFor(activeTarget));
    closeModal();
  };

  return (
    <>
      <div className="pointer-events-none fixed inset-0 z-[9998]">
        {targets.map((t) => {
          const r = rects[t.id];
          if (!r || r.width < 8 || r.height < 8) return null;
          return (
            <button key={t.id} type="button" onClick={() => openModal(t)} className="pointer-events-auto absolute flex h-9 w-9 items-center justify-center rounded-full bg-black/80 text-white shadow-lg ring-2 ring-white" style={{ top: r.top + 8, left: r.left + r.width - 44 }} aria-label="Change where this links" title="Change where this links">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
              </svg>
            </button>
          );
        })}
      </div>
      {activeTarget && (
        <div className="fixed inset-0 z-[10001] flex items-center justify-center bg-black/50 p-4" onClick={closeModal}>
          <div className="w-full max-w-sm rounded-2xl bg-white p-5 text-zinc-900 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <p className="text-base font-semibold">{activeTarget.kind === 'tel' ? 'Phone number' : activeTarget.kind === 'email' ? 'Email address' : 'Where should this link go?'}</p>
            <p className="mt-1 text-xs text-zinc-500">{activeTarget.kind === 'tel' ? 'The number this button dials and shows in this section.' : activeTarget.kind === 'email' ? 'The address this button opens in this section.' : 'A web address, a section like #contact, or tel:/mailto:'}</p>
            <input type={activeTarget.kind === 'tel' ? 'tel' : activeTarget.kind === 'email' ? 'email' : 'text'} value={value} onChange={(e) => setValue(e.target.value)} placeholder={activeTarget.kind === 'tel' ? '(555) 123-4567' : activeTarget.kind === 'email' ? 'you@business.com' : 'https://…  ·  #contact  ·  tel:…'} className="mt-3 w-full rounded-lg border border-black/15 px-3 py-2 text-sm outline-none focus:border-black/40" />
            {err && <p className="mt-2 text-xs text-red-600">{err}</p>}
            <div className="mt-3 flex gap-3 text-xs">
              <button onClick={undo} disabled={busy} className="text-zinc-500 underline-offset-2 hover:underline disabled:opacity-40">Undo last change</button>
              <button onClick={restore} disabled={busy} className="text-zinc-500 underline-offset-2 hover:underline disabled:opacity-40">Restore original</button>
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button onClick={closeModal} className="rounded-lg border border-black/15 px-4 py-2 text-sm hover:border-black/40">Cancel</button>
              <button onClick={save} disabled={busy || !value.trim()} className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-40">{busy ? 'Saving…' : 'Save'}</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
