"use client";

import type { BlockHeadlineProps } from "./blockHeadlineProps";
import {
  animate,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useTransform,
} from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { isLight } from "@/lib/colorUtils";

export type StatItem = {
  label: string;
  value: number | string;
  suffix?: string;
};

type StatCounterGridProps = {
  sectionTitle?: string;
  primaryColor: string;
  backgroundColor: string;
  accentColor: string;
  stats?: StatItem[];
} & BlockHeadlineProps;

const DEFAULT_PRIMARY = "#a78bfa";

// Content-aware sizing: the longer the value string, the smaller the font, so a
// long stat (e.g. "1250000+") stays inside its card instead of overflowing into
// the neighbouring one. Sized from the FINAL value, not the animating
// intermediate, so the font doesn't jump while the number counts up. len <= 4
// is intentionally identical to the previous fixed sizing — short stats are
// visually unchanged.
function statFontSize(text: string): string {
  const len = text.length;
  if (len <= 4) return "text-4xl md:text-5xl lg:text-6xl";
  if (len <= 6) return "text-3xl md:text-4xl lg:text-5xl";
  if (len <= 9) return "text-2xl md:text-3xl lg:text-4xl";
  return "text-xl md:text-2xl lg:text-3xl";
}

function StatCard({
  index,
  stat,
  progress,
  statNumberColor,
  cardBg,
  cardBorder,
  textSecondary,
}: {
  index: number;
  stat: StatItem;
  progress: ReturnType<typeof useMotionValue<number>>;
  statNumberColor: string;
  cardBg: string;
  cardBorder: string;
  textSecondary: string;
}) {
  const numericValue = typeof stat.value === "number" ? stat.value : NaN;
  const isNumeric = !isNaN(numericValue);
  const displayValue = useTransform(progress, [0, 1], [0, isNumeric ? numericValue : 0]);
  const [display, setDisplay] = useState<number | string>(isNumeric ? 0 : stat.value);

  useMotionValueEvent(displayValue, "change", (v) => {
    if (isNumeric) setDisplay(Math.round(v));
  });

  const suffix = stat.suffix ?? "";
  const sizeClass = statFontSize(`${isNumeric ? numericValue : stat.value}${suffix}`);

  return (
    <div className={`flex min-w-0 flex-col items-center justify-center overflow-hidden rounded-2xl border px-4 py-8 backdrop-blur-sm md:py-10 ${cardBg} ${cardBorder}`}>
      <span
        className={`max-w-full font-bold tabular-nums ${sizeClass}`}
        style={{ color: statNumberColor }}
      >
        <span data-wf-path={`stats.${index}.value`}>{display}</span>
        <span data-wf-path={`stats.${index}.suffix`}>{suffix}</span>
      </span>
      <span className="mt-2 text-center text-xs font-medium uppercase tracking-widest" style={{ color: textSecondary }}>
        {stat.label}
      </span>
    </div>
  );
}

export default function StatCounterGrid({
  sectionTitle = "By The Numbers",
  primaryColor,
  backgroundColor,
  sectionBackground,
  accentColor,
  stats = [],
  headline,
}: StatCounterGridProps) {
  const sectionBg = sectionBackground ?? backgroundColor;
  const bgIsLight = isLight(sectionBg);
  const cardBg = bgIsLight ? 'bg-black/5' : 'bg-white/5';
  const cardBorder = bgIsLight ? 'border-black/10' : 'border-white/10';
  const textPrimary = bgIsLight ? '#1a1a1a' : '#ffffff';
  const textSecondary = bgIsLight ? '#4a4a4a' : '#cccccc';
  const statNumberColor = bgIsLight ? primaryColor : '#ffffff';

  const displayTitle = sectionTitle || headline;
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: true, amount: 0.2 });
  const progress = useMotionValue(0);
  const hasAnimated = useRef(false);

  useEffect(() => {
    if (isInView && !hasAnimated.current) {
      hasAnimated.current = true;
      animate(progress, 1, { duration: 2, ease: "easeOut" });
    }
  }, [isInView, progress]);

  if (!stats?.length) return null;

  return (
    <section
      ref={sectionRef}
      className={`w-full px-4 py-8 md:px-6 md:py-12`}
      style={{ backgroundColor: sectionBg }}
    >
      <h2 className="mb-10 text-center text-2xl font-semibold tracking-tight md:mb-12 md:text-3xl" style={{ color: textPrimary }}>
        {displayTitle}
      </h2>
      <div className="mx-auto grid max-w-5xl grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
        {stats.map((stat, index) => (
          <StatCard
            key={`${stat.label}-${index}`}
            index={index}
            stat={stat}
            progress={progress}
            statNumberColor={statNumberColor}
            cardBg={cardBg}
            cardBorder={cardBorder}
            textSecondary={textSecondary}
          />
        ))}
      </div>
    </section>
  );
}
