// Shared override-layering used by BOTH the dynamic catch-all route and every
// builder-generated static client page, so the two render paths can't drift.
// content_overrides has public-read RLS, so the anon server client reads it at
// render time. An override applies only when the component at that section index
// still matches (guards a stale index after a pipeline rebuild).

import type { SupabaseClient } from '@supabase/supabase-js';

export type WFBlock = { componentName: string; props: Record<string, any> };
export type WFOverride = { section_index: number; component: string; prop_path: string; value: unknown };

// Set a value at a dotted path (e.g. "headline", "services.0.title"), creating
// intermediate arrays/objects as needed.
export function setByPath(obj: Record<string, any>, path: string, value: unknown) {
  const keys = path.split('.');
  let cur: any = obj;
  for (let i = 0; i < keys.length - 1; i++) {
    const k = keys[i];
    if (cur[k] == null || typeof cur[k] !== 'object') {
      cur[k] = /^\d+$/.test(keys[i + 1]) ? [] : {};
    }
    cur = cur[k];
  }
  cur[keys[keys.length - 1]] = value;
}

// Read owner edits for a page. Returns [] on any failure so a Supabase outage or
// RLS rejection degrades to "no overrides" rather than a broken page. The failure
// is surfaced in dev only — production stays silent.
export async function fetchOverrides(
  supabase: SupabaseClient,
  businessSlug: string,
  pageRoute: string,
): Promise<WFOverride[]> {
  try {
    const { data } = await supabase
      .from('content_overrides')
      .select('section_index, component, prop_path, value')
      .eq('business_slug', businessSlug)
      .eq('page_route', pageRoute);
    return (data as WFOverride[]) ?? [];
  } catch (err) {
    if (process.env.NODE_ENV !== 'production') console.warn('[applyOverrides] fetchOverrides failed:', err);
    return [];
  }
}

// Layer overrides over blocks. Pure: clones each block's props, applies only the
// overrides whose component still matches the block at that index.
export function applyOverrides(blocks: WFBlock[], overrides: WFOverride[]): WFBlock[] {
  const bySection = new Map<number, WFOverride[]>();
  for (const o of overrides) {
    const list = bySection.get(o.section_index) ?? [];
    list.push(o);
    bySection.set(o.section_index, list);
  }
  return blocks.map((block, i) => {
    const props = structuredClone(block.props);
    for (const o of bySection.get(i) ?? []) {
      if (o.component === block.componentName) setByPath(props, o.prop_path, o.value);
    }
    return { componentName: block.componentName, props };
  });
}
