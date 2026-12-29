/* ==========================================================================
   ZeroSum — hash routing for every internal screen.
   Hash shape: #<tab>[/<screen>]. The hash is read on load / back / forward and
   written on every navigation, so a refresh returns to the same screen.
   Lesson routes (#lesson/<id>) are handled separately in App.tsx.

     #journey                       رحلتي
     #lab/accounts|journal|ledger|simulator
     #references/glossary|calculators|excel|software|jobs|interview
                 (+ cycle|roadmap|templates for the remaining sections)
     #challenges/memory|trap|unit-review
     #profile/progress|backup
   ========================================================================== */

import type { ReferencesSection, TabId } from "@/types/ui";

/** Optional props shared by the tabs that own an internal screen switcher. */
export interface RouteSubProps {
  /** Screen slug requested by the URL hash (null = the tab's own default). */
  routeSub?: string | null;
  /** Reports the screen the tab is showing so the hash can follow it. */
  onRouteSubChange?: (sub: string | null) => void;
}

export interface ParsedRoute {
  tab: TabId;
  sub: string | null;
}

export const TAB_SLUG: Record<TabId, string> = {
  home: "journey",
  workspace: "lab",
  references: "references",
  challenges: "challenges",
  profile: "profile",
};

/** Lab (المعمل) sections: internal id → slug. */
export const LAB_SUB_SLUG = {
  company: "accounts",
  journal: "journal",
  ledger: "ledger",
  simulator: "simulator",
} as const;

/** Challenges screens: internal id → slug ("none" = the hub, no sub-route). */
export const CHALLENGE_SUB_SLUG = {
  millionaire: "memory",
  trap: "trap",
  unitPicker: "unit-review",
  unit: "unit-review",
} as const;

/** Profile (ملفي) sub-tabs: internal id → slug. */
export const PROFILE_SUB_SLUG = {
  review: "progress",
  sync: "sync",
  settings: "backup",
} as const;

/** References sections: internal id → slug (roles = الوظائف, postgrad = الإنترفيو). */
export const REFERENCE_SUB_SLUG: Record<ReferencesSection, string> = {
  cycle: "cycle",
  calculators: "calculators",
  glossary: "glossary",
  excel: "excel",
  software: "software",
  roadmap: "roadmap",
  roles: "jobs",
  postgrad: "interview",
  templates: "templates",
  cv: "cv",
  guide: "guide",
};

const SLUG_TO_TAB: Record<string, TabId> = Object.fromEntries(
  (Object.keys(TAB_SLUG) as TabId[]).map((tab) => [TAB_SLUG[tab], tab]),
);

const VALID_SUBS: Record<TabId, ReadonlySet<string>> = {
  home: new Set<string>(),
  workspace: new Set<string>(Object.values(LAB_SUB_SLUG)),
  references: new Set<string>(Object.values(REFERENCE_SUB_SLUG)),
  challenges: new Set<string>(Object.values(CHALLENGE_SUB_SLUG)),
  profile: new Set<string>(Object.values(PROFILE_SUB_SLUG)),
};

/** Reverse lookup: the internal id whose slug matches (first match wins). */
export function keyForSlug<K extends string>(
  map: Record<K, string>,
  slug: string | null | undefined,
): K | null {
  if (!slug) return null;
  for (const key of Object.keys(map) as K[]) {
    if (map[key] === slug) return key;
  }
  return null;
}

export function referenceSectionForSlug(
  slug: string | null | undefined,
): ReferencesSection | null {
  return keyForSlug(REFERENCE_SUB_SLUG, slug);
}

/** Parse "#lab/ledger" → { tab: "workspace", sub: "ledger" }. null = not a tab route. */
export function parseRouteHash(hash: string): ParsedRoute | null {
  const clean = hash.replace(/^#\/?/, "");
  if (!clean) return null;
  const [tabSlug, subSlug] = clean.split("/");
  const tab = SLUG_TO_TAB[tabSlug];
  if (!tab) return null;
  const sub = subSlug && VALID_SUBS[tab].has(subSlug) ? subSlug : null;
  return { tab, sub };
}

/** Third hash segment for screens with inner tabs (#lab/ledger/trial-balance → "trial-balance"). */
export function routeDetail(hash: string = window.location.hash): string | null {
  const parts = hash.replace(/^#\/?/, "").split("/");
  return parts[2] ? decodeURIComponent(parts[2]) : null;
}

/** Writes the inner-tab segment while staying on the same screen (a history entry → back/forward work). */
export function writeRouteDetail(base: string, detail: string | null): void {
  const next = detail ? `${base}/${detail}` : base;
  if (window.location.hash !== next) window.location.hash = next;
}

/** "tab" = unknown tab slug, "sub" = known tab but unknown section, null = fine (or a lesson route). */
export function unknownRouteReason(hash: string): "tab" | "sub" | null {
  const clean = hash.replace(/^#\/?/, "");
  if (!clean || clean.startsWith("lesson/")) return null;
  const [tabSlug, subSlug] = clean.split("/");
  const tab = SLUG_TO_TAB[tabSlug];
  if (!tab) return "tab";
  if (subSlug && !VALID_SUBS[tab].has(subSlug)) return "sub";
  return null;
}

export function buildRouteHash(tab: TabId, sub: string | null): string {
  return `#${TAB_SLUG[tab]}${sub ? `/${sub}` : ""}`;
}

/** The screen a tab shows when opened from the navigation bar. */
export function defaultRouteSub(
  tab: TabId,
  referencesSection: ReferencesSection,
): string | null {
  switch (tab) {
    case "workspace":
      return LAB_SUB_SLUG.company;
    case "references":
      return REFERENCE_SUB_SLUG[referencesSection];
    case "profile":
      return PROFILE_SUB_SLUG.review;
    default:
      return null;
  }
}
