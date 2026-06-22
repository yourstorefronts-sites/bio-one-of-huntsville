"use client";

import type { ArchitectHeroProps } from "@/components/blocks/architectProps";
import { motion } from "framer-motion";
import Link from "next/link";
import { Phone, ShieldCheck, Clock } from "lucide-react";
import { isLight } from "@/lib/colorUtils";

type BioOneOfHuntsvilleHero1Props = ArchitectHeroProps & {
  backgroundImageUrl?: string;
  backgroundVideoUrl?: string;
  videoUrl?: string;
  logoUrl?: string;
  businessName?: string;
  locationText?: string;
  features?: string[];
};

const EASE = [0.22, 1, 0.36, 1] as const;

export default function BioOneOfHuntsvilleHero1({
  businessName = "Bio-One of Huntsville",
  headline = "Professional Biohazard and Trauma Scene Cleanup in Huntsville",
  subheadline,
  eyebrow,
  ctaText = "Get Immediate Help",
  ctaHref,
  secondaryCtaText = "View Our Services",
  secondaryCtaHref,
  reassuranceCaption,
  phoneCardLabel,
  availabilityLabel,
  heritageCaption,
  trustBadges = [],
  locationByline,
  locationText,
  servingSinceLabel,
  experienceLabel,
  serviceAreaLabel,
  serviceChips = [],
  features = [],
  phone = "",
  imageUrl,
  imageAlt = "",
  backgroundImageUrl,
  backgroundVideoUrl,
  videoUrl,
  logoUrl,
  primaryColor,
  backgroundColor,
  accentColor,
  sectionBackground,
}: BioOneOfHuntsvilleHero1Props) {
  const sectionBg = sectionBackground || backgroundColor || "#1a1612";
  const bgIsLight = isLight(sectionBg);
  const textPrimary = bgIsLight ? "#0a0525" : "#ffffff";
  const textSecondary = bgIsLight ? "#23282d" : "rgba(255,255,255,0.78)";
  const subtleText = bgIsLight ? "rgba(10,5,37,0.65)" : "rgba(255,255,255,0.6)";

  const bgVideo = backgroundVideoUrl || videoUrl;
  const bgImage = backgroundImageUrl || imageUrl;

  const telHref = `tel:${(phone || "").replace(/\D/g, "")}`;
  const badges = (trustBadges.length > 0 ? trustBadges : features).filter(Boolean);
  const chips = serviceChips.filter(Boolean);

  const primaryCtaLink = ctaHref || "#contact";
  const secondaryCtaLink = secondaryCtaHref || "#services";

  // Panel surface derives from sectionBg (Rule 21)
  const panelBg = `color-mix(in srgb, ${sectionBg} 78%, ${primaryColor})`;
  const cardBg = `color-mix(in srgb, ${sectionBg} 85%, ${accentColor})`;
  const dividerColor = `${accentColor}55`;

  return (
    <section
      className="relative w-full overflow-hidden"
      style={{ backgroundColor: sectionBg }}
    >
      {/* Background media */}
      <div className="absolute inset-0">
        {bgVideo ? (
          <video
            className="h-full w-full object-cover"
            src={bgVideo}
            data-wf-image="backgroundVideoUrl"
            autoPlay
            muted
            loop
            playsInline
          />
        ) : bgImage ? (
          <img
            src={bgImage}
            data-wf-image="imageUrl"
            alt={imageAlt}
            className="h-full w-full object-cover"
            aria-hidden={!imageAlt}
          />
        ) : null}
      </div>

      {/* Vignette overlay — bounded ≤60% per Rule 18 */}
      <div
        className="absolute inset-0"
        aria-hidden
        style={{
          background: `linear-gradient(105deg, color-mix(in srgb, ${sectionBg} 55%, transparent) 0%, color-mix(in srgb, ${sectionBg} 35%, transparent) 50%, color-mix(in srgb, ${sectionBg} 10%, transparent) 100%)`,
        }}
      />

      {/* Subtle brand accent stripe at top */}
      <div
        className="absolute left-0 right-0 top-0 h-1"
        aria-hidden
        style={{ backgroundColor: primaryColor }}
      />

      <div className="relative mx-auto grid min-h-[92vh] w-full max-w-7xl grid-cols-1 items-center gap-10 px-6 py-20 md:px-10 lg:grid-cols-12 lg:gap-12 lg:py-28">
        {/* LEFT: editorial column, left-aligned (Rule 20 — asymmetric) */}
        <div className="lg:col-span-7">
          {logoUrl ? (
            <motion.img
              src={logoUrl}
              data-wf-image="logoUrl"
              alt=""
              className="mb-8 h-14 w-auto object-contain"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: EASE }}
            />
          ) : (
            <motion.p
              className="mb-6 text-xs font-semibold uppercase tracking-[0.22em]"
              style={{ color: primaryColor }}
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: EASE }}
              data-wf-path="businessName"
            >
              {businessName}
            </motion.p>
          )}

          {eyebrow ? (
            <motion.div
              className="mb-5 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-wider"
              style={{
                backgroundColor: `color-mix(in srgb, ${primaryColor} 18%, transparent)`,
                color: primaryColor,
                border: `1px solid ${primaryColor}55`,
              }}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: EASE }}
            >
              <span
                className="inline-block h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: primaryColor }}
                aria-hidden
              />
              <span data-wf-path="eyebrow">{eyebrow}</span>
            </motion.div>
          ) : null}

          <motion.h1
            className="text-4xl font-bold leading-[1.05] tracking-tight md:text-5xl lg:text-6xl"
            style={{ color: textPrimary }}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: EASE, delay: 0.05 }}
            data-wf-path="headline"
          >
            {headline}
          </motion.h1>

          {subheadline ? (
            <motion.p
              className="mt-5 max-w-2xl text-lg leading-relaxed md:text-xl"
              style={{ color: textSecondary }}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: EASE, delay: 0.12 }}
              data-wf-path="subheadline"
            >
              {subheadline}
            </motion.p>
          ) : null}

          {/* Location / serving line */}
          {(locationByline || locationText || serviceAreaLabel) ? (
            <motion.p
              className="mt-4 text-sm font-medium md:text-base"
              style={{ color: subtleText }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, ease: EASE, delay: 0.18 }}
              data-wf-path={
                locationByline
                  ? "locationByline"
                  : locationText
                  ? "locationText"
                  : "serviceAreaLabel"
              }
            >
              {locationByline || locationText || serviceAreaLabel}
            </motion.p>
          ) : null}

          {/* Service chips (Rule 16 — render array as-is) */}
          {chips.length > 0 ? (
            <motion.ul
              className="mt-6 flex flex-wrap gap-2"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: EASE, delay: 0.22 }}
            >
              {chips.map((chip, i) => (
                <li
                  key={`${chip}-${i}`}
                  className="rounded-full px-3 py-1 text-xs font-medium"
                  style={{
                    backgroundColor: `color-mix(in srgb, ${sectionBg} 70%, ${primaryColor})`,
                    color: textPrimary,
                    border: `1px solid ${primaryColor}40`,
                  }}
                  data-wf-path={`serviceChips.${i}`}
                >
                  {chip}
                </li>
              ))}
            </motion.ul>
          ) : null}

          {/* CTA row */}
          <motion.div
            className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASE, delay: 0.28 }}
          >
            <Link
              href={primaryCtaLink}
              data-wf-href="ctaHref"
              className="group inline-flex items-center justify-center gap-2 rounded-xl px-7 py-4 text-base font-bold tracking-tight shadow-xl transition-transform hover:scale-[1.02] active:scale-[0.98] md:text-lg"
              style={{
                backgroundColor: primaryColor,
                color: isLight(primaryColor) ? "#0a0525" : "#ffffff",
                boxShadow: `0 12px 32px -12px ${primaryColor}80`,
              }}
            >
              <Phone className="h-5 w-5" aria-hidden />
              <span data-wf-path="ctaText">{ctaText}</span>
            </Link>

            <Link
              href={secondaryCtaLink}
              data-wf-href="secondaryCtaHref"
              className="inline-flex items-center justify-center rounded-xl px-7 py-4 text-base font-semibold tracking-tight transition-colors md:text-lg"
              style={{
                backgroundColor: "transparent",
                color: textPrimary,
                border: `1.5px solid ${textPrimary}40`,
              }}
            >
              <span data-wf-path="secondaryCtaText">{secondaryCtaText}</span>
            </Link>
          </motion.div>

          {/* Reassurance caption */}
          {reassuranceCaption ? (
            <motion.p
              className="mt-5 text-sm"
              style={{ color: subtleText }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.45, ease: EASE, delay: 0.34 }}
              data-wf-path="reassuranceCaption"
            >
              {reassuranceCaption}
            </motion.p>
          ) : null}
        </div>

        {/* RIGHT: phone-priority emergency card + trust signals */}
        <motion.aside
          className="lg:col-span-5"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE, delay: 0.2 }}
        >
          <div
            className="relative overflow-hidden rounded-2xl p-6 shadow-2xl md:p-8"
            style={{
              backgroundColor: panelBg,
              border: `1px solid ${primaryColor}30`,
            }}
          >
            {/* Top label row */}
            <div className="flex items-center justify-between gap-3">
              <div
                className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider"
                style={{
                  backgroundColor: primaryColor,
                  color: isLight(primaryColor) ? "#0a0525" : "#ffffff",
                }}
              >
                <Clock className="h-3.5 w-3.5" aria-hidden />
                {availabilityLabel ? (
                  <span data-wf-path="availabilityLabel">{availabilityLabel}</span>
                ) : (
                  <span>24/7 Response</span>
                )}
              </div>
              <ShieldCheck
                className="h-6 w-6"
                style={{ color: primaryColor }}
                aria-hidden
              />
            </div>

            {/* Phone call-out */}
            <div className="mt-6">
              {phoneCardLabel ? (
                <p
                  className="text-xs font-semibold uppercase tracking-[0.18em]"
                  style={{ color: subtleText }}
                  data-wf-path="phoneCardLabel"
                >
                  {phoneCardLabel}
                </p>
              ) : (
                <p
                  className="text-xs font-semibold uppercase tracking-[0.18em]"
                  style={{ color: subtleText }}
                >
                  Call Now — Confidential
                </p>
              )}
              {phone ? (
                <a
                  href={telHref}
                  data-wf-tel="phone"
                  className="mt-2 block text-3xl font-bold tracking-tight transition-opacity hover:opacity-80 md:text-4xl"
                  style={{ color: textPrimary }}
                >
                  <span data-wf-path="phone">{phone}</span>
                </a>
              ) : null}
            </div>

            {/* Divider */}
            <div
              className="my-6 h-px w-full"
              style={{ backgroundColor: dividerColor }}
              aria-hidden
            />

            {/* Trust badges — varied emphasis (Rule 19) */}
            {badges.length > 0 ? (
              <ul className="space-y-3">
                {badges.map((badge, i) => {
                  const isPrimary = i === 0;
                  return (
                    <li
                      key={`${badge}-${i}`}
                      className="flex items-start gap-3 rounded-lg p-3"
                      style={{
                        backgroundColor: isPrimary
                          ? `color-mix(in srgb, ${sectionBg} 72%, ${primaryColor})`
                          : `color-mix(in srgb, ${sectionBg} 88%, ${accentColor})`,
                        border: isPrimary
                          ? `1px solid ${primaryColor}50`
                          : `1px solid ${accentColor}30`,
                      }}
                    >
                      <span
                        className="mt-0.5 inline-flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full"
                        style={{
                          backgroundColor: isPrimary ? primaryColor : `${primaryColor}30`,
                        }}
                        aria-hidden
                      >
                        <ShieldCheck
                          className="h-3 w-3"
                          style={{
                            color: isPrimary
                              ? isLight(primaryColor)
                                ? "#0a0525"
                                : "#ffffff"
                              : primaryColor,
                          }}
                        />
                      </span>
                      <span
                        className="text-sm font-medium leading-snug"
                        style={{ color: textPrimary }}
                        data-wf-path={
                          trustBadges.length > 0
                            ? `trustBadges.${i}`
                            : `features.${i}`
                        }
                      >
                        {badge}
                      </span>
                    </li>
                  );
                })}
              </ul>
            ) : null}

            {/* Heritage / experience footer */}
            {(heritageCaption || experienceLabel || servingSinceLabel) ? (
              <div
                className="mt-6 rounded-lg p-4"
                style={{ backgroundColor: cardBg }}
              >
                {experienceLabel ? (
                  <p
                    className="text-xs font-bold uppercase tracking-wider"
                    style={{ color: primaryColor }}
                    data-wf-path="experienceLabel"
                  >
                    {experienceLabel}
                  </p>
                ) : null}
                {heritageCaption ? (
                  <p
                    className="mt-1 text-sm leading-relaxed"
                    style={{ color: textSecondary }}
                    data-wf-path="heritageCaption"
                  >
                    {heritageCaption}
                  </p>
                ) : servingSinceLabel ? (
                  <p
                    className="mt-1 text-sm leading-relaxed"
                    style={{ color: textSecondary }}
                    data-wf-path="servingSinceLabel"
                  >
                    {servingSinceLabel}
                  </p>
                ) : null}
              </div>
            ) : null}
          </div>
        </motion.aside>
      </div>
    </section>
  );
}

export const imageSlots = {
  type: "single" as const,
  field: "imageUrl",
  field_aliases: ["imageUrl", "backgroundImageUrl"],
};