// The course content, downloaded from hasesa-api before every build and dev
// start (scripts/fetch-content.mjs). The API validates every file, so this
// only reads it. Kept free of "server-only" so tests can import the helpers;
// app code imports lib/content instead.

import fs from "node:fs";
import path from "node:path";
import type { Concept, CurriculumRef, Module, PathStage } from "./types";

export type Content = {
  modules: Module[];
  concepts: Map<string, Concept>;
  /** The project path; empty in a bundle from before the API had one. */
  path: PathStage[];
};

export const BUNDLE_FILE = path.join(process.cwd(), ".generated", "content.json");

export function loadBundle(file = BUNDLE_FILE): Content {
  if (!fs.existsSync(file)) {
    throw new Error(
      "No course content: .generated/content.json is missing. Set HASESA_CLIENT_SECRET and run `node scripts/fetch-content.mjs` (npm run dev and npm run build do this)."
    );
  }
  const data = JSON.parse(fs.readFileSync(file, "utf8")) as { modules: Module[]; concepts: Concept[]; path?: PathStage[] };
  return { modules: data.modules, concepts: new Map(data.concepts.map((c) => [c.id, c])), path: data.path ?? [] };
}

/** Curriculum topics a module covers, de-duplicated across its concept units. */
export function moduleCurriculum(m: Module, concepts: Map<string, Concept>): CurriculumRef[] {
  const seen = new Map<string, CurriculumRef>();
  for (const s of m.steps) {
    for (const u of s.units) {
      for (const c of concepts.get(u)?.curriculum ?? []) {
        const key = `${c.subject}|${c.grade}|${c.unit}`;
        const had = seen.get(key);
        // Two units tagged with the same textbook unit: keep both section codes.
        const codes = [...new Set([...(had?.code ?? "").split(", "), c.code ?? ""].filter(Boolean))];
        seen.set(key, { ...c, code: codes.length ? codes.join(", ") : undefined });
      }
    }
  }
  return [...seen.values()].sort((a, b) => a.grade - b.grade || a.subject.localeCompare(b.subject));
}

/** Every concept unit a module uses, in the order its steps first need them. */
export function moduleUnits(m: Module): string[] {
  const out: string[] = [];
  for (const s of m.steps) for (const u of s.units) if (!out.includes(u)) out.push(u);
  return out;
}
