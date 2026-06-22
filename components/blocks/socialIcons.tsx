"use client";

import { Facebook, Instagram, Linkedin, Twitter, Youtube, Globe } from "lucide-react";

// ─── SOCIAL PLATFORM ICONS — shared by footer components ─────────────────────
// Single source of truth for footer social-media icons. lucide-react covers
// facebook/instagram/linkedin/twitter/youtube; lucide has no yelp/tiktok/
// pinterest marks, so those are inline single-path SVGs below. All icons
// render with currentColor (lucide strokes it, the inline SVGs fill it) so
// they inherit the consuming footer's theme text color and primaryColor
// hover. Imported by both FooterMegaColumns and FooterRevealPerspective —
// keep the icon set defined here only, not duplicated per footer.

function YelpIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M20.16 12.594l-4.995 1.433c-.96.276-1.74-.8-1.176-1.63l2.905-4.308a1.072 1.072 0 0 1 1.596-.206 9.194 9.194 0 0 1 2.364 3.252 1.073 1.073 0 0 1-.69 1.459zm-5.265 3.13l4.995 1.433a1.073 1.073 0 0 1 .69 1.46 9.197 9.197 0 0 1-2.364 3.252 1.073 1.073 0 0 1-1.596-.206l-2.905-4.308c-.564-.83.215-1.906 1.176-1.63zm-2.747 1.527v5.196a1.073 1.073 0 0 1-1.157 1.072 9.222 9.222 0 0 1-3.84-1.247 1.073 1.073 0 0 1-.207-1.596l3.371-4.013c.65-.774 1.834-.323 1.834.588zm-3.318-3.347l-4.013 3.371a1.073 1.073 0 0 1-1.596-.207 9.222 9.222 0 0 1-1.247-3.84 1.073 1.073 0 0 1 1.072-1.157h5.196c.911 0 1.362 1.184.588 1.834zM12.001 0c.726 0 1.314.6 1.275 1.325l-.39 7.28c-.054 1.01-1.42 1.265-1.834.342L8.323 2.34a1.073 1.073 0 0 1 .518-1.402A11.94 11.94 0 0 1 12.001 0z" />
    </svg>
  );
}

function TikTokIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
    </svg>
  );
}

function PinterestIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M12 0C5.373 0 0 5.372 0 12c0 5.084 3.163 9.426 7.627 11.174-.105-.949-.2-2.405.042-3.441.218-.937 1.407-5.965 1.407-5.965s-.359-.719-.359-1.782c0-1.668.967-2.914 2.171-2.914 1.023 0 1.518.769 1.518 1.69 0 1.029-.655 2.568-.994 3.995-.283 1.194.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.414 0-5.418 2.561-5.418 5.207 0 1.031.397 2.138.893 2.738a.36.36 0 0 1 .083.345l-.333 1.36c-.053.22-.174.267-.402.161-1.499-.698-2.436-2.889-2.436-4.649 0-3.785 2.75-7.262 7.929-7.262 4.163 0 7.398 2.967 7.398 6.931 0 4.136-2.607 7.464-6.227 7.464-1.216 0-2.359-.631-2.75-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146C9.57 23.812 10.763 24 12 24c6.627 0 12-5.373 12-12 0-6.628-5.373-12-12-12z" />
    </svg>
  );
}

// Dispatch a lowercased platform string to its icon. "twitter" and "x" both
// map to the Twitter mark (the social parser emits "twitter"). An unknown/
// unmapped platform falls back to a generic globe icon rather than being
// skipped — a captured-but-unmapped link still renders as a clickable button.
export function SocialIcon({ platform, className }: { platform: string; className?: string }) {
  switch (platform) {
    case "facebook":  return <Facebook className={className} aria-hidden="true" />;
    case "instagram": return <Instagram className={className} aria-hidden="true" />;
    case "linkedin":  return <Linkedin className={className} aria-hidden="true" />;
    case "twitter":
    case "x":         return <Twitter className={className} aria-hidden="true" />;
    case "youtube":   return <Youtube className={className} aria-hidden="true" />;
    case "yelp":      return <YelpIcon className={className} />;
    case "tiktok":    return <TikTokIcon className={className} />;
    case "pinterest": return <PinterestIcon className={className} />;
    default:          return <Globe className={className} aria-hidden="true" />;
  }
}
