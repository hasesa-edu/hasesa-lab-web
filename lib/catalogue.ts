// Browsing the modules: search, filters, the Academy page's preview and the
// dashboard's suggestions. Pure functions, safe on the server and in the
// browser, built to stay usable with hundreds of modules.

import type { CurriculumRef, Discipline, Level, ModuleSummary } from "@/lib/content/types";
import { DISCIPLINES, LEVEL_ORDER } from "@/lib/disciplines";

/** The last sentence of a hook is the mystery itself. */
export function mysteryOf(m: { hook: string; tagline: string }) {
  return m.hook.match(/[^.!?…—]*\?\s*$/)?.[0].trim() || m.tagline;
}

/** What a row in a module list needs, and nothing more. */
export type CatalogueItem = {
  id: string;
  title: string;
  tagline: string;
  mystery: string;
  disciplines: Discipline[];
  level: Level;
  hours: number;
  stepCount: number;
  featured: boolean;
  /** Not open in the Grade 9 Physics pilot. lib/content already hides these; kept as a safeguard. */
  locked: boolean;
  /** Where Start takes a student. */
  firstStepId: string;
  /** The free public unit, for visitors. */
  sampleId: string;
};

export function catalogueItem(m: ModuleSummary): CatalogueItem {
  return {
    id: m.id,
    title: m.title,
    tagline: m.tagline,
    mystery: mysteryOf(m),
    disciplines: m.disciplines,
    level: m.level,
    hours: m.hours,
    stepCount: m.stepCount,
    featured: m.featured,
    locked: m.locked,
    firstStepId: m.steps[0]?.id ?? "",
    sampleId: m.publicSample.id,
  };
}

/** Length filters. */
export const LENGTHS = {
  short: { label: "Up to 8 h", fits: (h: number) => h <= 8 },
  medium: { label: "9–12 h", fits: (h: number) => h > 8 && h <= 12 },
  long: { label: "13 h or more", fits: (h: number) => h > 12 },
} as const;
export type Length = keyof typeof LENGTHS;

/** Progress filters, for students. A dropped module counts as not started. */
export const PROGRESS = { "not-started": "Not started", active: "In progress", completed: "Done" } as const;
export type Progress = keyof typeof PROGRESS;

/**
 * Level, subject and length take several values: a module matches if it fits
 * any of them (Physics or Chemistry). Groups combine with "and". Progress is
 * one value or none.
 */
export type Filters = { q: string; level: Level[]; subject: Discipline[]; length: Length[]; progress: Progress | null };
export const NO_FILTERS: Filters = { q: "", level: [], subject: [], length: [], progress: null };

/** The filter groups that take several values. */
export type MultiFacet = "level" | "subject" | "length";

type Params = Record<string, string | string[] | undefined>;
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const oneOf = <T extends string>(v: string, allowed: readonly T[]): T | null => (allowed.includes(v as T) ? (v as T) : null);
/** Known values from `?k=a,b` or `?k=a&k=b`, once each, in the allowed order. */
const someOf = <T extends string>(v: string | string[] | undefined, allowed: readonly T[]): T[] => {
  const given = new Set((Array.isArray(v) ? v : [v ?? ""]).flatMap((x) => x.split(",")).map((x) => x.trim()));
  return allowed.filter((a) => given.has(a));
};

/** Filters from a URL's query (`?q=&level=&subject=a,b&length=&progress=`). Unknown values are ignored. */
export function parseFilters(params: Params): Filters {
  return {
    q: first(params.q).trim().slice(0, 100),
    level: someOf(params.level, LEVEL_ORDER),
    subject: someOf(params.subject, Object.keys(DISCIPLINES) as Discipline[]),
    length: someOf(params.length, Object.keys(LENGTHS) as Length[]),
    progress: oneOf(first(params.progress), Object.keys(PROGRESS) as Progress[]),
  };
}

/** The query string for a set of filters, without empty values ("" when none). */
export function filtersQuery(f: Filters): string {
  const p = new URLSearchParams();
  if (f.q.trim()) p.set("q", f.q.trim());
  if (f.level.length) p.set("level", f.level.join(","));
  if (f.subject.length) p.set("subject", f.subject.join(","));
  if (f.length.length) p.set("length", f.length.join(","));
  if (f.progress) p.set("progress", f.progress);
  // Commas stay readable in shared links: ?subject=physics,chemistry
  const s = p.toString().replace(/%2C/g, ",");
  return s ? `?${s}` : "";
}

export const isFiltered = (f: Filters) => !!(f.q.trim() || f.level.length || f.subject.length || f.length.length || f.progress);

const fold = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "");

/** Does a module match a search? Every word must appear in its title, tagline, mystery or subjects. */
export function matchesQuery(m: Pick<CatalogueItem, "title" | "tagline" | "mystery" | "disciplines">, q: string): boolean {
  const words = fold(q).split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const text = fold([m.title, m.tagline, m.mystery, ...m.disciplines.map((d) => DISCIPLINES[d].label)].join(" "));
  return words.every((w) => text.includes(w));
}

/** Where a student stands with a module, for the progress filter. */
export function progressOf(status: Status | undefined): Progress {
  return status === "active" || status === "completed" ? status : "not-started";
}

/**
 * The modules that match every filter, in the order given (content order:
 * easiest first). The progress filter reads `states`; without them every
 * module counts as not started.
 */
export function filterModules<T extends CatalogueItem>(items: T[], f: Filters, states: Record<string, { status: Status }> = {}): T[] {
  return items.filter(
    (m) =>
      (!f.level.length || f.level.includes(m.level)) &&
      (!f.subject.length || f.subject.some((d) => m.disciplines.includes(d))) &&
      (!f.length.length || f.length.some((l) => LENGTHS[l].fits(m.hours))) &&
      (!f.progress || progressOf(states[m.id]?.status) === f.progress) &&
      matchesQuery(m, f.q)
  );
}

/** A few open modules per level for a short preview: featured ones first, then content order. */
export function previewModules<T extends CatalogueItem>(items: T[], perLevel = 3): T[] {
  return LEVEL_ORDER.flatMap((level) => {
    const here = items.filter((m) => m.level === level && !m.locked);
    return [...here.filter((m) => m.featured), ...here.filter((m) => !m.featured)].slice(0, perLevel);
  });
}

export type Status = "not-started" | "active" | "dropped" | "completed";

/**
 * What to start next. Modules the student hasn't started, beginning at the
 * lowest level they haven't finished a module in (beginner for a new student)
 * and moving up; within a level, modules sharing a subject with what they've
 * already tried come first, then featured ones, then content order.
 */
export function suggestModules<T extends CatalogueItem>(items: T[], status: Record<string, Status>, count = 4): T[] {
  const rank = (l: Level) => LEVEL_ORDER.indexOf(l);
  const tried = items.filter((m) => (status[m.id] ?? "not-started") !== "not-started");
  const finished = new Set(items.filter((m) => status[m.id] === "completed").map((m) => m.level));
  const startIdx = LEVEL_ORDER.findIndex((l) => !finished.has(l));
  const start = startIdx === -1 ? LEVEL_ORDER.length - 1 : startIdx;
  const subjects = new Set(tried.flatMap((m) => m.disciplines));

  // Levels from the starting one upwards, then any easier ones left over.
  const levelOrder = (l: Level) => (rank(l) >= start ? rank(l) - start : LEVEL_ORDER.length + rank(l));
  const overlap = (m: T) => m.disciplines.filter((d) => subjects.has(d)).length;

  return items
    .map((m, i) => ({ m, i }))
    .filter(({ m }) => !m.locked && (status[m.id] ?? "not-started") === "not-started")
    .sort((a, b) => levelOrder(a.m.level) - levelOrder(b.m.level) || overlap(b.m) - overlap(a.m) || Number(b.m.featured) - Number(a.m.featured) || a.i - b.i)
    .slice(0, count)
    .map(({ m }) => m);
}

/** Catalogue sort orders. "suggested" is open modules first, then easiest first, featured first within a level. */
export const SORTS = { suggested: "Suggested", short: "Shortest first", az: "A–Z" } as const;
export type Sort = keyof typeof SORTS;

export function parseSort(params: Params): Sort {
  return oneOf(first(params.sort), Object.keys(SORTS) as Sort[]) ?? "suggested";
}

export function sortModules<T extends CatalogueItem>(items: T[], sort: Sort): T[] {
  const rank = (l: Level) => LEVEL_ORDER.indexOf(l);
  const indexed = items.map((m, i) => ({ m, i }));
  const by: Record<Sort, (a: { m: T; i: number }, b: { m: T; i: number }) => number> = {
    suggested: (a, b) => Number(a.m.locked) - Number(b.m.locked) || rank(a.m.level) - rank(b.m.level) || Number(b.m.featured) - Number(a.m.featured) || a.i - b.i,
    short: (a, b) => a.m.hours - b.m.hours || rank(a.m.level) - rank(b.m.level) || a.i - b.i,
    az: (a, b) => a.m.title.localeCompare(b.m.title),
  };
  return indexed.sort(by[sort]).map(({ m }) => m);
}

/** The catalogue's full query string: filters plus a sort other than the default. */
export function catalogueQuery(f: Filters, sort: Sort): string {
  const q = filtersQuery(f);
  if (sort === "suggested") return q;
  return `${q ? `${q}&` : "?"}sort=${sort}`;
}

/** Where a viewer stands with a module, for a card's button. */
export type CardState = {
  status: Status;
  stepsDone: number;
  stepsTotal: number;
  nextStepId: string | null;
  certificateCode: string | null;
};

/** Who is looking: a visitor, signed in without full access, or able to start modules. */
export type Viewer = "visitor" | "limited" | "full";

/** Generated cover designs. A module always gets the same one. */
export const COVER_PATTERNS = ["rings", "waves", "dots", "rays"] as const;
export type CoverPattern = (typeof COVER_PATTERNS)[number];

/** A small stable hash of a module id (FNV-1a). */
export function hashId(id: string): number {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function coverPattern(id: string): CoverPattern {
  return COVER_PATTERNS[hashId(id) % COVER_PATTERNS.length];
}

/** A unit of the Grade 9 Physics textbook, with the modules that teach it. */
export type TextbookUnit<T> = { n: number; title: string; sections: string[]; modules: T[] };

/** "5.4–5.5, 5.6" → ["5.4", "5.5", "5.6"]. Anything not in that form is skipped. */
export function sectionsOf(code: string | undefined): string[] {
  const out: string[] = [];
  for (const part of (code ?? "").split(",")) {
    const r = part.trim().match(/^(\d+)\.(\d+)(?:\s*[–-]\s*(\d+)\.(\d+))?$/);
    if (!r) continue;
    const [u, a] = [Number(r[1]), Number(r[2])];
    const b = r[3] && Number(r[3]) === u ? Number(r[4]) : a;
    for (let i = a; i <= Math.max(a, b); i++) out.push(`${u}.${i}`);
  }
  return out;
}

/**
 * Groups modules by the Grade 9 Physics textbook unit they mainly teach
 * (`textbookUnit`, set in each module's content). The unit's title and the
 * sections listed come from the modules' curriculum tags for that unit. Units
 * come in book order; modules in each keep the "suggested" order. Modules
 * without a unit are left out (the catalogue still lists them).
 */
export function modulesByUnit<T extends CatalogueItem>(
  items: T[],
  info: Record<string, { textbookUnit?: number; curriculum: CurriculumRef[] }>
): TextbookUnit<T>[] {
  const units = new Map<number, { title: string; sections: Set<string>; ids: Set<string> }>();
  for (const m of items) {
    const n = info[m.id]?.textbookUnit;
    if (!n) continue;
    const u = units.get(n) ?? { title: "", sections: new Set<string>(), ids: new Set<string>() };
    for (const c of info[m.id].curriculum) {
      if (c.subject !== "physics" || c.grade !== 9) continue;
      const mine = sectionsOf(c.code).filter((s) => s.startsWith(`${n}.`));
      if (!mine.length) continue;
      u.title ||= c.unit;
      for (const s of mine) u.sections.add(s);
    }
    u.ids.add(m.id);
    units.set(n, u);
  }
  const sorted = sortModules(items, "suggested");
  const bySection = (a: string, b: string) => Number(a.split(".")[1]) - Number(b.split(".")[1]);
  return [...units.entries()]
    .sort(([a], [b]) => a - b)
    .map(([n, u]) => ({ n, title: u.title, sections: [...u.sections].sort(bySection), modules: sorted.filter((m) => u.ids.has(m.id)) }));
}

/**
 * What to do next, following the project path: the modules not started yet,
 * in path order, starting after the furthest module the student has started
 * or finished (then wrapping round to any they skipped). Modules not on the
 * path come last, in their given order.
 */
export function followPath<T extends CatalogueItem>(items: T[], order: string[], status: Record<string, Status>, count = 4): T[] {
  const at = new Map(order.map((id, i) => [id, i]));
  const touched = items.filter((m) => (status[m.id] ?? "not-started") !== "not-started" && at.has(m.id));
  const furthest = touched.length ? Math.max(...touched.map((m) => at.get(m.id)!)) : -1;
  const rank = (m: T) => {
    const p = at.get(m.id);
    if (p === undefined) return 2 * order.length + items.indexOf(m); // not on the path: last
    return p > furthest ? p - furthest : p + order.length; // ahead first, then skipped ones
  };
  return items
    .filter((m) => !m.locked && (status[m.id] ?? "not-started") === "not-started")
    .sort((a, b) => rank(a) - rank(b))
    .slice(0, count);
}
