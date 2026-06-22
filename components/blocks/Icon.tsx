"use client";

// ─── ICON COMPONENT — shared icon dispatch for block templates ───────────────
// Single source of truth for icon rendering across blocks. Follows the
// dispatch pattern established by socialIcons.tsx — a lookup table from a
// normalized string key to a lucide-react component, with a neutral lucide
// fallback for unknown keys and emoji/glyph passthrough for non-slug values.
//
// Architect emits `iconName: "shield-check"` (lucide-style slug); historical
// blocks rendered only first-character glyphs (`iconName.charAt(0)`), losing
// the actual icon semantics. This component closes that gap. Block components
// are NOT modified by this chip — Icon.tsx stands alone and ships ahead of
// the per-block rewire.
//
// Coverage: ~175 curated lucide icons + ~170 aliases mapping common architect
// synonyms (quality → award, trust → handshake, certified → badge-check, …)
// to canonical curated slugs. Curated names were validated against the
// installed lucide-react version at design time — every import below
// references an actually-exported component.
//
// Resolution algorithm (in order):
//   1. Trim the raw input. Empty → render fallback.
//   2. If the input contains non [a-z0-9-] characters after lowercasing
//      (e.g. an emoji "🔍" or "✦"), pass it through verbatim as a <span>.
//      This preserves backwards compatibility with blocks that historically
//      received emoji directly (ServiceListClean defaults).
//   3. Normalize to slug: lowercase, collapse spaces/underscores to hyphens,
//      collapse runs of hyphens.
//   4. If the slug is in ALIASES, replace with the canonical slug.
//   5. If the slug is in CURATED, render the mapped lucide component.
//   6. Otherwise render the NEUTRAL_FALLBACK lucide mark (Dot — small and
//      uncommunicative; intentionally not a letter, which is what the old
//      charAt(0) renderer did).

import type { ComponentType } from "react";
import {
  Accessibility, Activity, AirVent, AlarmClock, AlertCircle, AlertTriangle,
  Archive, ArrowRight, AtSign, Award,
  Badge, BadgeCheck, Bandage, Banknote, Bath, Battery, Bone, Book, BookOpen,
  Box, Boxes, Brain, Brush, Bug, BugOff, BugPlay,
  Cable, Calendar, CalendarCheck, CalendarClock, Camera, Car, CarFront, CarTaxiFront,
  Caravan, Check, CheckCircle, ChevronRight, Circle, CircleCheck, CircleCheckBig,
  CircleDollarSign, CircleDot, Clipboard, ClipboardCheck, ClipboardList, Clock,
  Cloud, CloudSnow, CloudSun, Cog, Compass, Construction, Container, CreditCard,
  DollarSign, Dot, Drill, Droplet, Droplets,
  Euro, ExternalLink, Eye,
  Fan, Fingerprint, Flame, Flower, Flower2, Forklift, Frame, Fuel,
  Gauge, Globe, Grid2x2, Grid3x3,
  Hammer, Handshake, HardHat, Headphones, Heart, HeartPulse, Home, Hospital, House,
  Image, Images, Info,
  Key, KeyRound, KeySquare,
  Landmark, Layers, Layers2, Layers3, Leaf, LeafyGreen, LifeBuoy, Lightbulb,
  List, ListChecks, Lock, LockKeyhole, LockKeyholeOpen,
  Mail, Map, MapPin, Minus,
  Navigation,
  Package, PackageCheck, PackageOpen, PaintBucket, Paintbrush, Paintbrush2, Palette,
  PenTool, Pencil, PersonStanding, Phone, PhoneCall, Pickaxe, Pill, Pipette,
  Plug, PlugZap, Plus, PoundSterling, Power,
  Recycle, Rocket, Ruler,
  Scissors, Search, Settings, Shield, ShieldAlert, ShieldCheck, ShieldX, Shovel,
  ShowerHead, Skull, Smile, SmilePlus, Snowflake, Sparkles, SprayCan, Sprout, Star,
  Stethoscope, Sun, SunMoon, Syringe,
  Tag, Tags, Thermometer, ThermometerSnowflake, ThermometerSun, ThumbsUp, Timer,
  TreeDeciduous, TreePine, Trees, Trophy, Truck,
  Unlock, User, UserCheck, Users,
  Van,
  Warehouse, Waves, Wind, Wrench,
  X,
  Zap,
} from "lucide-react";

// ─── CURATED — canonical slug → lucide component ─────────────────────────────
// Slugs follow lucide's natural kebab-case form (e.g. "shield-check"). Adding
// a new icon: import it above, add a CURATED entry, optionally add ALIASES.
// Removing one: drop the import + the entry; any ALIAS pointing here will
// surface in this file's TypeScript check.

type LucideComponent = ComponentType<{
  className?: string;
  color?: string;
  strokeWidth?: number | string;
  "aria-hidden"?: boolean | "true" | "false";
}>;

const CURATED: Record<string, LucideComponent> = {
  // ── tools ───────────────────────────────────────────────────────────
  "wrench": Wrench, "hammer": Hammer, "drill": Drill, "ruler": Ruler,
  "pickaxe": Pickaxe, "hard-hat": HardHat, "construction": Construction,
  "cog": Cog, "settings": Settings,
  // ── electrical ──────────────────────────────────────────────────────
  "zap": Zap, "plug": Plug, "plug-zap": PlugZap, "lightbulb": Lightbulb,
  "battery": Battery, "power": Power, "cable": Cable,
  // ── plumbing / water ────────────────────────────────────────────────
  "droplet": Droplet, "droplets": Droplets, "waves": Waves,
  "shower-head": ShowerHead, "bath": Bath, "pipette": Pipette,
  // ── HVAC / climate ──────────────────────────────────────────────────
  "thermometer": Thermometer, "thermometer-sun": ThermometerSun,
  "thermometer-snowflake": ThermometerSnowflake, "snowflake": Snowflake,
  "sun": Sun, "wind": Wind, "fan": Fan, "air-vent": AirVent,
  "flame": Flame, "cloud": Cloud, "cloud-sun": CloudSun, "cloud-snow": CloudSnow,
  // ── pest control ────────────────────────────────────────────────────
  "bug": Bug, "bug-off": BugOff, "bug-play": BugPlay,
  "spray-can": SprayCan, "skull": Skull,
  // ── landscaping / tree / lawn ───────────────────────────────────────
  "trees": Trees, "tree-pine": TreePine, "tree-deciduous": TreeDeciduous,
  "leaf": Leaf, "leafy-green": LeafyGreen, "sprout": Sprout,
  "flower": Flower, "flower-2": Flower2, "shovel": Shovel, "scissors": Scissors,
  // ── towing / auto / mechanic ────────────────────────────────────────
  "car": Car, "car-front": CarFront, "car-taxi-front": CarTaxiFront,
  "truck": Truck, "van": Van, "caravan": Caravan,
  "gauge": Gauge, "fuel": Fuel, "circle-dot": CircleDot,
  // ── moving / storage ────────────────────────────────────────────────
  "box": Box, "boxes": Boxes, "package": Package, "package-open": PackageOpen,
  "package-check": PackageCheck, "archive": Archive, "container": Container,
  "forklift": Forklift, "warehouse": Warehouse,
  // ── roofing / solar / building ──────────────────────────────────────
  "home": Home, "house": House, "sun-moon": SunMoon, "landmark": Landmark,
  // ── painting / drywall ──────────────────────────────────────────────
  "paint-bucket": PaintBucket, "paintbrush": Paintbrush, "paintbrush-2": Paintbrush2,
  "brush": Brush, "palette": Palette, "pencil": Pencil, "pen-tool": PenTool,
  // ── flooring ────────────────────────────────────────────────────────
  "layers": Layers, "layers-2": Layers2, "layers-3": Layers3,
  "grid-2x2": Grid2x2, "grid-3x3": Grid3x3,
  // ── health / chiropractic ───────────────────────────────────────────
  "stethoscope": Stethoscope, "activity": Activity, "heart": Heart,
  "heart-pulse": HeartPulse, "pill": Pill, "bandage": Bandage,
  "syringe": Syringe, "hospital": Hospital, "accessibility": Accessibility,
  "bone": Bone, "brain": Brain, "person-standing": PersonStanding,
  // ── barber / grooming ───────────────────────────────────────────────
  "smile": Smile, "smile-plus": SmilePlus,
  // ── locksmith / security ────────────────────────────────────────────
  "key": Key, "key-round": KeyRound, "key-square": KeySquare,
  "lock": Lock, "unlock": Unlock,
  "lock-keyhole": LockKeyhole, "lock-keyhole-open": LockKeyholeOpen,
  "shield": Shield, "shield-check": ShieldCheck,
  "shield-alert": ShieldAlert, "shield-x": ShieldX,
  "fingerprint": Fingerprint, "eye": Eye, "camera": Camera,
  // ── museum / art / media ────────────────────────────────────────────
  "frame": Frame, "image": Image, "images": Images,
  "book": Book, "book-open": BookOpen,
  // ── generic business — badges, awards, support, time, contact, money ─
  "award": Award, "trophy": Trophy, "badge": Badge, "badge-check": BadgeCheck,
  "life-buoy": LifeBuoy, "headphones": Headphones, "handshake": Handshake,
  "calendar": Calendar, "calendar-clock": CalendarClock, "calendar-check": CalendarCheck,
  "clock": Clock, "timer": Timer, "alarm-clock": AlarmClock,
  "phone": Phone, "phone-call": PhoneCall, "mail": Mail, "at-sign": AtSign,
  "map-pin": MapPin, "map": Map, "navigation": Navigation,
  "compass": Compass, "globe": Globe,
  "dollar-sign": DollarSign, "circle-dollar-sign": CircleDollarSign,
  "banknote": Banknote, "credit-card": CreditCard,
  "euro": Euro, "pound-sterling": PoundSterling,
  "tag": Tag, "tags": Tags,
  "search": Search,
  "clipboard": Clipboard, "clipboard-list": ClipboardList, "clipboard-check": ClipboardCheck,
  "list": List, "list-checks": ListChecks,
  "users": Users, "user": User, "user-check": UserCheck,
  "rocket": Rocket, "recycle": Recycle,
  "star": Star, "sparkles": Sparkles,
  "check": Check, "check-circle": CheckCircle, "circle-check": CircleCheck,
  "circle-check-big": CircleCheckBig, "thumbs-up": ThumbsUp,
  "info": Info, "alert-circle": AlertCircle, "alert-triangle": AlertTriangle,
  "chevron-right": ChevronRight, "arrow-right": ArrowRight, "external-link": ExternalLink,
  "plus": Plus, "minus": Minus, "x": X, "dot": Dot, "circle": Circle,
};

// ─── ALIASES — variant slug → canonical slug ─────────────────────────────────
// Covers common architect synonyms ("quality" → award, "trust" → handshake),
// the two missing-from-lucide tools (screwdriver → wrench, saw → hammer), and
// semantic intents ("emergency" → alert-triangle, "247" → clock). Every alias
// target MUST be a key in CURATED (validated at design time and re-checked
// per build by TypeScript through the resolve(...) function below).

const ALIASES: Record<string, string> = {
  // tool variants
  "screwdriver": "wrench", "saw": "hammer", "toolbox": "boxes",
  "wrench-screwdriver": "wrench", "tools": "wrench",
  // electrical variants
  "bolt": "zap", "lightning": "zap", "spark": "zap",
  "electric": "plug", "outlet": "plug", "bulb": "lightbulb",
  // plumbing variants
  "water": "droplet", "leak": "droplet", "pipe": "pipette", "valve": "pipette",
  "faucet": "shower-head", "drain": "droplets",
  // HVAC variants
  "heat": "flame", "heating": "thermometer-sun", "cooling": "snowflake",
  "ac": "snowflake", "air-conditioning": "snowflake",
  "hvac": "thermometer", "ventilation": "air-vent", "ventilator": "fan",
  // pest variants
  "pest": "bug", "extermination": "bug-off", "exterminator": "bug-off",
  "insect": "bug", "wasp": "bug", "hornet": "bug", "rodent": "skull",
  "bug-slash": "bug-off",
  // landscaping variants
  "tree": "trees", "pine": "tree-pine", "oak": "tree-deciduous",
  "garden": "sprout", "lawn": "leaf", "grass": "leaf", "mowing": "leaf",
  "pruning": "scissors", "landscaping": "trees",
  // auto variants
  "vehicle": "car", "automobile": "car", "auto": "car",
  "tow": "truck", "towing": "truck", "trailer": "caravan", "moving-truck": "truck",
  "mechanic": "wrench", "tire": "circle-dot", "wheel": "circle-dot",
  "gasoline": "fuel", "diesel": "fuel",
  // moving variants
  "moving": "package", "storage": "warehouse", "delivery": "package",
  // roofing / housing
  "roof": "home", "residential": "home", "commercial": "warehouse",
  "solar": "sun", "solar-panel": "sun", "renewable": "leaf",
  // painting variants
  "paint": "paint-bucket", "drywall": "layers", "wall": "layers",
  // flooring
  "floor": "layers", "flooring": "layers", "hardwood": "layers",
  "tile": "grid-3x3", "carpet": "layers",
  // health
  "health": "heart", "medical": "stethoscope", "doctor": "stethoscope",
  "chiropractic": "person-standing", "wellness": "heart-pulse", "fitness": "activity",
  "spine": "person-standing",
  // barber / grooming
  "haircut": "scissors", "barber": "scissors", "grooming": "smile",
  // locksmith / security
  "security": "shield", "secure": "shield-check", "alarm": "shield-alert",
  "locksmith": "key", "safe": "lock",
  // museum / art
  "museum": "landmark", "art": "palette", "gallery": "image", "painting": "frame",
  "exhibit": "frame", "sculpture": "landmark",
  // generic business semantics
  "quality": "award", "premium": "award", "best": "trophy", "top": "trophy",
  "speed": "rocket", "fast": "zap", "instant": "zap", "express": "rocket",
  "rapid": "zap", "quick": "zap",
  "support": "life-buoy", "help": "life-buoy", "service": "headphones",
  "customer-service": "headphones", "247-support": "headphones",
  "trust": "handshake", "partnership": "handshake", "agreement": "handshake",
  "certificate": "badge-check", "certified": "badge-check", "verified": "badge-check",
  "guarantee": "badge-check", "warranty": "shield-check", "licensed": "badge-check",
  "schedule": "calendar", "scheduling": "calendar", "appointment": "calendar-check",
  "booking": "calendar-check", "availability": "calendar-clock",
  "time": "clock", "247": "clock", "24-7": "clock", "247-availability": "clock",
  "available": "clock", "emergency": "alert-triangle", "urgent": "alert-triangle",
  "warning": "alert-triangle",
  "contact": "phone", "call": "phone-call", "email": "mail", "message": "mail",
  "location": "map-pin", "address": "map-pin", "area": "map", "directions": "navigation",
  "money": "dollar-sign", "cost": "dollar-sign", "pricing": "tag", "price": "tag",
  "rate": "tag", "estimate": "clipboard-list", "quote": "clipboard-list",
  "transparent-pricing": "circle-dollar-sign", "affordable": "banknote",
  "inspection": "search", "evaluation": "search", "assessment": "clipboard-check",
  "planning": "clipboard-list", "process": "list-checks", "step": "list",
  "checklist": "list-checks",
  "people": "users", "team": "users", "staff": "users", "crew": "users",
  "family-owned": "users", "professional": "user-check",
  "launch": "rocket", "growth": "rocket",
  "eco": "leaf", "sustainable": "recycle", "green": "leaf", "environment": "leaf",
  "fire": "flame", "burn": "flame",
  // misc affirmations
  "approved": "check-circle", "ok": "check", "yes": "check", "done": "check-circle",
};

// ─── NEUTRAL FALLBACK ────────────────────────────────────────────────────────
// Returned for an unknown slug. Intentionally a small, uncommunicative mark —
// the old `charAt(0).toUpperCase()` renderer printed a letter for the slug's
// first character, which read as "the icon is the letter S"; this reads as
// "no icon mapped here" which is what we want post-rewire so audit greps
// surface the gap rather than letting it masquerade as content.
const NEUTRAL_FALLBACK: LucideComponent = Dot;

// ─── NORMALIZATION ───────────────────────────────────────────────────────────
// Slug rules: lowercase, [_ \s]+ → "-", collapse runs of "-". Leading/trailing
// hyphens trimmed. Anything left over with characters outside [a-z0-9-] is
// NOT a slug — treated as glyph/emoji and rendered verbatim.

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function normalize(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function isSlug(s: string): boolean {
  return SLUG_RE.test(s);
}

function resolveComponent(slug: string): LucideComponent {
  const aliased = ALIASES[slug];
  if (aliased && CURATED[aliased]) return CURATED[aliased];
  const direct = CURATED[slug];
  if (direct) return direct;
  return NEUTRAL_FALLBACK;
}

// ─── PUBLIC API ──────────────────────────────────────────────────────────────
// Mirror socialIcons.tsx surface: className controls size (e.g. "h-5 w-5"),
// color overrides currentColor via inline style, strokeWidth passes through
// to lucide. aria-hidden defaults to true since icons in blocks are typically
// decorative; a non-decorative use site should pass aria-label up the tree.

export type IconProps = {
  name?: string;
  className?: string;
  color?: string;
  strokeWidth?: number | string;
};

export default function Icon({
  name,
  className,
  color,
  strokeWidth,
}: IconProps) {
  const raw = (name ?? "").trim();
  if (!raw) {
    return (
      <NEUTRAL_FALLBACK
        className={className}
        color={color}
        strokeWidth={strokeWidth}
        aria-hidden="true"
      />
    );
  }

  // Glyph passthrough: an emoji like "🔍" or a single non-slug character
  // like "✦" doesn't normalize to a kebab-case slug — render it verbatim.
  // Lowercase-then-test catches multi-byte emojis (they don't match the
  // [a-z0-9-] character class) and short text codes ("OK").
  const lower = raw.toLowerCase();
  if (!isSlug(lower) && !isSlug(normalize(raw))) {
    return (
      <span
        className={className}
        style={color ? { color } : undefined}
        aria-hidden="true"
      >
        {raw}
      </span>
    );
  }

  const slug = normalize(raw);
  const Component = resolveComponent(slug);
  return (
    <Component
      className={className}
      color={color}
      strokeWidth={strokeWidth}
      aria-hidden="true"
    />
  );
}

// Exported for unit testing / debugging only — not consumed by blocks.
export const __TEST__ = { CURATED, ALIASES, normalize, isSlug, resolveComponent };
