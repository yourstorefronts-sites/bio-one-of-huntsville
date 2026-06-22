/**
 * Architect-emitted prop base types for CUSTOM-generated components.
 *
 * Custom components (under `components/generated/<slug>/`) are produced by
 * the WebFactory builder's customCodeGenerator and must accept the FULL
 * superset of props that flow into them at render time:
 *
 *   1. Architect props      — emitted by homepageArchitect's blueprint per section.
 *                             The architect picks a TEMPLATE component first,
 *                             emits its template-specific props, THEN the section
 *                             may be reclassified to custom by componentDecisionAgent.
 *                             So the custom component must accept the UNION of all
 *                             template props for that section role.
 *   2. Composite props      — injected by pageAssembler.buildCompositeProps
 *                             (e.g. phoneTelHref, locationByline)
 *   3. Copy-agent labels    — injected by copyAgent's generateSectionLabels
 *                             (e.g. reassuranceCaption, trustBadges)
 *   4. Design tokens        — primaryColor / backgroundColor / accentColor /
 *                             sectionBackground / colors[]
 *                             (already on BlockHeadlineProps via DesignTokenProps)
 *
 * If a custom component declares a NARROWER interface than what the assembler
 * sends, TypeScript rejects the JSX call site at the client page and Vercel
 * deployment fails. Each Architect*Props base below is the floor — generated
 * components extend it, then add any extra design-specific props.
 *
 * The customCodeGenerator's prompt mandates extending the appropriate base
 * for the section role. To accept a new prop the architect or copy-agent
 * starts injecting: add it to the matching base type here.
 *
 * BASE TYPES ARE INTENTIONALLY PERMISSIVE. Every prop is optional. They
 * exist to prevent TS rejection at the call site, not to enforce a contract
 * on the component author.
 */

import type { BlockHeadlineProps } from './blockHeadlineProps';

// ─── COMMON BASE ─────────────────────────────────────────────────────────────
// Shared by every custom section role.

type ArchitectCommonProps = BlockHeadlineProps & {
  // ── Composite (every section type via buildCompositeProps base) ──────────
  phoneTelHref?:      string;
  locationByline?:    string;
  servingSinceLabel?: string;
  serviceAreaLabel?:  string;
  experienceLabel?:   string;

  // ── Business identifiers commonly injected ──────────────────────────────
  businessName?:    string;
  companyName?:     string;
  brandName?:       string;
  city?:            string;
  state?:           string;
  foundedYear?:     number;
  yearsExperience?: number;
  imageAlt?:        string;
  locationText?:    string;
  tagline?:         string;
  description?:     string;

  // ── CTA fields (architect uses many aliases — all accepted) ─────────────
  ctaText?:           string;
  ctaLabel?:          string;
  ctaLink?:           string;
  ctaHref?:           string;
  ctaButton?:         { text: string; href: string };
  buttonText?:        string;
  buttonLink?:        string;
  primaryCTA?:        string;
  primaryCTAHref?:    string;
  primaryCtaText?:    string;
  primaryCtaHref?:    string;
  primaryCtaLink?:    string;
  primaryButtonText?: string;
  primaryButtonHref?: string;
  ctaPrimary?:        string | { text: string; href: string };
  ctaPrimaryText?:    string;
  ctaPrimaryHref?:    string;
  ctaPrimaryLink?:    string;
  secondaryCTA?:        string;
  secondaryCTAHref?:    string;
  secondaryCtaText?:    string;
  secondaryCtaLink?:    string;
  secondaryCtaHref?:    string;
  secondaryButtonText?: string;
  secondaryButtonHref?: string;
  ctaSecondary?:        string | { text: string; href: string };
  ctaSecondaryText?:    string;
  ctaSecondaryHref?:    string;
  ctaSecondaryLink?:    string;

  // ── Background media (heroes/CTAs/galleries can all receive these) ──────
  backgroundImageUrl?: string;
  backgroundVideoUrl?: string;
  bgImageUrl?:         string;
  videoUrl?:           string;
  thumbnailUrl?:       string;

  // ── Common LLM-emitted extras across roles ──────────────────────────────
  id?:        string;
  title?:     string;
  subtitle?:  string;
  body?:      string;
  story?:     string;
  variant?:   string;
  urgency?:   boolean;
  message?:   string;
  text?:      string;
};

// ─── HERO ─────────────────────────────────────────────────────────────────────
// Union of all hero template props + composite hero-specific + copy-agent hero.

export type ArchitectHeroProps = ArchitectCommonProps & {
  // Composite (hero-specific)
  eyebrow?:      string;
  serviceChips?: string[];

  // Copy-agent labels (hero)
  reassuranceCaption?: string;
  phoneCardLabel?:     string;
  availabilityLabel?:  string;
  heritageCaption?:    string;
  trustBadges?:        string[];
  features?:           string[] | ArchitectFeatureItem[];

  // Hero template variants
  slides?:           ArchitectHeroSlide[];
  massiveHeadline?:  string;
  subtext?:          string;
  staticText?:       string;
  dynamicWords?:     string[];
  imagePosition?:    'left' | 'right';
  massiveWord?:      string;
  callToAction?:     ArchitectCtaItem[];
};

export type ArchitectHeroSlide = {
  heading?:  string;
  text?:     string;
  imageUrl?: string;
};

export type ArchitectCtaItem = {
  label?: string;
  href?:  string;
  style?: string;
};

// ─── CTA ──────────────────────────────────────────────────────────────────────
// Union of all CTA template props + composite + copy-agent cta.

export type ArchitectCtaProps = ArchitectCommonProps & {
  // Copy-agent labels (cta — largest set)
  reassuranceCaption?: string;
  phoneCardLabel?:     string;
  availabilityLabel?:  string;
  heritageCaption?:    string;
  servicesLabel?:      string;
  urgencyLabel?:       string;
  licenseLabel?:       string;

  // CTA template variants
  showAfterScroll?:      number;
  contactInfo?:          string | { email?: string; phone?: string; address?: string };

  // PremiumContactFormGlass
  submitButtonText?:     string;
  submitText?:           string;
  emergencyText?:        string;
  emergencyPhone?:       string;
  showEmergencyCallout?: boolean;
  emergencyCalloutText?: string;
  sideContent?:          {
    headline?: string;
    body?:     string;
    contactInfo?: { type: string; label: string; value: string; link: string }[];
  };
  fields?:               ArchitectFormField[];
  formFields?:           ArchitectFormField[];
  privacyPolicyLink?:    string;
};

export type ArchitectFormField =
  | { name: string; label: string; type: 'text' | 'email' | 'tel' | 'textarea'; required?: boolean; defaultValue?: string; placeholder?: string }
  | { name: string; label: string; type: 'select'; options: string[]; required?: boolean; defaultValue?: string };

// ─── SERVICES / FEATURES ──────────────────────────────────────────────────────
// Many template variants accept different array prop names (services /
// features / cards / gridItems) — accept all to handle reclassification.

export type ArchitectServiceItem = {
  title?:       string;
  heading?:     string;
  description?: string;
  icon?:        string;
  iconName?:    string;
  link?:        string;
  href?:        string;
  imageUrl?:    string;
  cta?:         string;
  size?:        string;
  badge?:       string;
};

export type ArchitectFeatureItem = ArchitectServiceItem & {
  // BentoGridFeatures supports additional fields
  details?: unknown;
};

export type ArchitectGridItem = {
  title?:       string;
  description?: string;
  imageUrl?:    string;
};

export type ArchitectServicesProps = ArchitectCommonProps & {
  sectionTitle?: string;

  // Service / feature / card array variants — architect emits whichever name
  // matches the template it picked. Custom components should use whichever
  // is provided.
  services?:  ArchitectServiceItem[];
  features?:  ArchitectFeatureItem[];
  cards?:     ArchitectFeatureItem[];
  gridItems?: ArchitectGridItem[];
};

// ─── PROCESS ──────────────────────────────────────────────────────────────────

export type ArchitectProcessStep = {
  title?:       string;
  heading?:     string;
  tabTitle?:    string;
  description?: string;
  icon?:        string;
  imageUrl?:    string;
  stepNumber?:  number | string;
};

export type ArchitectProcessProps = ArchitectCommonProps & {
  sectionTitle?: string;
  steps?:        ArchitectProcessStep[];
};

// ─── GALLERY ──────────────────────────────────────────────────────────────────

export type ArchitectGalleryImage = {
  url?:     string;
  src?:     string;
  alt?:     string;
  caption?: string;
};

export type ArchitectGalleryProps = ArchitectCommonProps & {
  // Architect has been observed emitting both shapes
  images?:    string[] | ArchitectGalleryImage[];
  // ScrollingImageFrames variant
  features?:  { title: string; description: string; imageUrl: string }[];
  // HoverImageRevealList variant
  listItems?: { title?: string; subtitle?: string; imageUrl: string }[];
};

// ─── ABOUT ────────────────────────────────────────────────────────────────────

export type ArchitectAboutProps = ArchitectCommonProps & {
  // Most about-specific fields already in ArchitectCommonProps (body, story, description)
  aboutText?: string;
};

// ─── TEAM ─────────────────────────────────────────────────────────────────────

export type ArchitectTeamMember = {
  name?:        string;
  role?:        string;
  bio?:         string;
  imageUrl?:    string;
  image?:       string;
  avatar?:      string;
  specialties?: string[];
};

export type ArchitectTeamProps = ArchitectCommonProps & {
  team?:        ArchitectTeamMember[];
  teamMembers?: ArchitectTeamMember[];
};

// ─── PRICING ──────────────────────────────────────────────────────────────────

export type ArchitectPricingTier = {
  name?:      string;
  price?:     string;
  features?:  string[];
  isPopular?: boolean;
};

export type ArchitectPricingProps = ArchitectCommonProps & {
  tiers?:        ArchitectPricingTier[];
  monthlyTiers?: ArchitectPricingTier[];
  yearlyTiers?:  ArchitectPricingTier[];
};

// ─── VIDEO ────────────────────────────────────────────────────────────────────

export type ArchitectVideoProps = ArchitectCommonProps & {
  videoTitle?: string;
  // videoUrl + thumbnailUrl already in ArchitectCommonProps
};

// ─── BEFORE / AFTER ───────────────────────────────────────────────────────────

export type ArchitectBeforeAfterProps = ArchitectCommonProps & {
  beforeImage?: string;
  afterImage?:  string;
  beforeAlt?:   string;
  afterAlt?:    string;
};
