'use client';

import { useEffect, useRef } from 'react';
import { useEditMode } from './EditModeProvider';
import { getByPath } from '@/lib/getByPath';

// Recursively collect dotted paths whose value === target (compared as a string,
// so numeric props also match the DOM's textContent).
function findPaths(obj: any, target: string, base = ''): string[] {
  const out: string[] = [];
  if (obj == null) return out;
  if (typeof obj === 'string') {
    if (obj === target && base) out.push(base);
    return out;
  }
  if (typeof obj === 'number') {
    if (String(obj) === target && base) out.push(base);
    return out;
  }
  if (Array.isArray(obj)) {
    obj.forEach((v, i) => out.push(...findPaths(v, target, base ? `${base}.${i}` : String(i))));
    return out;
  }
  if (typeof obj === 'object') {
    for (const k of Object.keys(obj)) {
      out.push(...findPaths((obj as Record<string, unknown>)[k], target, base ? `${base}.${k}` : k));
    }
  }
  return out;
}

// getByPath: look up the original value at a dotted path so we know whether to
// save as string or number — JSONB preserves the type and the server render
// needs it. Shared with ImageEditor/LinkEditor via lib/getByPath.

// Text inside these is never made editable. Buttons/links are NOT in this list
// anymore: their text is editable, but their click default is suppressed while
// editing so they don't navigate or fire handlers.
const SKIP = 'input, textarea, select, [data-wf-noedit], [data-wf-editable]';
const CLICKABLE = 'a, button, [role="button"]';

// Dev-only editability diagnostics. Append ?wfdebug to any page URL, enter text
// edit mode, and every text node the editor could NOT make editable is logged
// with a reason and pushed to window.__WF_SKIPS__ (run copy(window.__WF_SKIPS__)
// in the console to grab it). Off unless the flag is present — owners never see it.
const WF_EDIT_DEBUG = typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('wfdebug');

// Matches any string containing at least one letter or digit in ANY script.
// Built with the RegExp constructor rather than a /u literal so it type-checks
// under the repo's es5 tsc target (TS1501 only fires on /u regex literals, not on
// a constructor's flag-string argument). \p{...} + u is supported at runtime by
// all current browsers and the Node SSR runtime, which is where this code runs.
const WF_HAS_ALNUM = new RegExp('[\\p{L}\\p{N}]', 'u');

// Generic in-place text editor for one section. In edit mode it walks the section
// root, finds leaf text nodes, resolves each one's prop path ONCE by matching the
// text against the section's props, and only makes it editable if that match is
// unique. Strings save as strings; numbers save as numbers. For text inside a
// link/button, a capture-phase click listener blocks navigation while editing.
export default function SectionEditor({
  index,
  component,
  sectionProps,
}: {
  index: number;
  component: string;
  sectionProps: Record<string, unknown>;
}) {
  const edit = useEditMode();
  const markerRef = useRef<HTMLSpanElement>(null);
  const editing = edit?.mode === 'text';

  useEffect(() => {
    if (!editing || !edit) return;
    const root = markerRef.current?.closest('[data-wf-section-index]') as HTMLElement | null;
    if (!root) return;

    const wfSkip = (reason: string, text: string, extra: Record<string, unknown> = {}) => {
      if (!WF_EDIT_DEBUG) return;
      const rec = { kind: 'text', component, index, reason, text: text.slice(0, 80), ...extra };
      console.warn('[wf-skip]', rec);
      const w = window as any;
      (w.__WF_SKIPS__ = w.__WF_SKIPS__ || []).push(rec);
    };

    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const t = node.textContent?.trim() ?? '';
        if (!t) return NodeFilter.FILTER_REJECT;
        // Decorative, symbol-only runs (quote glyphs, em-dashes, bullets, arrows)
        // are not editable content: reject silently so they are neither made
        // editable nor logged as skips.
        if (!WF_HAS_ALNUM.test(t)) return NodeFilter.FILTER_REJECT;
        const p = node.parentElement;
        if (!p || p.children.length !== 0) {
          wfSkip('non-leaf', t, { tag: p?.tagName.toLowerCase() });
          return NodeFilter.FILTER_REJECT;
        }
        if (p.closest(SKIP)) {
          wfSkip('skip-zone', t, { tag: p.tagName.toLowerCase() });
          return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      },
    });

    const cleanups: (() => void)[] = [];

    // Floating undo/restore chip for the focused editable field. Shown for
    // owner and demo alike: owner actions persist through the provider; demo
    // actions revert the field locally and persist nothing. Buttons act on
    // mousedown+preventDefault so the field never blurs (no blur-save race);
    // unsaved typing is intentionally discarded by both actions.
    let chip: HTMLDivElement | null = null;
    let chipFor: { el: HTMLElement; path: string } | null = null;
    const hideChip = () => { if (chip) chip.style.display = 'none'; chipFor = null; };
    const applyRestoredText = (el: HTMLElement, v: unknown) => {
      const s = v == null ? '' : String(v);
      el.textContent = s;
      el.dataset.wfOriginal = s;
      el.style.outline = '2px dashed rgba(59,130,246,0.7)';
    };
    chip = document.createElement('div');
    chip.setAttribute('data-wf-noedit', '');
    chip.style.cssText = 'position:fixed;z-index:10000;display:none;gap:10px;align-items:center;background:rgba(24,24,27,0.92);color:#fff;border-radius:9999px;padding:6px 12px;font-size:12px;line-height:1;box-shadow:0 4px 16px rgba(0,0,0,0.3)';
    const mkBtn = (label: string, onAct: () => void) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      b.style.cssText = 'background:none;border:none;color:#fff;cursor:pointer;font-size:12px;padding:2px 4px;text-decoration:underline;text-underline-offset:2px';
      b.addEventListener('mousedown', (e) => { e.preventDefault(); e.stopPropagation(); onAct(); });
      chip!.appendChild(b);
    };
    mkBtn('Undo last change', async () => {
      if (!chipFor) return;
      const t = chipFor;
      if (!edit.isOwner) { applyRestoredText(t.el, getByPath(sectionProps, t.path)); hideChip(); return; }
      const { error, restored } = await edit.undoOverride(index, t.path);
      if (error) { console.error('[SectionEditor] undo failed', error); return; }
      if (restored === undefined) {
        // Nothing persisted for this field — just drop any unsaved typing.
        t.el.textContent = t.el.dataset.wfOriginal ?? '';
      } else {
        applyRestoredText(t.el, restored === null ? getByPath(sectionProps, t.path) : restored);
      }
      hideChip();
    });
    mkBtn('Restore original', async () => {
      if (!chipFor) return;
      const t = chipFor;
      if (!edit.isOwner) { applyRestoredText(t.el, getByPath(sectionProps, t.path)); hideChip(); return; }
      const { error } = await edit.restoreOriginal(index, t.path);
      if (error) { console.error('[SectionEditor] restore failed', error); return; }
      applyRestoredText(t.el, getByPath(sectionProps, t.path));
      hideChip();
    });
    document.body.appendChild(chip);
    cleanups.push(() => { chip?.remove(); chip = null; chipFor = null; });
    const seen = new Set<HTMLElement>();
    let node: Node | null;
    while ((node = walker.nextNode())) {
      const el = (node as Text).parentElement!;
      if (seen.has(el)) continue;
      seen.add(el);

      const original = el.textContent ?? '';
      const explicit = el.dataset.wfPath;
      const paths = explicit ? [explicit] : findPaths(sectionProps, original);
      if (paths.length !== 1) {
        wfSkip(paths.length === 0 ? 'no-prop-match' : 'ambiguous-match', original, {
          matchCount: paths.length,
          hasMarker: !!explicit,
          tag: el.tagName.toLowerCase(),
        });
        continue; // only outline text we can map to exactly one prop
      }
      const path = paths[0];
      const originalValue = getByPath(sectionProps, path);
      const isNumber = typeof originalValue === 'number';

      const prevOutline = el.style.outline;
      const prevRadius = el.style.borderRadius;
      el.setAttribute('contenteditable', 'true');
      el.dataset.wfOriginal = original;
      el.style.outline = '2px dashed rgba(59,130,246,0.7)';
      el.style.outlineOffset = '2px';
      el.style.borderRadius = '3px';

      // If the editable text is inside (or is) a link/button, suppress its click
      // while edit mode is on, so the owner's click lands as a caret in the text
      // instead of navigating or firing the host's handler.
      const clickHost = (el.closest(CLICKABLE) as HTMLElement | null) ?? null;
      const clickHandler = (e: MouseEvent) => { e.preventDefault(); e.stopPropagation(); };
      if (clickHost) clickHost.addEventListener('click', clickHandler, true);

      const onFocus = () => {
        if (!chip) return;
        chipFor = { el, path };
        const r = el.getBoundingClientRect();
        chip.style.display = 'flex';
        chip.style.top = Math.max(8, r.top - 40) + 'px';
        chip.style.left = Math.max(8, r.left) + 'px';
      };
      el.addEventListener('focus', onFocus);

      const onBlur = async () => {
        hideChip();
        const next = el.textContent ?? '';
        const orig = el.dataset.wfOriginal ?? '';
        if (next === orig) { el.style.outline = '2px dashed rgba(59,130,246,0.7)'; return; }

        let valueToSave: unknown = next;
        if (isNumber) {
          const parsed = next.trim() === '' ? NaN : Number(next);
          if (!Number.isFinite(parsed)) {
            el.textContent = orig;
            el.style.outline = '2px solid #ef4444';
            return;
          }
          valueToSave = parsed;
        }

        el.style.outline = '2px solid #f59e0b';
        const { error } = await edit.saveOverride(index, component, path, valueToSave);
        if (error) {
          console.error('[SectionEditor] save failed', error);
          el.textContent = orig;
          el.style.outline = '2px solid #ef4444';
        } else {
          el.dataset.wfOriginal = next;
          el.style.outline = '2px solid #22c55e';
        }
      };
      el.addEventListener('blur', onBlur);
      cleanups.push(() => {
        el.removeAttribute('contenteditable');
        el.style.outline = prevOutline;
        el.style.borderRadius = prevRadius;
        delete el.dataset.wfOriginal;
        el.removeEventListener('blur', onBlur);
        el.removeEventListener('focus', onFocus);
        if (clickHost) clickHost.removeEventListener('click', clickHandler, true);
      });
    }
    return () => cleanups.forEach((c) => c());
  }, [editing, edit, index, component, sectionProps]);

  return <span ref={markerRef} style={{ display: 'none' }} data-wf-noedit aria-hidden />;
}
