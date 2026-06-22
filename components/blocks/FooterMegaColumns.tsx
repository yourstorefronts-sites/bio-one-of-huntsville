"use client";

import type { BlockHeadlineProps } from "./blockHeadlineProps";
import { motion } from "framer-motion";
import { isLight } from "@/lib/colorUtils";
import EmptyImageSlot from "@/components/EmptyImageSlot";
import { SocialIcon } from "./socialIcons";

export type FooterLink = string | {
  label?: string;
  /** Builder alias for `label`. */
  text?: string;
  href?: string;
  /** Builder alias for `href`. */
  url?: string;
};

export type FooterColumn = {
  title?: string;
  /** Builder alias for `title`. */
  headline?: string;
  links: FooterLink[];
};

type SocialLink = { platform: string; url?: string; href?: string };

type FooterContactInfo = {
  // All optional: the builder (buildCompositeProps "footer" branch) emits a
  // contactInfo with only the fields that have values, so any subset of the
  // four may be present. The render block guards each line individually.
  // `hours` is a pre-formatted, multi-line string (e.g. "Mon: 8 AM to 6 PM\n
  // Tue: ..."); the render uses `whitespace-pre-line` to preserve newlines.
  address?: string;
  phone?: string;
  email?: string;
  hours?: string;
};

type FooterMegaColumnsProps = {
  aboutText?: string;
  columnLinks?: (FooterColumn | undefined | null)[];
  /** Alias for `columnLinks`. */
  columns?: (FooterColumn | undefined | null)[];
  companyName?: string;
  /** Alias for `companyName`. */
  businessName?: string;
  /** Alias for `companyName` / brand line. */
  brandName?: string;
  logoUrl?: string;
  /** Alias for `logoUrl`. */
  brandLogoUrl?: string;
  /** Alt text for the footer logo. */
  logoAlt?: string;
  /** Primary about copy; falls back to `aboutText`. */
  description?: string;
  /** Structured contact row (builder). */
  contactInfo?: FooterContactInfo;
  /** Individual contact fields (builder aliases). */
  phone?: string;
  email?: string;
  address?: string;
  socialLinks?: SocialLink[] | Record<string, string>;
  /** HTML string for the copyright line (e.g. includes `&copy;`). */
  copyrightText?: string;
  /** Plain copyright line (builder). */
  copyright?: string;
  /** Alias for `subheadline` under the brand line. */
  tagline?: string;
  /** Row above copyright (Privacy, Terms, etc.). */
  legalLinks?: { label: string; href: string }[];
  /** Builder — trust badges / certifications displayed in footer. */
  certifications?: string[];
  primaryColor: string;
  backgroundColor: string;
  accentColor: string;
} & BlockHeadlineProps;

const DEFAULT_PRIMARY = "#a78bfa";

function LinkItem({
  link,
  primaryColor,
  textSecondary,
}: {
  link: FooterLink;
  primaryColor: string;
  textSecondary: string;
}) {
  const obj = typeof link === "string" ? { label: link, href: "#" } : link;
  const label = obj.label ?? obj.text ?? "";
  return (
    <a
      href={obj.href ?? obj.url ?? "#"}
      className={`text-sm ${textSecondary} transition-colors duration-200`}
      onMouseEnter={(e) => {
        e.currentTarget.style.color = primaryColor;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.color = "";
      }}
    >
      {label}
    </a>
  );
}

export default function FooterMegaColumns({
  // Default left empty so missing description/aboutText props render nothing —
  // the WebFactory architect emits `tagline` (rendered above via tagOrSub) and
  // doesn't supply description/aboutText. Placeholder defaults previously
  // leaked into the output as a literal copy block.
  aboutText = "",
  columnLinks = [],
  columns = [],
  companyName,
  brandName,
  headline,
  subheadline = "",
  tagline,
  imageUrl = "",
  description,
  logoUrl,
  brandLogoUrl,
  logoAlt = "",
  contactInfo: contactInfoProp,
  phone,
  email,
  address,
  socialLinks: socialLinksProp = [],
  copyrightText,
  copyright,
  legalLinks = [],
  certifications: _certifications,
  primaryColor,
  backgroundColor,
  sectionBackground,
  accentColor,
}: FooterMegaColumnsProps) {
  // Merge individual contact fields into contactInfo
  const contactInfo: FooterContactInfo | undefined =
    contactInfoProp ??
    (phone || email || address
      ? { phone: phone ?? "", email: email ?? "", address: address ?? "" }
      : undefined);
  // Normalize socialLinks: accept both SocialLink[] and Record<string, string>
  const socialLinks: SocialLink[] = Array.isArray(socialLinksProp)
    ? socialLinksProp
    : Object.entries(socialLinksProp as Record<string, string>).map(([platform, url]) => ({ platform, url }));

  const resolvedNavColumns = (
    columnLinks.length > 0 ? columnLinks : columns
  ).filter((c): c is FooterColumn => Boolean(c));
  const navColumns = resolvedNavColumns.slice(0, 4);

  const mainAbout = description ?? aboutText;
  const extraAbout =
    description && aboutText && description !== aboutText ? aboutText : "";
  const brandLabel = headline ?? companyName ?? brandName ?? "";
  const logoSrc = imageUrl || logoUrl || brandLogoUrl || "";
  const tagOrSub = subheadline || tagline || "";
  const hasAbout =
    mainAbout.length > 0 ||
    extraAbout.length > 0 ||
    brandLabel.length > 0 ||
    Boolean(logoSrc) ||
    tagOrSub.length > 0 ||
    Boolean(contactInfo);

  const totalCols = hasAbout ? 1 + navColumns.length : navColumns.length;
  if (totalCols === 0) return null;

  const sectionBg = sectionBackground ?? backgroundColor;

  const bgIsLight = isLight(sectionBg);
  const borderColor = bgIsLight ? 'border-black/10' : 'border-white/10';
  const textPrimary = bgIsLight ? 'text-zinc-900' : 'text-white';
  const textSecondary = bgIsLight ? 'text-zinc-600' : 'text-zinc-400';

  return (
    <footer
      className={`w-full border-t ${borderColor} px-4 py-8 md:px-6 md:py-10`}
      style={{ backgroundColor: sectionBg }}
      role="contentinfo"
    >
      <div className="mx-auto max-w-6xl">
        <div
          className="grid gap-6 max-md:!grid-cols-1 md:gap-8"
          style={{
            gridTemplateColumns:
              totalCols === 5
                ? "1fr repeat(4, minmax(0, 140px))"
                : totalCols === 4
                  ? "1fr repeat(3, minmax(0, 140px))"
                  : totalCols === 3
                    ? "1fr repeat(2, minmax(0, 140px))"
                    : totalCols === 2
                      ? "1fr minmax(0, 140px)"
                      : "1fr",
          }}
        >
          {/* Column 1: About */}
          {hasAbout && (
            <motion.div
              className="max-w-xs"
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] as unknown as any }}
            >
              {logoSrc ? (
                <img
                  src={logoSrc}
                  data-wf-image="imageUrl"
                  alt={logoAlt}
                  className="mb-4 h-10 w-auto object-contain object-left"
                />
              ) : (
                <EmptyImageSlot path="imageUrl" className="mb-4 h-10 w-32" />
              )}
              {brandLabel ? (
                <h2 className={`text-lg font-semibold tracking-tight ${textPrimary}`}>
                  {brandLabel}
                </h2>
              ) : null}
              {tagOrSub ? (
                <p className={`mt-2 text-sm leading-relaxed ${bgIsLight ? 'text-zinc-500' : 'text-zinc-500'}`}>
                  {tagOrSub}
                </p>
              ) : null}
              {mainAbout ? (
                <p className={`mt-3 text-sm leading-relaxed ${textSecondary}`}>
                  {mainAbout}
                </p>
              ) : null}
              {extraAbout ? (
                <p className={`mt-3 text-sm leading-relaxed ${bgIsLight ? 'text-zinc-500' : 'text-zinc-500'}`}>
                  {extraAbout}
                </p>
              ) : null}
              {socialLinks.length > 0 ? (
                <ul className="mt-4 flex flex-wrap gap-2">
                  {socialLinks.map((s, i) => {
                    const platform = (s.platform ?? "").toLowerCase();
                    const label = platform
                      ? platform.charAt(0).toUpperCase() + platform.slice(1)
                      : "Social";
                    return (
                      <li key={`${platform}-${i}`}>
                        <a
                          href={s.url ?? s.href ?? "#"}
                          data-wf-href={Array.isArray(socialLinksProp) ? `socialLinks.${i}.url` : `socialLinks.${s.platform}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={label}
                          className={`flex h-9 w-9 items-center justify-center rounded-md border ${borderColor} ${textSecondary} transition-colors`}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.color = primaryColor;
                            e.currentTarget.style.borderColor = primaryColor;
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.color = "";
                            e.currentTarget.style.borderColor = "";
                          }}
                        >
                          <SocialIcon platform={platform} className="h-[18px] w-[18px]" />
                        </a>
                      </li>
                    );
                  })}
                </ul>
              ) : null}
              {contactInfo && (contactInfo.email || contactInfo.phone || contactInfo.address || contactInfo.hours) ? (
                <ul className={`mt-4 space-y-2 text-sm ${textSecondary}`}>
                  {/* Each line is guarded independently — contactInfo may
                      carry any subset of email/phone/address/hours (the builder's
                      footer composite emits only the fields with values).
                      Skipping missing fields avoids empty mailto:/tel: links. */}
                  {contactInfo.email ? (
                    <li>
                      <a
                        href={`mailto:${contactInfo.email}`}
                        data-wf-email="contactInfo.email"
                        className={`transition-colors ${bgIsLight ? 'hover:text-zinc-900' : 'hover:text-white'}`}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.color = primaryColor;
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.color = "";
                        }}
                      >
                        {contactInfo.email}
                      </a>
                    </li>
                  ) : null}
                  {contactInfo.phone ? (
                    <li>
                      <a
                        href={`tel:${contactInfo.phone.replace(/\D/g, "")}`}
                        data-wf-tel="contactInfo.phone"
                        className={`transition-colors ${bgIsLight ? 'hover:text-zinc-900' : 'hover:text-white'}`}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.color = primaryColor;
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.color = "";
                        }}
                      >
                        {contactInfo.phone}
                      </a>
                    </li>
                  ) : null}
                  {contactInfo.address ? (
                    <li className="leading-relaxed">{contactInfo.address}</li>
                  ) : null}
                  {contactInfo.hours ? (
                    <li className="leading-relaxed whitespace-pre-line">{contactInfo.hours}</li>
                  ) : null}
                </ul>
              ) : null}
            </motion.div>
          )}

          {/* Link columns */}
          {navColumns.map((col, colIndex) => (
            <motion.nav
              key={`${col.title ?? col.headline ?? "col"}-${colIndex}`}
              className="flex flex-col gap-4"
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{
                duration: 0.4,
                delay: (colIndex + 1) * 0.05,
                ease: [0.22, 1, 0.36, 1] as unknown as any,
              }}
              aria-label={col.title ?? col.headline ?? "Links"}
            >
              <h3 className={`text-xs font-semibold uppercase tracking-wider ${bgIsLight ? 'text-zinc-900/90' : 'text-white/90'}`}>
                {col.title ?? col.headline}
              </h3>
              <ul className="flex flex-col gap-3">
                {col.links?.map((link, i) => (
                  <li key={i}>
                    <LinkItem link={link} primaryColor={primaryColor} textSecondary={textSecondary} />
                  </li>
                ))}
              </ul>
            </motion.nav>
          ))}
        </div>

        <motion.div
          className={`mt-8 border-t ${borderColor} pt-6 text-center text-xs md:mt-14 md:pt-8 ${bgIsLight ? 'text-zinc-500' : 'text-zinc-500'}`}
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.3 }}
        >
          {legalLinks.length > 0 ? (
            <nav
              className="mb-6 flex flex-wrap justify-center gap-x-6 gap-y-2"
              aria-label="Legal links"
            >
              {legalLinks.map((link, i) => (
                <LinkItem
                  key={`${link.href}-${i}`}
                  link={link}
                  primaryColor={primaryColor}
                  textSecondary={textSecondary}
                />
              ))}
            </nav>
          ) : null}
          {copyrightText ? (
            <span dangerouslySetInnerHTML={{ __html: copyrightText }} />
          ) : copyright ? (
            <span>{copyright}</span>
          ) : (
            <span>© {new Date().getFullYear()}. All rights reserved.</span>
          )}
        </motion.div>
      </div>
    </footer>
  );
}
