"use client";

import type { ArchitectServicesProps } from "@/components/blocks/architectProps";
import { motion } from "framer-motion";
import { useRef, useState, useCallback } from "react";
import {
  ShieldCheck,
  Home,
  HeartPulse,
  Droplet,
  SprayCan,
  Wind,
  Recycle,
  Shield,
  ArrowRight,
  Phone,
  Clock,
  type LucideIcon,
} from "lucide-react";
import { isLight } from "@/lib/colorUtils";

type BioOneOfHuntsvilleServices3Props = ArchitectServicesProps & {
  title?: string;
  eyebrow?: string;
  reassuranceCaption?: string;
  availabilityLabel?: string;
  locationByline?: string;
  phone?: string;
  ctaText?: string;
  ctaHref?: string;
};

const EASE = [0.22, 1, 0.36, 1] as const;

const ICON_MAP: Record<string, LucideIcon> = {
  "shield-check": ShieldCheck,
  home: Home,
  "heart-pulse": HeartPulse,
  droplet: Droplet,
  "spray-can": SprayCan,
  wind: Wind,
  recycle: Recycle,
  shield: Shield,
};

function ServiceCard({
  service,
  index,
  isFeatured,
  primaryColor,
  accentColor,
  sectionBg,
  bgIsLight,
}: {
  service: any;
  index: number;
  isFeatured: boolean;
  primaryColor: string;
  accentColor: string;
  sectionBg: string;
  bgIsLight: boolean;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);

  const handleMouseEnter = useCallback(() => setHovered(true), []);
  const handleMouseLeave = useCallback(() => setHovered(false), []);

  const IconComp = ICON_MAP[service.icon as string] ?? Shield;

  // Featured card: stronger emphasis. Regular: subtle.
  const cardBg = isFeatured
    ? `color-mix(in srgb, ${sectionBg} 72%, ${primaryColor})`
    : `color-mix(in srgb, ${sectionBg} 92%, ${accentColor})`;

  const borderColor = isFeatured
    ? `color-mix(in srgb, ${sectionBg} 60%, ${primaryColor})`
    : bgIsLight
    ? `${accentColor}15`
    : `${primaryColor}25`;

  const textPrimary = bgIsLight ? "#0a0525" : "#ffffff";
  const textSecondary = bgIsLight ? "#3f3f46" : "#cbd5e1";

  // Layout span variation (Rule 19 — size variation)
  const spanClasses = isFeatured
    ? "md:col-span-2 md:row-span-2"
    : "md:col-span-1";

  const hasImage = Boolean(service.imageUrl);

  return (
    <motion.div
      ref={cardRef}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.55, delay: index * 0.06, ease: EASE }}
      className={`group relative flex flex-col overflow-hidden rounded-3xl border ${spanClasses}`}
      style={{
        backgroundColor: cardBg,
        borderColor,
        boxShadow: hovered
          ? `0 18px 40px -20px color-mix(in srgb, ${accentColor} 35%, transparent)`
          : `0 2px 8px -4px color-mix(in srgb, ${accentColor} 18%, transparent)`,
        transition: "box-shadow 0.4s ease-out, transform 0.4s ease-out",
        transform: hovered ? "translateY(-2px)" : "translateY(0)",
      }}
    >
      {hasImage && (
        <div
          className={`relative w-full overflow-hidden ${
            isFeatured ? "h-56 md:h-72" : "h-40"
          }`}
        >
          <img
            src={service.imageUrl}
            data-wf-image={`services.${index}.imageUrl`}
            alt=""
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background: `linear-gradient(180deg, transparent 40%, color-mix(in srgb, ${accentColor} 55%, transparent) 100%)`,
            }}
            aria-hidden
          />
          <div
            className="absolute left-4 top-4 flex h-11 w-11 items-center justify-center rounded-xl border backdrop-blur-0"
            style={{
              backgroundColor: primaryColor,
              borderColor: `color-mix(in srgb, ${primaryColor} 60%, ${accentColor})`,
            }}
            aria-hidden
          >
            <IconComp className="h-5 w-5" color="#ffffff" strokeWidth={2.2} />
          </div>
        </div>
      )}

      <div
        className={`relative flex flex-1 flex-col ${
          isFeatured ? "p-7 md:p-9" : "p-6"
        }`}
      >
        {!hasImage && (
          <div
            className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl"
            style={{
              backgroundColor: isFeatured
                ? primaryColor
                : `color-mix(in srgb, ${sectionBg} 78%, ${primaryColor})`,
              borderWidth: 1,
              borderStyle: "solid",
              borderColor: isFeatured
                ? `color-mix(in srgb, ${primaryColor} 60%, ${accentColor})`
                : `color-mix(in srgb, ${sectionBg} 65%, ${primaryColor})`,
            }}
            aria-hidden
          >
            <IconComp
              className="h-6 w-6"
              color={isFeatured ? "#ffffff" : primaryColor}
              strokeWidth={2.2}
            />
          </div>
        )}

        <h3
          data-wf-path={`services.${index}.title`}
          className={`font-semibold tracking-tight ${
            isFeatured ? "text-2xl md:text-3xl" : "text-lg md:text-xl"
          }`}
          style={{ color: textPrimary }}
        >
          {service.title}
        </h3>

        <p
          data-wf-path={`services.${index}.description`}
          className={`mt-3 leading-relaxed ${
            isFeatured ? "text-base" : "text-sm"
          }`}
          style={{ color: textSecondary }}
        >
          {service.description}
        </p>

        {service.link ? (
          <a
            href={service.link}
            data-wf-href={`services.${index}.link`}
            className="mt-5 inline-flex items-center gap-2 self-start rounded-full px-4 py-2 text-sm font-semibold transition-all duration-200"
            style={{
              backgroundColor: isFeatured
                ? `color-mix(in srgb, ${sectionBg} 88%, ${accentColor})`
                : "transparent",
              color: isFeatured ? primaryColor : primaryColor,
              borderWidth: 1,
              borderStyle: "solid",
              borderColor: isFeatured
                ? `color-mix(in srgb, ${sectionBg} 70%, ${primaryColor})`
                : `${primaryColor}55`,
            }}
          >
            <span data-wf-path={`services.${index}.linkLabel`}>
              Request service
            </span>
            <ArrowRight
              className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden
            />
          </a>
        ) : null}
      </div>
    </motion.div>
  );
}

export default function BioOneOfHuntsvilleServices3({
  title = "Comprehensive Biohazard Remediation Services",
  eyebrow = "Bio-One of Huntsville",
  headline,
  subheadline = "Discreet, compassionate, and professional trauma scene remediation across Huntsville and surrounding areas — available 24/7 with unmarked vehicles and complete confidentiality.",
  reassuranceCaption = "Locally owned by Jake Snavely. Insurance-friendly. Over a decade of trusted service.",
  availabilityLabel = "Available 24/7",
  locationByline = "Bio-One of Huntsville · Serving Huntsville & surrounding areas",
  phone = "",
  ctaText = "Request immediate response",
  ctaHref = "#contact",
  services = [],
  primaryColor,
  backgroundColor,
  accentColor,
  sectionBackground,
}: BioOneOfHuntsvilleServices3Props) {
  const sectionBg = sectionBackground ?? backgroundColor;
  const bgIsLight = isLight(sectionBg);

  const textPrimary = bgIsLight ? "#0a0525" : "#ffffff";
  const textSecondary = bgIsLight ? "#3f3f46" : "#cbd5e1";
  const textMuted = bgIsLight ? "#52525b" : "#94a3b8";

  const displayTitle = headline ?? title;
  const renderable = (services ?? []).filter(
    (s: any) => typeof s?.title === "string" && s.title.length > 0
  );

  const telDigits = (phone ?? "").replace(/[^\d]/g, "");

  return (
    <section
      className="relative w-full overflow-hidden px-4 py-16 md:px-6 md:py-24"
      style={{ backgroundColor: sectionBg }}
    >
      {/* Subtle decorative grid — brand-derived, not hardcoded */}
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage: `linear-gradient(to right, ${accentColor}08 1px, transparent 1px), linear-gradient(to bottom, ${accentColor}08 1px, transparent 1px)`,
          backgroundSize: "56px 56px",
          maskImage:
            "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.6) 30%, rgba(0,0,0,0.6) 70%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.6) 30%, rgba(0,0,0,0.6) 70%, transparent 100%)",
        }}
        aria-hidden
      />

      <div className="relative mx-auto max-w-6xl">
        {/* Header — left-aligned text block with right-aligned meta (asymmetric per Rule 20) */}
        <div className="mb-12 flex flex-col gap-8 md:mb-16 md:flex-row md:items-end md:justify-between">
          <motion.div
            className="max-w-2xl text-left"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.55, ease: EASE }}
          >
            <div
              className="mb-5 inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider"
              style={{
                backgroundColor: `color-mix(in srgb, ${sectionBg} 80%, ${primaryColor})`,
                color: primaryColor,
                borderWidth: 1,
                borderStyle: "solid",
                borderColor: `color-mix(in srgb, ${sectionBg} 60%, ${primaryColor})`,
              }}
            >
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: primaryColor }}
                aria-hidden
              />
              <span data-wf-path="eyebrow">{eyebrow}</span>
            </div>

            <h2
              data-wf-path="headline"
              className="text-3xl font-semibold leading-tight tracking-tight md:text-5xl"
              style={{ color: textPrimary }}
            >
              {displayTitle}
            </h2>

            {subheadline && (
              <p
                data-wf-path="subheadline"
                className="mt-5 text-base leading-relaxed md:text-lg"
                style={{ color: textSecondary }}
              >
                {subheadline}
              </p>
            )}
          </motion.div>

          <motion.div
            className="flex flex-col items-start gap-3 md:items-end md:text-right"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.55, delay: 0.1, ease: EASE }}
          >
            <div
              className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium"
              style={{
                backgroundColor: `color-mix(in srgb, ${sectionBg} 85%, ${primaryColor})`,
                color: primaryColor,
                borderWidth: 1,
                borderStyle: "solid",
                borderColor: `${primaryColor}40`,
              }}
            >
              <Clock className="h-3.5 w-3.5" aria-hidden />
              <span data-wf-path="availabilityLabel">{availabilityLabel}</span>
            </div>
            <p
              className="text-sm"
              style={{ color: textMuted }}
              data-wf-path="locationByline"
            >
              {locationByline}
            </p>
          </motion.div>
        </div>

        {/* Asymmetric service grid — first card is featured (col-span-2 row-span-2) */}
        <motion.div
          className="grid grid-cols-1 gap-5 md:grid-cols-3 md:auto-rows-fr md:gap-6"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={{
            hidden: {},
            visible: {
              transition: { staggerChildren: 0.06, delayChildren: 0.05 },
            },
          }}
        >
          {renderable.map((service: any, index: number) => (
            <ServiceCard
              key={`${service.title}-${index}`}
              service={service}
              index={index}
              isFeatured={index === 0}
              primaryColor={primaryColor}
              accentColor={accentColor}
              sectionBg={sectionBg}
              bgIsLight={bgIsLight}
            />
          ))}
        </motion.div>

        {/* Reassurance + CTA strip — trailing-edge action layout (Rule 20C) */}
        <motion.div
          className="mt-12 flex flex-col items-start justify-between gap-6 rounded-3xl border p-6 md:mt-16 md:flex-row md:items-center md:gap-8 md:p-8"
          style={{
            backgroundColor: `color-mix(in srgb, ${sectionBg} 88%, ${accentColor})`,
            borderColor: bgIsLight
              ? `${accentColor}18`
              : `${primaryColor}25`,
          }}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.55, ease: EASE }}
        >
          <div className="max-w-xl text-left">
            <p
              className="text-base font-medium md:text-lg"
              style={{ color: textPrimary }}
              data-wf-path="reassuranceCaption"
            >
              {reassuranceCaption}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 md:flex-nowrap md:justify-end">
            {phone ? (
              <a
                href={`tel:${telDigits}`}
                data-wf-tel="phone"
                className="inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold transition-all duration-200"
                style={{
                  backgroundColor: `color-mix(in srgb, ${sectionBg} 92%, ${accentColor})`,
                  color: textPrimary,
                  borderWidth: 1,
                  borderStyle: "solid",
                  borderColor: `${accentColor}35`,
                }}
              >
                <Phone className="h-4 w-4" color={primaryColor} aria-hidden />
                <span data-wf-path="phone">{phone}</span>
              </a>
            ) : null}

            <a
              href={ctaHref}
              data-wf-href="ctaHref"
              className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition-all duration-200 hover:translate-x-0.5"
              style={{
                backgroundColor: primaryColor,
                color: "#ffffff",
                boxShadow: `0 12px 28px -10px color-mix(in srgb, ${primaryColor} 55%, transparent)`,
              }}
            >
              <span data-wf-path="ctaText">{ctaText}</span>
              <ArrowRight className="h-4 w-4" aria-hidden />
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

export const imageSlots = {
  type: "array",
  path: "services",
  field: "imageUrl",
  count: null,
};