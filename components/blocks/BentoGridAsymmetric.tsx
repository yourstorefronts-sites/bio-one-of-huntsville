"use client";

import type { BlockHeadlineProps } from "./blockHeadlineProps";
import { motion } from "framer-motion";
import { useRef, useState, useCallback } from "react";
import { isLight } from "@/lib/colorUtils";
import Icon from "./Icon";

// Optional fields below are permissive defenses against LLM nondeterminism:
// the architect prompt declares only {title, description, iconName} for this
// component, but observed runs occasionally emit extras the LLM mirrored from
// the BentoGridFeatures schema (size/badge/imageUrl/cta/href). Declaring them
// optional lets TS compile the rendered page even when an extra slips through.
// The component renders only the canonical three fields.
export type BentoAsymmetricCard = {
  title: string;
  description: string;
  iconName: string;
  size?: string;
  badge?: string;
  imageUrl?: string;
  cta?: string;
  href?: string;
};

type BentoGridAsymmetricProps = {
  title?: string;
  cards?: BentoAsymmetricCard[];
  primaryColor: string;
  backgroundColor: string;
  accentColor: string;
} & BlockHeadlineProps;

const DEFAULT_PRIMARY = "#a78bfa";
const EASE = [0.22, 1, 0.36, 1] as const;

const cardVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: EASE },
  },
};

function CardIcon({
  iconName,
  accentColor,
}: {
  iconName: string;
  accentColor: string;
}) {
  return (
    <div
      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border"
      style={{ borderColor: `${accentColor}30`, backgroundColor: `${accentColor}15` }}
      aria-hidden
    >
      <Icon name={iconName} className="h-6 w-6" color={accentColor} />
    </div>
  );
}

function AsymmetricCard({
  card,
  index,
  primaryColor,
  accentColor,
  className,
  cardBg,
  cardBorder,
  textPrimary,
  textSecondary,
}: {
  card: BentoAsymmetricCard;
  index: number;
  primaryColor: string;
  accentColor: string;
  className?: string;
  cardBg: string;
  cardBorder: string;
  textPrimary: string;
  textSecondary: string;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [glow, setGlow] = useState({ x: 50, y: 50, opacity: 0 });

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!cardRef.current) return;
      const rect = cardRef.current.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      setGlow({ x, y, opacity: 1 });
    },
    []
  );

  const handleMouseLeave = useCallback(() => {
    setGlow((g) => ({ ...g, opacity: 0 }));
  }, []);

  const glowColor = `${primaryColor}35`;
  const glowSize = 120;

  return (
    <motion.div
      ref={cardRef}
      variants={cardVariants}
      className={`group relative overflow-hidden rounded-3xl border p-6 backdrop-blur-sm transition-colors duration-300 md:min-h-[180px] md:p-8 ${cardBg} ${cardBorder} ${className ?? ""}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        boxShadow: glow.opacity
          ? `0 0 0 1px ${primaryColor}20, 0 0 ${glowSize}px ${glowSize / 2}px ${glowColor}`
          : undefined,
        transition: "box-shadow 0.4s ease-out",
      }}
    >
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          background: `radial-gradient(circle ${glowSize}px at ${glow.x}% ${glow.y}%, ${glowColor} 0%, transparent 70%)`,
          opacity: glow.opacity,
        }}
        aria-hidden
      />
      <div className="relative z-10 flex h-full flex-col">
        <CardIcon iconName={card.iconName} accentColor={accentColor} />
        <h3 className={`mt-4 text-xl font-semibold tracking-tight ${textPrimary}`}>
          {card.title}
        </h3>
        <p className={`mt-2 text-sm leading-relaxed ${textSecondary}`}>
          {card.description}
        </p>
      </div>
    </motion.div>
  );
}

const LAYOUT = [
  "md:col-span-2 md:row-span-2 md:min-h-[360px]",
  "md:col-start-3 md:row-start-1",
  "md:col-start-4 md:row-start-1",
  "md:col-start-3 md:row-start-2",
  "md:col-start-4 md:row-start-2",
] as const;

export default function BentoGridAsymmetric({
  title = "Why choose us",
  cards = [],
  primaryColor,
  backgroundColor,
  sectionBackground,
  accentColor,
}: BentoGridAsymmetricProps) {
  const sectionBg = sectionBackground ?? backgroundColor;
  const bgIsLight = isLight(sectionBg);
  const cardBg = bgIsLight ? 'bg-zinc-100' : 'bg-white/5';
  const cardBorder = bgIsLight ? 'border-black/10' : 'border-white/10';
  const textPrimary = bgIsLight ? 'text-zinc-900' : 'text-white';
  const textSecondary = bgIsLight ? 'text-zinc-700' : 'text-zinc-400';

  // Render from the `cards` prop only — no in-component placeholder content.
  const displayCards = (cards ?? []).slice(0, 5);

  return (
    <section className={`w-full px-4 py-8 md:px-6 md:py-12`} style={{ backgroundColor: sectionBg }}>
      <motion.h2
        className={`mb-12 text-center text-3xl font-semibold tracking-tight ${textPrimary} md:text-4xl`}
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0 }}
        transition={{ duration: 0.5, ease: EASE }}
      >
        {title}
      </motion.h2>

      <motion.div
        className="mx-auto grid max-w-6xl grid-cols-1 gap-4 md:grid-cols-4 md:grid-rows-2 md:gap-6"
        variants={{
          hidden: {},
          visible: {
            transition: { staggerChildren: 0.1, delayChildren: 0.06 },
          },
        }}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0 }}
      >
        {displayCards.map((card, index) => (
          <AsymmetricCard
            key={`${card.title}-${index}`}
            card={card}
            index={index}
            primaryColor={primaryColor}
            accentColor={accentColor}
            className={LAYOUT[index]}
            cardBg={cardBg}
            cardBorder={cardBorder}
            textPrimary={textPrimary}
            textSecondary={textSecondary}
          />
        ))}
      </motion.div>
    </section>
  );
}
