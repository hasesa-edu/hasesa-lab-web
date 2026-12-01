import { describe, expect, it } from "vitest";
import { searchIndex } from "./search-index";
import type { CatalogueItem } from "./catalogue";

const item = (id: string, locked = false): CatalogueItem => ({
  id,
  title: id,
  tagline: `${id} tagline`,
  mystery: `What is ${id}?`,
  disciplines: ["physics"],
  level: "beginner",
  hours: 2,
  stepCount: 4,
  featured: false,
  locked,
  firstStepId: "hook",
  sampleId: "sample",
});

describe("search index", () => {
  const items = [item("radio", true), item("rocket"), item("krar")];
  // Concepts carry private fields (problems with answers); none may reach the index.
  const concepts = [
    { id: "sound", title: "Sound", summary: "How sound travels", body: "SECRET-BODY", problems: [{ answer: 42 }] },
    { id: "levers", title: "Levers", summary: "Moments", body: "SECRET-BODY", problems: [] },
  ];
  const index = searchIndex(items, concepts);

  it("has every module and unit, open modules first", () => {
    expect(index.modules.map((m) => m.id)).toEqual(["rocket", "krar", "radio"]);
    expect(index.units.map((u) => u.id)).toEqual(["sound", "levers"]);
  });

  it("carries only public fields", () => {
    for (const m of index.modules) expect(Object.keys(m).sort()).toEqual(["disciplines", "hours", "id", "level", "locked", "mystery", "tagline", "title"]);
    for (const u of index.units) expect(Object.keys(u).sort()).toEqual(["id", "summary", "title"]);
    const text = JSON.stringify(index);
    expect(text).not.toContain("SECRET-BODY");
    expect(text).not.toContain("firstStepId");
  });
});
