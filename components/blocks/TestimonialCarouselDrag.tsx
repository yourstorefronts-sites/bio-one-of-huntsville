"use client";

import type { BlockHeadlineProps } from "./blockHeadlineProps";
import { motion, animate, useMotionValue } from "framer-motion";
import { useLayoutEffect, useRef, useState, useEffect, useId, type CSSProperties } from "react";
import { isLight } from "@/lib/colorUtils";
import { useEditMode } from "@/components/EditModeProvider";

export type TestimonialReview = {
  name?: string;
  /** Builder alias for `name`. */
  author?: string;
  quote?: string;
  rating?: number;
  /** Builder — accepted but not displayed. */
  role?: string;
  image?: string;
  imageUrl?: string;
  /** Builder — accepted but not displayed. */
  location?: string;
};

type TestimonialCarouselDragProps = {
  title?: string;
  reviews?: TestimonialReview[];
  /** Builder alias for `reviews`. */
  testimonials?: TestimonialReview[];
  primaryColor: string;
  backgroundColor: string;
  accentColor: string;
} & BlockHeadlineProps;

const DEFAULT_PRIMARY = "#10b981";
const EDGE_MASK = "linear-gradient(to right, transparent, black 8%, black 92%, transparent)";
const CLAMP_LINES = 4;
const STAR_PATH = "M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z";

// Renders a star filled 0..1 of the way across, so half-star ratings (4.5) show
// a half-filled star. An outline star sits underneath; the filled copy is clipped
// to the fill fraction.
function StarIcon({ fill, primaryColor, unfillColor }: { fill: number; primaryColor: string; unfillColor: string }) {
  const rawId = useId();
  const clipId = `wf-star-${rawId.replace(/:/g, "")}`;
  const clamped = Math.max(0, Math.min(1, fill));
  return (
    <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24">
      <defs>
        <clipPath id={clipId}>
          <rect x="0" y="0" width={24 * clamped} height="24" />
        </clipPath>
      </defs>
      <path d={STAR_PATH} fill="none" stroke={unfillColor} strokeWidth={1.5} />
      <path d={STAR_PATH} fill={primaryColor} clipPath={`url(#${clipId})`} />
    </svg>
  );
}

function CarouselCard({
  review,
  index,
  cardBg,
  cardBorder,
  textPrimary,
  textSecondary,
  primaryColor,
  starUnfillColor,
}: {
  review: TestimonialReview;
  index: number;
  cardBg: string;
  cardBorder: string;
  textPrimary: string;
  textSecondary: string;
  primaryColor: string;
  starUnfillColor: string;
}) {
  const quoteRef = useRef<HTMLParagraphElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [overflowing, setOverflowing] = useState(false);

  const edit = useEditMode();
  const editing = edit?.mode === 'text';
  const [rating, setRating] = useState<number>(review.rating ?? 5);
  useEffect(() => {
    setRating(review.rating ?? 5);
  }, [review.rating]);

  const adjustRating = async (delta: number) => {
    if (!edit) return;
    const next = Math.max(0, Math.min(5, Math.round((rating + delta) * 2) / 2));
    if (next === rating) return;
    setRating(next);
    const wrapper = cardRef.current?.closest("[data-wf-section-index]") as HTMLElement | null;
    if (!wrapper) return;
    const sectionIndex = Number(wrapper.dataset.wfSectionIndex);
    if (!Number.isFinite(sectionIndex)) return;
    const component = wrapper.dataset.wfSectionComponent ?? "TestimonialCarouselDrag";
    await edit.saveOverride(sectionIndex, component, `reviews.${index}.rating`, next);
  };

  useLayoutEffect(() => {
    const el = quoteRef.current;
    if (!el || expanded) return;
    const measure = () => setOverflowing(el.scrollHeight > el.clientHeight + 1);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [expanded, review.quote]);

  const quoteStyle: CSSProperties = expanded
    ? { color: textSecondary }
    : {
        color: textSecondary,
        display: "-webkit-box",
        WebkitLineClamp: CLAMP_LINES,
        WebkitBoxOrient: "vertical",
        overflow: "hidden",
      };

  return (
    <motion.div
      ref={cardRef}
      className={`flex flex-col shrink-0 w-[300px] overflow-hidden rounded-3xl border ${cardBorder} ${cardBg} p-8 backdrop-blur-sm md:w-[400px]`}
      style={{ minHeight: 220 }}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-20px" }}
      transition={{ duration: 0.5, delay: index * 0.05, ease: [0.22, 1, 0.36, 1] as unknown as any }}
    >
      <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <StarIcon key={star} fill={rating - (star - 1)} primaryColor={primaryColor} unfillColor={starUnfillColor} />
        ))}
      </div>
      {editing && (
        <div className="mt-2 flex items-center gap-2" data-wf-noedit>
          <button
            type="button"
            onClick={() => adjustRating(-0.5)}
            aria-label="Decrease rating by half a star"
            className="flex h-6 w-6 items-center justify-center rounded-full border text-sm font-bold leading-none"
            style={{ borderColor: primaryColor, color: primaryColor }}
          >
            −
          </button>
          <span className="text-xs tabular-nums" style={{ color: textSecondary }}>{rating.toFixed(1)}</span>
          <button
            type="button"
            onClick={() => adjustRating(0.5)}
            aria-label="Increase rating by half a star"
            className="flex h-6 w-6 items-center justify-center rounded-full border text-sm font-bold leading-none"
            style={{ borderColor: primaryColor, color: primaryColor }}
          >
            +
          </button>
        </div>
      )}
      <p ref={quoteRef} className="mt-4 text-sm leading-relaxed" style={quoteStyle}>
        "<span>{review.quote}</span>"
      </p>
      {(overflowing || expanded) && (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="mt-2 self-start text-xs font-semibold underline-offset-2 hover:underline"
          style={{ color: primaryColor }}
          data-wf-noedit
        >
          {expanded ? "Read less" : "Read more"}
        </button>
      )}
      <p className="mt-auto pt-4 text-sm font-semibold tracking-tight" style={{ color: textPrimary }}>
        — <span>{review.name ?? review.author}</span>
      </p>
    </motion.div>
  );
}

export default function TestimonialCarouselDrag({
  title = "What people say",
  reviews = [],
  testimonials = [],
  primaryColor,
  backgroundColor,
  sectionBackground,
  accentColor,
  headline,
}: TestimonialCarouselDragProps) {
  const sectionBg = sectionBackground ?? backgroundColor;
  const bgIsLight = isLight(sectionBg);
  const cardBg = bgIsLight ? 'bg-black/5' : 'bg-white/5';
  const cardBorder = bgIsLight ? 'border-black/10' : 'border-white/10';
  const textPrimary = bgIsLight ? '#1a1a1a' : '#ffffff';
  const textSecondary = bgIsLight ? '#4a4a4a' : '#cccccc';

  const resolvedReviews = reviews.length > 0 ? reviews : testimonials;
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [dragConstraints, setDragConstraints] = useState({ left: 0, right: 0 });
  const [activeIndex, setActiveIndex] = useState(0);
  const x = useMotionValue(0);

  const handleDotClick = (index: number) => {
    setActiveIndex(index);
    if (!trackRef.current || resolvedReviews.length <= 1) return;
    const cardWidth = trackRef.current.scrollWidth / resolvedReviews.length;
    const targetX = Math.max(dragConstraints.left, -index * cardWidth);
    animate(x, targetX, { type: "spring", damping: 30, stiffness: 300 });
  };

  const handleDragEnd = () => {
    if (!trackRef.current || resolvedReviews.length <= 1) return;
    const cardWidth = trackRef.current.scrollWidth / resolvedReviews.length;
    const idx = Math.round(-x.get() / cardWidth);
    setActiveIndex(Math.max(0, Math.min(resolvedReviews.length - 1, idx)));
  };

  useLayoutEffect(() => {
    const container = containerRef.current;
    const track = trackRef.current;
    if (!container || !track) return;
    const ro = new ResizeObserver(() => {
      const cw = container.offsetWidth;
      const tw = track.scrollWidth;
      const maxDrag = Math.max(0, tw - cw);
      setDragConstraints({ left: -maxDrag, right: 0 });
    });
    ro.observe(container);
    ro.observe(track);
    return () => ro.disconnect();
  }, [resolvedReviews.length]);

  if (!resolvedReviews.length) return null;

  const starUnfillColor = bgIsLight ? "rgba(0,0,0,0.2)" : "rgba(255,255,255,0.3)";

  return (
    <section
      className={`w-full px-4 py-8 md:px-6 md:py-12`}
      style={{ backgroundColor: sectionBg }}
    >
      <motion.h2
        className="mb-10 text-center font-sans text-3xl font-semibold tracking-tight md:text-4xl"
        style={{ color: textPrimary }}
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] as unknown as any }}
      >
        {headline || title}
      </motion.h2>

      <div ref={containerRef} className="relative overflow-hidden" style={{ WebkitMaskImage: EDGE_MASK, maskImage: EDGE_MASK }}>
        <motion.div
          ref={trackRef}
          className="flex cursor-grab gap-6 active:cursor-grabbing"
          drag="x"
          dragConstraints={dragConstraints}
          dragElastic={0.1}
          style={{
            x,
            paddingLeft: "max(1rem, calc((100vw - 1200px) / 2))",
            paddingRight: "max(1rem, calc((100vw - 1200px) / 2))",
          }}
          onDragEnd={handleDragEnd}
        >
          {resolvedReviews.map((review, i) => (
            <CarouselCard
              key={`${review.name ?? review.author}-${i}`}
              review={review}
              index={i}
              cardBg={cardBg}
              cardBorder={cardBorder}
              textPrimary={textPrimary}
              textSecondary={textSecondary}
              primaryColor={primaryColor}
              starUnfillColor={starUnfillColor}
            />
          ))}
        </motion.div>
      </div>
      <div className="mt-4 flex justify-center gap-2">
        {resolvedReviews.map((_, i) => (
          <button
            key={i}
            onClick={() => handleDotClick(i)}
            aria-label={`Go to review ${i + 1}`}
            className="rounded-full transition-all duration-300"
            style={{
              backgroundColor: i === activeIndex ? primaryColor : `${primaryColor}40`,
              width: i === activeIndex ? '24px' : '8px',
              height: '8px',
            }}
          />
        ))}
      </div>
      <p className="mt-2 text-center text-sm md:hidden" style={{ color: textSecondary }} data-wf-noedit>
        Swipe to see more reviews
      </p>
    </section>
  );
}
