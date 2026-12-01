import "server-only";
import { loadBundle, moduleCurriculum, moduleUnits, type Content } from "./load";
import type { Concept, ConceptSummary, Module, ModuleSummary, PathStage, Problem, Step } from "./types";

export type * from "./types";
export { moduleUnits };
export { clientProblems } from "./grade";

// The content lives in hasesa-api. It is downloaded before each build (and
// each `npm run dev`) and parsed once per server instance.
let cache: Content | null = null;
function content(): Content {
  return (cache ??= loadBundle());
}

// Modules outside the Grade 9 Physics pilot (locked in hasesa-api) are hidden
// everywhere: not listed, not searchable, and their pages are not found. Only
// certificates still look them up, so a finished module keeps its certificate.
export function getModules(): Module[] {
  return content().modules.filter((m) => !m.locked);
}

export function getModule(id: string): Module | undefined {
  return getModules().find((m) => m.id === id);
}

/** Any module, open or locked. Only for records that must outlive the pilot (certificates). */
export function getAnyModule(id: string): Module | undefined {
  return content().modules.find((m) => m.id === id);
}

/**
 * The project path: the suggested order of the open modules, in stages
 * (project first; each build brings in the theory it needs). The API checks
 * that every open module is on it once; this also drops anything not open.
 */
export function getPath(): PathStage[] {
  return content()
    .path.map((s) => ({ ...s, modules: s.modules.filter((x) => getModule(x.module)) }))
    .filter((s) => s.modules.length > 0);
}

export function getStep(moduleId: string, stepId: string): { module: Module; step: Step; index: number } | undefined {
  const module = getModule(moduleId);
  if (!module) return undefined;
  const index = module.steps.findIndex((s) => s.id === stepId);
  if (index < 0) return undefined;
  return { module, step: module.steps[index], index };
}

/** A concept unit, unless only hidden (locked) modules use it. */
export function getConcept(id: string): Concept | undefined {
  const c = content().concepts.get(id);
  return c && !c.locked ? c : undefined;
}

export function getConcepts(): Concept[] {
  return [...content().concepts.values()].filter((c) => !c.locked);
}

/** Modules (and their steps) that use a concept unit. */
export function conceptUsage(id: string): { module: Module; steps: Step[] }[] {
  return getModules()
    .map((module) => ({ module, steps: module.steps.filter((s) => s.units.includes(id)) }))
    .filter((u) => u.steps.length > 0);
}

export function getProblem(conceptId: string, problemId: string): Problem | undefined {
  return getConcept(conceptId)?.problems.find((p) => p.id === problemId);
}

export function summarize(m: Module): ModuleSummary {
  const sample = getConcept(m.publicSample)!;
  return {
    id: m.id,
    title: m.title,
    tagline: m.tagline,
    disciplines: m.disciplines,
    level: m.level,
    hook: m.hook,
    goal: m.goal,
    whatYouBuild: m.whatYouBuild,
    hours: m.hours,
    status: m.status,
    trailer: m.trailer,
    stepCount: m.steps.length,
    steps: m.steps.map((s) => ({ id: s.id, title: s.title, kind: s.kind, minutes: s.minutes })),
    curriculum: moduleCurriculum(m, content().concepts),
    publicSample: { id: sample.id, title: sample.title },
    featured: m.featured,
    locked: !!m.locked,
    textbookUnit: m.textbookUnit,
  };
}

export function conceptSummary(c: Concept): ConceptSummary {
  return { id: c.id, title: c.title, summary: c.summary, problemCount: c.problems.length };
}
