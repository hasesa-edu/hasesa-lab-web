import type { CatalogueItem } from "@/lib/catalogue";
import type { Discipline, Level } from "@/lib/content/types";

export type SearchModule = { id: string; title: string; tagline: string; mystery: string; disciplines: Discipline[]; level: Level; hours: number; locked: boolean };
export type SearchUnit = { id: string; title: string; summary: string };
export type SearchIndex = { modules: SearchModule[]; units: SearchUnit[] };

/** The header search's index. Lists fields explicitly so nothing private slips in. */
export function searchIndex(modules: CatalogueItem[], concepts: { id: string; title: string; summary: string }[]): SearchIndex {
  return {
    // Open modules first, so pilot modules lead the search results.
    modules: [...modules]
      .sort((a, b) => Number(a.locked) - Number(b.locked))
      .map(({ id, title, tagline, mystery, disciplines, level, hours, locked }) => ({ id, title, tagline, mystery, disciplines, level, hours, locked })),
    units: concepts.map(({ id, title, summary }) => ({ id, title, summary })),
  };
}
