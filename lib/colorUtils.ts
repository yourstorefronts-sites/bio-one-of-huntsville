/**
 * Returns true if the given hex color is perceptually light, in the sense
 * that black text on this color has a higher WCAG contrast ratio than
 * white text. Used to derive adaptive Tailwind classes for components
 * that support both light and dark backgrounds via the `backgroundColor`
 * prop.
 *
 * Implementation: WCAG relative luminance (sRGB-gamma-linearized channels
 * weighted 0.2126 R + 0.7152 G + 0.0722 B), thresholded at 0.179 — the
 * luminance at which black-text and white-text WCAG contrast ratios are
 * equal. Above the threshold dark text wins; below, light text wins.
 *
 * Replaces the prior NTSC/YIQ luma formula (threshold 160 on a 0–255
 * scale), which misclassified mid-saturation brand colors: saturated
 * greens, blues, and oranges scored as "dark" despite being perceptually
 * light enough that black text gives substantially higher contrast.
 * The diagnosis (with the 129-hex sample and the threshold derivation)
 * is at ~/.claude/plans/webfactory-islight-calibration-diagnosis-2026-05-22.md.
 *
 * Handles 6-digit hex (#aabbcc) and 3-digit shorthand (#abc).
 * Returns false (dark) for any unrecognized format.
 */
export function isLight(hex: string): boolean {
  if (!hex || hex.length < 4) {
    console.warn(`isLight() received invalid color: "${hex}" — defaulting to dark`);
    return false;
  }
  const h = hex.replace('#', '');
  if (h.length < 6) return false;
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  // WCAG relative luminance: linearize each sRGB channel, then weight.
  const lin = (c: number): number => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  const L = 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  return L > 0.179;
}

/**
 * Derive a full set of adaptive Tailwind class tokens from a backgroundColor.
 * Import and call this at the top of any component that supports backgroundColor.
 *
 * @example
 * const tokens = adaptiveTokens(backgroundColor);
 * // then use tokens.textPrimary, tokens.cardBg, etc. in className strings
 */
export function adaptiveTokens(backgroundColor: string) {
  const light = isLight(backgroundColor);
  return {
    /** True when the section background is perceptually light. */
    bgIsLight: light,
    /** Section-level background Tailwind class (fallback when no inline style). */
    sectionBg: light ? "bg-white" : "bg-zinc-950",
    /** Card / tile background. */
    cardBg: light ? "bg-black/5" : "bg-white/5",
    /** Card / tile border. */
    cardBorder: light ? "border-black/10" : "border-white/10",
    /** Primary body text. */
    textPrimary: light ? "text-zinc-900" : "text-white",
    /** Secondary / muted text. */
    textSecondary: light ? "text-zinc-600" : "text-zinc-400",
    /** Subtle divider / separator. */
    divider: light ? "border-black/10" : "border-white/10",
    /** Input background. */
    inputBg: light ? "bg-black/5" : "bg-white/5",
    /** Icon container background. */
    iconBg: light ? "bg-black/8" : "bg-white/8",
  };
}
