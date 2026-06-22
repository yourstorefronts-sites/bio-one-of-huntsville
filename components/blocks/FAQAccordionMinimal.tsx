"use client";

import type { BlockHeadlineProps } from "./blockHeadlineProps";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { isLight } from "@/lib/colorUtils";
import EmptyImageSlot from "@/components/EmptyImageSlot";

export type FAQItem = {
  question: string;
  answer: string;
};

type FAQAccordionMinimalProps = {
  title?: string;
  faqs?: FAQItem[];
  /** Alias for `faqs`. */
  items?: FAQItem[];
  primaryColor: string;
  backgroundColor: string;
  accentColor: string;
} & BlockHeadlineProps;

const DEFAULT_PRIMARY = "#a78bfa";
const EASE = [0.22, 1, 0.36, 1] as const;

function PlusIcon({ open, primaryColor, textMuted }: { open: boolean; primaryColor: string; textMuted: string }) {
  return (
    <motion.span
      className="flex h-6 w-6 shrink-0 items-center justify-center"
      initial={false}
      animate={{
        rotate: open ? 45 : 0,
        color: open ? primaryColor : textMuted,
      }}
      transition={{ duration: 0.25, ease: EASE }}
      aria-hidden
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        className="h-5 w-5"
      >
        <path d="M12 5v14M5 12h14" />
      </svg>
    </motion.span>
  );
}

export default function FAQAccordionMinimal({
  title = "FAQ",
  faqs = [],
  items = [],
  headline = "",
  subheadline = "",
  imageUrl = "",
  primaryColor,
  backgroundColor,
  sectionBackground,
  accentColor,
}: FAQAccordionMinimalProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const sectionBg = sectionBackground ?? backgroundColor;

  const bgIsLight = isLight(sectionBg);
  const cardBorder = bgIsLight ? 'border-black/10' : 'border-white/10';
  const questionColor = bgIsLight ? '#1a1a1a' : '#ffffff';
  const answerColor = bgIsLight ? '#4a4a4a' : '#cccccc';
  const textMutedRaw = bgIsLight ? 'rgba(82,82,91,0.7)' : 'rgba(255,255,255,0.7)';

  const list = faqs.length > 0 ? faqs : items;
  if (!list.length) return null;

  const displayTitle = headline || title;

  return (
    <section className={`w-full px-4 py-8 md:px-6 md:py-12`} style={{ backgroundColor: sectionBg }}>
      {imageUrl ? (
        <motion.img
          src={imageUrl}
          data-wf-image="imageUrl"
          alt=""
          className="mx-auto mb-8 h-32 max-w-2xl rounded-2xl object-cover md:h-40"
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.5, ease: EASE }}
        />
      ) : (
        <EmptyImageSlot path="imageUrl" className="mx-auto mb-8 h-32 max-w-2xl md:h-40" />
      )}
      <motion.h2
        className="mb-4 text-center text-3xl font-semibold tracking-tight md:text-4xl lg:text-5xl"
        style={{ color: questionColor }}
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ duration: 0.5, ease: EASE }}
      >
        {displayTitle}
      </motion.h2>
      {subheadline ? (
        <motion.p
          className="mx-auto mb-10 max-w-3xl text-center text-base md:text-lg"
          style={{ color: answerColor }}
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.45, delay: 0.05, ease: EASE }}
        >
          {subheadline}
        </motion.p>
      ) : (
        <div className="mb-10" aria-hidden />
      )}

      <div className={`mx-auto max-w-2xl border ${cardBorder}`}>
        {list.map((faq, index) => {
          const isOpen = openIndex === index;
          return (
            <div
              key={`${faq.question}-${index}`}
              className={`border-b ${cardBorder} last:border-b-0`}
            >
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? null : index)}
                className={`flex w-full items-center justify-between gap-4 py-5 pl-5 pr-4 text-left transition-colors ${bgIsLight ? 'hover:bg-black/[0.02]' : 'hover:bg-white/[0.02]'}`}
                aria-expanded={isOpen}
                aria-controls={`faq-answer-${index}`}
                id={`faq-question-${index}`}
              >
                <span className="text-lg font-normal leading-snug md:text-xl" style={{ color: questionColor }}>
                  {faq.question}
                </span>
                <PlusIcon open={isOpen} primaryColor={primaryColor} textMuted={textMutedRaw} />
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    id={`faq-answer-${index}`}
                    role="region"
                    aria-labelledby={`faq-question-${index}`}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: EASE }}
                    className="overflow-hidden"
                  >
                    <p className={`border-t ${cardBorder} px-5 pb-5 pt-0 text-lg font-normal leading-relaxed md:text-xl`} style={{ color: answerColor }}>
                      {faq.answer}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </section>
  );
}
