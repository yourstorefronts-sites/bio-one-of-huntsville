"use client";

// Filename is a legacy artifact. This component was restyled in 2026-05 from
// a sticky mega-menu "glass" bar to a floating, detached bar with a
// transparent→filled scroll-state transition and a mobile hamburger menu.
// The "Glass" suffix predates that restyle and is preserved only because
// every already-generated app/client/<slug>/page.tsx imports from this exact
// path — renaming would break those imports. The component is no longer
// glassmorphic; minimal backdrop-blur on the bar itself in the filled state
// is functional UI (legibility), not decoration.

import type { BlockHeadlineProps } from "./blockHeadlineProps";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { isLight } from "@/lib/colorUtils";
import { useEditMode } from "@/components/EditModeProvider";

export type MegaMenuColumn = {
  title?: string;
  links: { label: string; href: string }[];
};

export type MegaMenuItem = {
  label: string;
  href?: string;
  columns?: MegaMenuColumn[];
  /** Builder alias — array of strings or link objects for a simple dropdown. */
  submenu?: string[] | { label?: string; text?: string; href?: string }[];
};

/** Builder nav row before mapping to `MegaMenuItem`. */
export type NavLinkInput = {
  label?: string;
  /** Alias for `label`. */
  text?: string;
  href?: string;
  submenu?: { label?: string; text?: string; href: string }[];
};

function navLinkToMegaItem(item: NavLinkInput): MegaMenuItem {
  const label = item.label ?? item.text ?? "";
  if (item.submenu && item.submenu.length > 0) {
    return {
      label,
      href: item.href,
      columns: [
        {
          links: item.submenu.map((s) => ({
            label: s.label ?? s.text ?? "",
            href: s.href,
          })),
        },
      ],
    };
  }
  return { label, href: item.href };
}

type NavbarMegaMenuGlassProps = {
  logoText?: string;
  /** Alias for `logoText`. */
  logo?: string;
  /** Alt text for the logo image. */
  logoAlt?: string;
  menuItems?: MegaMenuItem[];
  /** Alias / builder props (optional) */
  companyName?: string;
  brandName?: string;
  logoUrl?: string;
  brandLogoUrl?: string;
  navLinks?: NavLinkInput[];
  /** Alias for `navLinks`. */
  navItems?: NavLinkInput[];
  /** Alias for `navLinks`. */
  links?: NavLinkInput[];
  callToAction?: { label: string; href: string };
  /** Builder alias for `callToAction`. */
  ctaButtonText?: string;
  ctaButtonLink?: string;
  /** Alias for `ctaButtonText`. */
  ctaText?: string;
  /** Alias for `ctaButtonLink`. */
  ctaLink?: string;
  /** Builder alias for `ctaLink`. */
  ctaHref?: string;
  /** Builder object CTA (`text` + `href`). */
  cta?: { text: string; href: string };
  /** Builder alias for `logoText` / `companyName`. */
  businessName?: string;
  /** Builder — phone number in nav CTA (accepted, not displayed). */
  ctaPhone?: string;
  primaryColor: string;
  backgroundColor: string;
  accentColor: string;
} & BlockHeadlineProps;

const EASE = [0.22, 1, 0.36, 1] as const;

// Threshold for transparent→filled transition. 60% of viewport height puts the
// switch slightly before the hero scrolls fully out of view, so the filled bar
// is already in place by the time the next section meets the top of the page.
// Bidirectional — re-transparent when the user scrolls back above the threshold.
function computeScrollThreshold(): number {
  if (typeof window === "undefined") return 480;
  return Math.max(120, Math.round(window.innerHeight * 0.6));
}

export default function NavbarMegaMenuGlass({
  logoText = "Logo",
  logo,
  logoAlt = "",
  menuItems = [],
  navLinks = [],
  navItems = [],
  links = [],
  companyName,
  brandName,
  logoUrl,
  brandLogoUrl,
  callToAction,
  ctaButtonText,
  ctaButtonLink,
  ctaText,
  ctaLink,
  ctaHref,
  cta,
  primaryColor,
  headline = "",
  subheadline = "",
  imageUrl = "",
  backgroundColor,
}: NavbarMegaMenuGlassProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navEdit = useEditMode();

  useEffect(() => {
    if (navEdit?.editing) setMobileOpen(false);
  }, [navEdit?.editing]);

  useEffect(() => {
    let threshold = computeScrollThreshold();
    const onScroll = () => setScrolled(window.scrollY > threshold);
    const onResize = () => {
      threshold = computeScrollThreshold();
      onScroll();
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  // Lock background scroll while the mobile menu is open.
  useEffect(() => {
    if (typeof document === "undefined") return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = mobileOpen ? "hidden" : prev || "";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);

  // LIGHT-HERO SAFETY:
  // The transparent state sits OVER the hero. Per homepageArchitect.js, the
  // hero anchors to the page's siteTheme — light-dominant pages emit a light
  // hero, dark-dominant a dark hero. The navbar can't see the hero's
  // sectionBackground directly, so we use the canvas `backgroundColor` as the
  // theme proxy:
  //   isLight(backgroundColor)  ⇒ light hero ⇒ near-black logo/link text
  //   !isLight(backgroundColor) ⇒ dark hero  ⇒ white logo/link text
  // The filled state is always dark (filledBackground is either primaryColor —
  // typically a saturated brand color with luminance < 160 — or a near-black
  // overlay), so filled-state text is always white.
  const bgIsLight = isLight(backgroundColor);
  const transparentTextColor = bgIsLight ? "rgb(24 24 27)" : "rgb(255 255 255)";
  const filledTextColor = "rgb(255 255 255)";
  const filledBackground = bgIsLight ? primaryColor : "rgba(10,10,10,0.92)";

  const displayLogoText =
    headline || logo || logoText || companyName || brandName || "Logo";
  const resolvedLogoSrc = imageUrl || logoUrl || brandLogoUrl || "";
  const linkSource =
    navLinks.length > 0
      ? navLinks
      : navItems.length > 0
        ? navItems
        : links;
  const resolvedMenuItems: MegaMenuItem[] = (
    menuItems.length > 0 ? menuItems : linkSource.map(navLinkToMegaItem)
  ).map((item) => {
    if (!item.submenu || item.columns?.length) return item;
    const normalizedLinks = item.submenu.map((s) =>
      typeof s === "string"
        ? { label: s, href: "#" }
        : { label: s.label ?? s.text ?? "", href: s.href ?? "#" }
    );
    return {
      label: item.label,
      href: item.href,
      columns: [{ links: normalizedLinks }],
    };
  });

  const resolvedCtaHref = ctaLink ?? ctaHref ?? ctaButtonLink;
  const resolvedCta =
    callToAction ??
    (ctaText && resolvedCtaHref
      ? { label: ctaText, href: resolvedCtaHref }
      : ctaButtonText && ctaButtonLink
        ? { label: ctaButtonText, href: ctaButtonLink }
        : cta?.text && cta?.href
          ? { label: cta.text, href: cta.href }
          : undefined);

  // Flatten the link list for the mobile menu — top-level items plus any
  // submenu children, indented.
  const mobileLinks: { label: string; href: string; indent?: boolean }[] = [];
  for (const item of resolvedMenuItems) {
    mobileLinks.push({ label: item.label, href: item.href ?? "#" });
    item.columns?.forEach((col) => {
      col.links?.forEach((l) => {
        mobileLinks.push({ label: l.label, href: l.href, indent: true });
      });
    });
  }

  // Pill styling in the transparent state — primaryColor at low alpha gives a
  // brand-tinted soft fill, with a stronger primaryColor outline ring for
  // separation. Works against either a light or dark hero because the pill
  // sits between the text and the hero background.
  const pillBg = `${primaryColor}26`; // ~15% alpha
  const pillRing = `${primaryColor}80`; // ~50% alpha

  // Transparent-state nav-link pills: a fully-opaque dark fill so the
  // links read clearly over any hero photo. Deliberately a neutral dark
  // (NOT primaryColor) so the pills stay a visual tier below the
  // solid-primaryColor CTA — the CTA must remain the single most
  // prominent action. Filled-state pills are unaffected (they go
  // transparent on the filled bar as before).
  const navPillSolidBg = "rgba(17,17,19,0.92)";

  // Hamburger bars track the active text color so the icon is always legible:
  // near-black over a light hero, white over a dark hero or the filled bar.
  const burgerColor = scrolled ? filledTextColor : transparentTextColor;

  return (
    <header
      data-wf-auth-host
      className="fixed left-0 right-0 top-[calc(0.75rem_+_var(--wf-banner-offset,0px))] z-50 flex justify-center px-3 md:top-[calc(1.25rem_+_var(--wf-banner-offset,0px))] md:px-6"
      aria-label="Site"
    >
      <div
        className="flex w-full max-w-6xl items-center justify-between rounded-full border px-3 py-2 transition-[background-color,border-color,box-shadow,backdrop-filter] duration-500 ease-out md:px-4 md:py-2.5"
        style={{
          backgroundColor: scrolled ? filledBackground : "transparent",
          borderColor: scrolled
            ? "rgba(255,255,255,0.12)"
            : `${primaryColor}33`,
          boxShadow: scrolled ? "0 10px 30px -12px rgba(0,0,0,0.35)" : "none",
          backdropFilter: scrolled ? "saturate(140%) blur(8px)" : "none",
          WebkitBackdropFilter: scrolled ? "saturate(140%) blur(8px)" : "none",
        }}
      >
        {subheadline ? <span className="sr-only">{subheadline}</span> : null}

        <a
          href="/"
          data-wf-image="imageUrl"
          className="flex shrink-0 items-center gap-2 rounded-full px-3 py-1.5 text-base font-semibold tracking-tight transition-[color,opacity] duration-300 hover:opacity-90"
          style={{
            color: scrolled ? filledTextColor : transparentTextColor,
            textShadow:
              !scrolled && !bgIsLight ? "0 1px 2px rgba(0,0,0,0.35)" : "none",
          }}
        >
          {resolvedLogoSrc ? (
            <img
              src={resolvedLogoSrc}
              alt={logoAlt}
              className="h-7 w-auto max-w-[160px] object-contain"
            />
          ) : null}
          <span className={resolvedLogoSrc ? "sr-only" : ""}>
            {displayLogoText}
          </span>
        </a>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {resolvedMenuItems.map((item, index) => (
            <a
              key={`${item.label}-${index}`}
              href={item.href ?? "#"}
              className="rounded-full px-4 py-2 text-sm font-medium transition-[background-color,box-shadow,opacity,color] duration-300 hover:opacity-100"
              style={{
                // Pill carries its own solid dark fill in the transparent
                // state and is transparent on the filled (already-dark) bar,
                // so text is always white-on-dark either way.
                color: filledTextColor,
                backgroundColor: scrolled ? "transparent" : navPillSolidBg,
                boxShadow: "none",
                opacity: scrolled ? 0.9 : 1,
              }}
            >
              {item.label}
            </a>
          ))}
          {resolvedCta ? (
            <a
              href={resolvedCta.href}
              data-wf-href="ctaLink"
              className="ml-2 shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-[background-color,box-shadow,color] duration-300 hover:opacity-90"
              style={{
                // Transparent state: solid primaryColor pill — stands out
                // against the hero with brand color.
                // Filled state: subtle white-tinted pill with a white outline.
                // This avoids the collision that would happen on light-dominant
                // pages where filledBackground IS primaryColor — a primaryColor
                // CTA would camouflage into the bar. The frosted-white pill
                // stays distinct against both filled-state backgrounds
                // (primaryColor bar OR near-black bar).
                color: "rgb(255 255 255)",
                backgroundColor: scrolled
                  ? "rgba(255,255,255,0.18)"
                  : primaryColor,
                boxShadow: scrolled
                  ? "inset 0 0 0 1px rgba(255,255,255,0.4)"
                  : `0 6px 20px -8px ${primaryColor}`,
              }}
            >
              {resolvedCta.label}
            </a>
          ) : null}
        </nav>

        <button
          type="button"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-[background-color,box-shadow] duration-300 md:hidden"
          style={{
            backgroundColor: scrolled ? "rgba(255,255,255,0.12)" : pillBg,
            boxShadow: scrolled
              ? "inset 0 0 0 1px rgba(255,255,255,0.2)"
              : `inset 0 0 0 1px ${pillRing}`,
          }}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          aria-controls="navbar-mobile-menu"
          onClick={() => setMobileOpen((v) => !v)}
        >
          <span className="relative block h-3.5 w-5">
            <span
              className="absolute left-0 right-0 h-0.5 rounded transition-[transform,background-color,top] duration-300"
              style={{
                top: mobileOpen ? "calc(50% - 1px)" : "0",
                transform: mobileOpen ? "rotate(45deg)" : "rotate(0deg)",
                backgroundColor: burgerColor,
              }}
            />
            <span
              className="absolute left-0 right-0 top-1/2 -mt-px h-0.5 rounded transition-[opacity,background-color] duration-200"
              style={{
                opacity: mobileOpen ? 0 : 1,
                backgroundColor: burgerColor,
              }}
            />
            <span
              className="absolute left-0 right-0 h-0.5 rounded transition-[transform,background-color,bottom] duration-300"
              style={{
                bottom: mobileOpen ? "calc(50% - 1px)" : "0",
                transform: mobileOpen ? "rotate(-45deg)" : "rotate(0deg)",
                backgroundColor: burgerColor,
              }}
            />
          </span>
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen ? (
          <motion.div
            id="navbar-mobile-menu"
            className="absolute left-3 right-3 top-[calc(100%+0.5rem)] overflow-hidden rounded-2xl md:hidden"
            style={{
              backgroundColor: filledBackground,
              boxShadow: "0 20px 40px -16px rgba(0,0,0,0.5)",
              border: "1px solid rgba(255,255,255,0.12)",
            }}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: EASE }}
          >
            <ul className="flex flex-col py-2">
              {mobileLinks.map((l, i) => (
                <li key={`${l.href}-${i}`}>
                  <a
                    href={l.href}
                    onClick={() => setMobileOpen(false)}
                    className={`block px-5 py-3 text-base font-medium transition-colors hover:bg-white/10 ${
                      l.indent ? "pl-9 text-sm opacity-80" : ""
                    }`}
                    style={{ color: filledTextColor }}
                  >
                    {l.label}
                  </a>
                </li>
              ))}
              {resolvedCta ? (
                <li className="px-4 py-3">
                  <a
                    href={resolvedCta.href}
                    data-wf-href="ctaLink"
                    onClick={() => setMobileOpen(false)}
                    className="block rounded-full px-4 py-3 text-center text-sm font-semibold"
                    style={{
                      backgroundColor: "rgba(255,255,255,0.18)",
                      boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.4)",
                      color: "rgb(255 255 255)",
                    }}
                  >
                    {resolvedCta.label}
                  </a>
                </li>
              ) : null}
            <li className="px-4 pb-3 pt-1">
                <div data-wf-auth-slot />
              </li>
            </ul>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
