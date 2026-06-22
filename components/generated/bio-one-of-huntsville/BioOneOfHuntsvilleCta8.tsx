"use client";

import type { ArchitectCtaProps } from "@/components/blocks/architectProps";
import { motion } from "framer-motion";
import { Phone, ShieldCheck, Clock, MapPin } from "lucide-react";
import { isLight } from "@/lib/colorUtils";

type BioOneOfHuntsvilleCta8Props = ArchitectCtaProps & {
  urgency?: boolean;
  logoUrl?: string;
  buttonText?: string;
  secondaryCTA?: string;
  ctaLink?: string;
  backgroundImageUrl?: string;
};

const EASE = [0.22, 1, 0.36, 1] as const;

export default function BioOneOfHuntsvilleCta8({
  headline = "Need Immediate Biohazard Cleanup in Huntsville?",
  subheadline,
  ctaText = "We're available 24/7. Call now for discreet, professional service.",
  secondaryCtaText,
  secondaryCTA,
  ctaHref,
  ctaLink,
  secondaryCtaHref,
  buttonText,
  reassuranceCaption = "Unmarked vehicles. Insurance coordination. Locally owned by Jake Snavely.",
  phoneCardLabel = "Direct line to our on-call technician",
  availabilityLabel = "24/7 Emergency Response",
  heritageCaption = "Serving Huntsville for over a decade",
  servicesLabel = "Crime Scene · Decomposition · Biohazard Decontamination",
  urgencyLabel = "Discreet response, dispatched now",
  licenseLabel,
  locationByline = "Bio-One of Huntsville · Compassionate, professional trauma scene remediation",
  servingSinceLabel,
  experienceLabel = "13+ years of local ownership experience",
  serviceAreaLabel = "Huntsville & surrounding areas",
  phone = "256-677-6111",
  phoneTelHref,
  imageAlt = "Bio-One of Huntsville biohazard remediation team responding to a call",
  urgency = true,
  logoUrl,
  primaryColor,
  backgroundColor,
  accentColor,
  sectionBackground,
}: BioOneOfHuntsvilleCta8Props) {
  const sectionBg = sectionBackground ?? backgroundColor;
  const bgIsLight = isLight(sectionBg);

  const textPrimary = bgIsLight ? "text-zinc-900" : "text-white";
  const textSecondary = bgIsLight ? "text-zinc-600" : "text-zinc-300";
  const textMuted = bgIsLight ? "text-zinc-500" : "text-zinc-400";

  const resolvedButtonText = ctaText && ctaText.length < 40 ? ctaText : buttonText ?? "Call Now";
  const callButtonLabel = buttonText ?? "Call 256-677-6111 Now";
  const resolvedSecondary = secondaryCtaText ?? secondaryCTA ?? "Request a Callback";

  // Build tel: href from phone (Rule 14 — phone exception)
  const telDigits = (phone ?? "").replace(/[^\d+]/g, "");
  const telHref = telDigits ? `tel:${telDigits}` : (ctaHref ?? ctaLink ?? "#contact");
  const secondaryHref = secondaryCtaHref ?? "#contact";

  // Surface tokens derived from sectionBg (Rule 21)
  const cardBg = `color-mix(in srgb, ${sectionBg} 88%, ${primaryColor})`;
  const emphasisCardBg = `color-mix(in srgb, ${sectionBg} 72%, ${primaryColor})`;
  const subtleBg = `color-mix(in srgb, ${sectionBg} 92%, ${accentColor})`;
  const dividerBg = `color-mix(in srgb, ${primaryColor} 30%, transparent)`;
  const cardBorder = `color-mix(in srgb, ${primaryColor} 22%, transparent)`;

  const buttonTextOnPrimary = isLight(primaryColor) ? "#0a0a0a" : "#ffffff";

  return (
    <section
      className="relative w-full overflow-hidden px-4 py-20 md:px-8 md:py-28"
      style={{ backgroundColor: sectionBg }}
    >
      {/* Subtle grid pattern using brand tokens */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.25]"
        style={{
          backgroundImage: `linear-gradient(to right, ${primaryColor}14 1px, transparent 1px), linear-gradient(to bottom, ${primaryColor}14 1px, transparent 1px)`,
          backgroundSize: "56px 56px",
        }}
        aria-hidden
      />

      <div className="relative mx-auto grid max-w-6xl grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
        {/* LEFT — content column, left-aligned (Rule 20) */}
        <div className="lg:col-span-7">
          {urgency && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.5, ease: EASE }}
              className="mb-6 inline-flex items-center gap-2 rounded-full px-3 py-1.5"
              style={{
                backgroundColor: `color-mix(in srgb, ${primaryColor} 18%, transparent)`,
                border: `1px solid ${cardBorder}`,
              }}
            >
              <span
                className="inline-block h-2 w-2 rounded-full"
                style={{ backgroundColor: primaryColor }}
                aria-hidden
              />
              <span
                className={`text-xs font-semibold uppercase tracking-wider ${textPrimary}`}
                data-wf-path="urgencyLabel"
              >
                {urgencyLabel}
              </span>
            </motion.div>
          )}

          <motion.h2
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.6, ease: EASE }}
            className={`font-sans text-3xl font-semibold leading-tight tracking-tight md:text-4xl lg:text-5xl ${textPrimary}`}
            data-wf-path="headline"
          >
            {headline}
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.55, delay: 0.08, ease: EASE }}
            className={`mt-5 max-w-xl text-lg leading-relaxed md:text-xl ${textSecondary}`}
            data-wf-path="ctaText"
          >
            {ctaText}
          </motion.p>

          {subheadline && (
            <p className={`mt-3 max-w-xl text-base leading-relaxed ${textMuted}`} data-wf-path="subheadline">
              {subheadline}
            </p>
          )}

          {/* CTA row — trailing-edge variety */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.5, delay: 0.16, ease: EASE }}
            className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center"
          >
            <a
              href={telHref}
              data-wf-tel="phone"
              className="group inline-flex items-center justify-center gap-3 rounded-2xl px-7 py-4 text-base font-semibold shadow-xl transition-transform hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
              style={{
                backgroundColor: primaryColor,
                color: buttonTextOnPrimary,
              }}
            >
              <Phone className="h-5 w-5" aria-hidden />
              <span data-wf-path="buttonText">{callButtonLabel}</span>
            </a>

            <a
              href={secondaryHref}
              data-wf-href="secondaryCtaHref"
              className={`inline-flex items-center justify-center gap-2 rounded-2xl px-6 py-4 text-base font-semibold transition-colors focus:outline-none focus-visible:ring-2 ${textPrimary}`}
              style={{
                border: `1px solid ${cardBorder}`,
                backgroundColor: subtleBg,
              }}
            >
              <span data-wf-path="secondaryCtaText">{resolvedSecondary}</span>
            </a>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.5, delay: 0.24, ease: EASE }}
            className={`mt-6 max-w-xl text-sm leading-relaxed ${textMuted}`}
            data-wf-path="reassuranceCaption"
          >
            {reassuranceCaption}
          </motion.p>
        </div>

        {/* RIGHT — info cards with size variation (Rule 19) */}
        <div className="flex flex-col gap-4 lg:col-span-5">
          {/* Emphasis card — phone (largest, primary-tinted) */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.55, ease: EASE }}
            className="rounded-2xl p-6 shadow-lg"
            style={{
              backgroundColor: emphasisCardBg,
              border: `1px solid ${cardBorder}`,
            }}
          >
            <div className="flex items-center gap-3">
              <div
                className="flex h-10 w-10 items-center justify-center rounded-xl"
                style={{ backgroundColor: primaryColor }}
              >
                <Phone className="h-5 w-5" style={{ color: buttonTextOnPrimary }} aria-hidden />
              </div>
              <p className={`text-xs font-semibold uppercase tracking-wider ${textMuted}`} data-wf-path="phoneCardLabel">
                {phoneCardLabel}
              </p>
            </div>
            <a
              href={telHref}
              data-wf-tel="phone"
              className={`mt-4 block font-sans text-3xl font-bold tracking-tight md:text-4xl ${textPrimary}`}
            >
              <span data-wf-path="phone">{phone}</span>
            </a>
            <div className="mt-4 h-px w-full" style={{ backgroundColor: dividerBg }} aria-hidden />
            <div className="mt-4 flex items-center gap-2">
              <Clock className="h-4 w-4" style={{ color: primaryColor }} aria-hidden />
              <span className={`text-sm font-medium ${textSecondary}`} data-wf-path="availabilityLabel">
                {availabilityLabel}
              </span>
            </div>
          </motion.div>

          {/* Secondary card — service area */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.5, delay: 0.1, ease: EASE }}
            className="rounded-2xl p-5"
            style={{
              backgroundColor: cardBg,
              border: `1px solid ${cardBorder}`,
            }}
          >
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0" style={{ color: primaryColor }} aria-hidden />
              <div>
                <p className={`text-sm font-semibold ${textPrimary}`} data-wf-path="serviceAreaLabel">
                  {serviceAreaLabel}
                </p>
                <p className={`mt-1 text-sm ${textMuted}`} data-wf-path="experienceLabel">
                  {experienceLabel}
                </p>
              </div>
            </div>
          </motion.div>

          {/* Tertiary card — services & trust */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.5, delay: 0.18, ease: EASE }}
            className="rounded-2xl p-5"
            style={{
              backgroundColor: subtleBg,
              border: `1px solid ${cardBorder}`,
            }}
          >
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0" style={{ color: primaryColor }} aria-hidden />
              <div>
                <p className={`text-xs font-semibold uppercase tracking-wider ${textMuted}`}>Specialized response</p>
                <p className={`mt-1 text-sm font-medium leading-relaxed ${textSecondary}`} data-wf-path="servicesLabel">
                  {servicesLabel}
                </p>
              </div>
            </div>
          </motion.div>

          <p className={`mt-1 text-xs ${textMuted}`} data-wf-path="locationByline">
            {locationByline}
          </p>
          {heritageCaption && (
            <p className={`text-xs ${textMuted}`} data-wf-path="heritageCaption">
              {heritageCaption}
            </p>
          )}
          {licenseLabel && (
            <p className={`text-xs ${textMuted}`} data-wf-path="licenseLabel">
              {licenseLabel}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

export const imageSlots = { type: "none" } as const;