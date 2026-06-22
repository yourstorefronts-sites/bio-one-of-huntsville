/**
 * Shared optional design-token props received by every block component
 * via the page assembler's `{...DESIGN_TOKENS}` spread AND the section's
 * own props. Declared as a top-level type so adding a new token (e.g.
 * mutedTextColor) is a one-line change here that propagates to all 60
 * templates instead of 60 individual edits. Components are free to
 * ignore tokens they don't apply to — TS permits unused optional props
 * on intersection types.
 *
 * Field sources:
 *   primaryColor / backgroundColor / accentColor / colors[] — comes from
 *     blueprintExtractor.design_tokens, spread via {...DESIGN_TOKENS}
 *   sectionBackground — comes from per-section
 *     architect-emitted props.
 */
export type DesignTokenProps = {
  primaryColor?:      string;
  backgroundColor?:   string;
  accentColor?:       string;
  sectionBackground?: string;
  colors?:            readonly string[];
};

/**
 * Optional props shared by every block component.
 *
 * Includes:
 *   - design tokens (via DesignTokenProps)
 *   - headline / subheadline / imageUrl   — CMS / registry parity
 *   - phone / phoneNumber                 — universally injected business
 *       contact prop. The architect LLM has been observed to inject
 *       BOTH spellings depending on the section. Declaring both here
 *       prevents a TS compile failure regardless of which one the LLM
 *       picks; PROP_ALIASES in pageAssembler is the authoritative place
 *       to normalize one to the other for consistency.
 *   - logoUrl                              — set by build20.fetchAndMergeMedia
 *       on EVERY section's props. Templates' filterUnknownProps allows or
 *       drops it per their accepted-props set; custom components must
 *       accept it via the inherited base type. Phase 7c-5 surfaced an
 *       LLM-nondeterminism bug where some custom components declared
 *       logoUrl in their local prop type but others didn't — the QA-rebuild
 *       deploys with the missing-declaration variant errored at TS compile.
 *       Declaring here propagates to all 60 templates AND all custom
 *       components (which extend the chain via ArchitectXProps).
 */
export type BlockHeadlineProps = DesignTokenProps & {
  headline?:    string;
  subheadline?: string;
  imageUrl?:    string;
  phone?:       string;
  phoneNumber?: string;
  logoUrl?:     string;
};
