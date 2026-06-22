"use client";

import type { BlockHeadlineProps } from "./blockHeadlineProps";
import { motion, useScroll, useTransform, useMotionValueEvent } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { isLight } from "@/lib/colorUtils";
import EmptyImageSlot from "@/components/EmptyImageSlot";

export type StepCard = {
  title: string;
  description: string;
  icon?: string;
  stepNumber?: number | string;
};

type StepByStepCardsProps = {
  steps?: StepCard[];
  primaryColor: string;
  backgroundColor: string;
  accentColor: string;
} & BlockHeadlineProps;

const DEFAULT_PRIMARY = "#10b981";
const EASE = [0.22, 1, 0.36, 1] as const;
const LINE_Y = 28;

export default function StepByStepCards({
  steps = [],
  headline = "How it works",
  subheadline = "",
  imageUrl = "",
  primaryColor,
  backgroundColor,
  sectionBackground,
  accentColor,
}: StepByStepCardsProps) {
  const sectionBg = sectionBackground ?? backgroundColor;
  const bgIsLight = isLight(sectionBg);
  const cardBg = bgIsLight ? 'bg-black/5' : 'bg-white/5';
  const cardBorder = bgIsLight ? 'border-black/10' : 'border-white/10';
  const textPrimary = bgIsLight ? '#1a1a1a' : '#ffffff';
  const textSecondary = bgIsLight ? '#4a4a4a' : '#cccccc';

  const sectionRef = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isMounted, setIsMounted] = useState(false);
  useEffect(() => setIsMounted(true), []);

  // Render from the `steps` prop only — no in-component placeholder content.
  const list = (steps ?? []).slice(0, 8);
  const n = Math.max(1, list.length);

  const { scrollYProgress } = useScroll({
    target: isMounted ? sectionRef : undefined,
    offset: ["start start", "end end"],
  });

  // Track active dot
  const dotProgress = useTransform(scrollYProgress, [0, 1], [0, n - 1]);
  useMotionValueEvent(dotProgress, "change", (v) => {
    setActiveIndex(Math.min(list.length - 1, Math.max(0, Math.round(v))));
  });

  // SVG Line Dot mapping
  const dotX = useTransform(
    scrollYProgress,
    Array.from({ length: n + 1 }, (_, i) => i / n),
    Array.from({ length: n + 1 }, (_, i) => (i < n ? ((i + 0.5) / n) * 100 : ((n - 0.5) / n) * 100))
  );

  // The actual sliding mechanism for the entire row!
  // calc(-100% + 100vw) safely moves the row exactly to its end without guessing widths
  const slideX = useTransform(scrollYProgress, [0, 1], ["0px", "calc(-100% + 100vw - 3rem)"]);

  const pathD = list.map((_, i) => {
    const x = ((i + 0.5) / n) * 100;
    return `${i === 0 ? "M" : "L"} ${x},${LINE_Y}`;
  }).join(" ");

  const displayTitle = headline;

  const lineStroke = bgIsLight ? "rgba(0,0,0,0.15)" : "rgba(255,255,255,0.2)";
  const stepNumberBg = bgIsLight ? "rgba(0,0,0,0.05)" : "rgba(255,255,255,0.05)";
  const stepNumberBorder = bgIsLight ? "rgba(0,0,0,0.1)" : "rgba(255,255,255,0.2)";

  return (
    <>
      <div
        className={`w-full px-4 pb-8 pt-16 text-center md:px-6`}
        style={{ backgroundColor: sectionBg }}
      >
        {imageUrl ? (
          <img
            src={imageUrl}
            data-wf-image="imageUrl"
            alt=""
            className="mx-auto mb-6 h-32 max-w-2xl rounded-2xl object-cover md:h-40"
          />
        ) : (
          <EmptyImageSlot path="imageUrl" className="mx-auto mb-6 h-32 max-w-2xl md:h-40" />
        )}
        <h2 className="text-3xl font-semibold tracking-tight md:text-4xl" style={{ color: textPrimary }} data-wf-path="headline">
          {displayTitle}
        </h2>
        {subheadline ? (
          <p className="mx-auto mt-3 max-w-3xl text-base md:text-lg" style={{ color: textSecondary }}>
            {subheadline}
          </p>
        ) : null}
      </div>
      {/* Mobile: simple vertical stack (hidden on md+) */}
      <div className="md:hidden w-full px-4 pb-12" style={{ backgroundColor: sectionBg }}>
        <div className="mx-auto flex max-w-4xl flex-col gap-4">
          {list.map((step, i) => (
            <div
              key={`mobile-${step.title}-${i}`}
              className={`w-full rounded-2xl border ${cardBorder} ${cardBg} p-6`}
            >
              {typeof step.stepNumber === "number" ? (
                <span
                  className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold"
                  style={{ color: textPrimary, border: `1px solid ${stepNumberBorder}`, backgroundColor: stepNumberBg }}
                  aria-hidden
                >
                  {step.stepNumber}
                </span>
              ) : null}
              {step.icon ? (
                <span className="mb-3 block text-3xl" aria-hidden>{step.icon}</span>
              ) : null}
              <h3 className="font-sans text-xl font-semibold tracking-tight" style={{ color: textPrimary }}>{step.title}</h3>
              <p className="mt-2 text-lg font-normal leading-relaxed" style={{ color: textSecondary }}>{step.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Desktop: scroll-driven horizontal slider (hidden on mobile) */}
      <section
        ref={sectionRef}
        className="relative hidden w-full md:block"
        style={{ height: `${n * 60}vh`, backgroundColor: sectionBg }}
      >
        {/* Sticky wrapper */}
        <div className="sticky top-0 flex min-h-screen w-full items-center overflow-hidden px-4 md:px-6">

          {/* Sliding Row Assembly */}
          <motion.div className="relative mx-auto flex w-max min-w-full flex-col justify-center" style={{ x: slideX }}>

            <svg className="absolute left-0 right-0 top-0 h-14 w-full overflow-visible" preserveAspectRatio="none" viewBox="0 0 100 56" aria-hidden>
              <path d={pathD} fill="none" stroke={lineStroke} strokeWidth="2" strokeDasharray="6 4" />
              <motion.g style={{ x: dotX }}>
                <circle r="6" cx={0} cy={LINE_Y} fill={primaryColor} style={{ filter: `drop-shadow(0 0 12px ${primaryColor}80)` }} />
              </motion.g>
            </svg>

            <div className="flex flex-row gap-6 pt-16 pb-4 md:pb-0">
              {list.map((step, i) => {
                const isActive = activeIndex === i;
                return (
                  <motion.div
                    key={`${step.title}-${i}`}
                    className={`w-[280px] shrink-0 rounded-2xl border ${cardBorder} ${cardBg} p-6 backdrop-blur-sm md:w-[360px]`}
                    animate={{ opacity: isActive ? 1 : 0.4, scale: isActive ? 1 : 0.96 }}
                    transition={{ duration: 0.4, ease: EASE }}
                  >
                    {typeof step.stepNumber === "number" ? (
                      <span
                        className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold"
                        style={{ color: textPrimary, border: `1px solid ${stepNumberBorder}`, backgroundColor: stepNumberBg }}
                        aria-hidden
                      >
                        {step.stepNumber}
                      </span>
                    ) : null}
                    {step.icon ? (
                      <span className="mb-3 block text-3xl" aria-hidden>
                        {step.icon}
                      </span>
                    ) : null}
                    <h3 className="font-sans text-xl font-semibold tracking-tight" style={{ color: textPrimary }}>{step.title}</h3>
                    <p className="mt-2 text-lg font-normal leading-relaxed" style={{ color: textSecondary }}>{step.description}</p>
                  </motion.div>
                );
              })}
            </div>

          </motion.div>
        </div>
      </section>
    </>
  );
}
