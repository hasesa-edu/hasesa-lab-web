import { describe, expect, it } from "vitest";
import {
  COVER_PATTERNS,
  type CatalogueItem,
  type Filters,
  NO_FILTERS,
  catalogueQuery,
  coverPattern,
  filterModules,
  filtersQuery,
  followPath,
  modulesByUnit,
  mysteryOf,
  parseFilters,
  parseSort,
  previewModules,
  sectionsOf,
  sortModules,
  suggestModules,
} from "./catalogue";

const item = (id: string, level: CatalogueItem["level"], disciplines: CatalogueItem["disciplines"], hours = 10, featured = false, locked = false): CatalogueItem => ({
  id,
  title: id.replace(/-/g, " "),
  tagline: `${id} tagline`,
  mystery: `What is ${id}?`,
  disciplines,
  level,
  hours,
  stepCount: 7,
  featured,
  locked,
  firstStepId: "01-hook",
  sampleId: "sample",
});

const items = [
  item("rocket", "beginner", ["physics", "mathematics"], 8, true),
  item("water", "beginner", ["biology", "chemistry"], 8),
  item("seeds", "beginner", ["biology"], 10),
  item("injera", "intermediate", ["biology", "chemistry"], 10),
  item("radio", "intermediate", ["physics", "technology"], 10, true),
  item("dna", "advanced", ["biology"], 12),
  item("wind", "advanced", ["physics", "technology"], 14, true),
];
const ids = (xs: CatalogueItem[]) => xs.map((m) => m.id);

describe("filters", () => {
  it("reads only known values from the URL", () => {
    expect(parseFilters({ q: "  rocket ", level: "beginner", subject: "physics", length: ["short"] })).toEqual({
      q: "rocket",
      level: ["beginner"],
      subject: ["physics"],
      length: ["short"],
      progress: null,
    });
    expect(parseFilters({ level: "expert", length: "huge" })).toEqual(NO_FILTERS);
  });

  it("reads several values, comma-separated or repeated, once each in a fixed order", () => {
    expect(parseFilters({ subject: "chemistry,physics,volcanoes" }).subject).toEqual(["physics", "chemistry"]);
    expect(parseFilters({ subject: ["chemistry", "physics", "chemistry"] }).subject).toEqual(["physics", "chemistry"]);
    expect(parseFilters({ level: "advanced,beginner" }).level).toEqual(["beginner", "advanced"]);
  });

  it("round-trips through the query string", () => {
    const f: Filters = { q: "wind power", level: ["intermediate", "advanced"], subject: [], length: ["long"], progress: "active" };
    expect(parseFilters(Object.fromEntries(new URLSearchParams(filtersQuery(f))))).toEqual(f);
    expect(filtersQuery({ ...NO_FILTERS, subject: ["physics", "chemistry"] })).toBe("?subject=physics,chemistry");
    expect(filtersQuery(NO_FILTERS)).toBe("");
  });

  it("combines search, level, subject and length", () => {
    expect(ids(filterModules(items, NO_FILTERS))).toEqual(ids(items));
    expect(ids(filterModules(items, { ...NO_FILTERS, level: ["beginner"] }))).toEqual(["rocket", "water", "seeds"]);
    expect(ids(filterModules(items, { ...NO_FILTERS, subject: ["technology"] }))).toEqual(["radio", "wind"]);
    expect(ids(filterModules(items, { ...NO_FILTERS, length: ["short"] }))).toEqual(["rocket", "water"]);
    expect(ids(filterModules(items, { ...NO_FILTERS, length: ["long"] }))).toEqual(["wind"]);
    expect(ids(filterModules(items, { ...NO_FILTERS, q: "BIOLOGY", level: ["advanced"] }))).toEqual(["dna"]);
    expect(ids(filterModules(items, { ...NO_FILTERS, q: "physics radio" }))).toEqual(["radio"]);
    expect(filterModules(items, { ...NO_FILTERS, q: "volcano" })).toEqual([]);
  });

  it("matches any value within a group, and every group", () => {
    expect(ids(filterModules(items, { ...NO_FILTERS, subject: ["technology", "mathematics"] }))).toEqual(["rocket", "radio", "wind"]);
    expect(ids(filterModules(items, { ...NO_FILTERS, level: ["beginner", "advanced"], subject: ["physics"] }))).toEqual(["rocket", "wind"]);
    expect(ids(filterModules(items, { ...NO_FILTERS, length: ["short", "long"] }))).toEqual(["rocket", "water", "wind"]);
  });

  it("filters by the student's progress, counting dropped as not started", () => {
    const states = { rocket: { status: "active" as const }, water: { status: "completed" as const }, seeds: { status: "dropped" as const } };
    expect(ids(filterModules(items, { ...NO_FILTERS, progress: "active" }, states))).toEqual(["rocket"]);
    expect(ids(filterModules(items, { ...NO_FILTERS, progress: "completed" }, states))).toEqual(["water"]);
    expect(ids(filterModules(items, { ...NO_FILTERS, progress: "not-started" }, states))).toEqual(["seeds", "injera", "radio", "dna", "wind"]);
    expect(ids(filterModules(items, { ...NO_FILTERS, progress: "not-started" }))).toEqual(ids(items));
    expect(parseFilters({ progress: "paused" }).progress).toBeNull();
  });
});

describe("previewModules", () => {
  it("takes a few per level, featured first", () => {
    expect(ids(previewModules(items, 2))).toEqual(["rocket", "water", "radio", "injera", "wind", "dna"]);
  });
});

describe("suggestModules", () => {
  it("starts a new student at beginner", () => {
    expect(ids(suggestModules(items, {}, 4))).toEqual(["rocket", "water", "seeds", "radio"]);
  });

  it("moves up a level once one is finished, preferring familiar subjects", () => {
    expect(ids(suggestModules(items, { water: "completed" }, 3))).toEqual(["injera", "radio", "dna"]);
  });

  it("never suggests a module already started, and runs out gracefully", () => {
    const all = Object.fromEntries(items.map((m) => [m.id, "active" as const]));
    expect(suggestModules(items, all)).toEqual([]);
    expect(ids(suggestModules(items, { ...all, seeds: "not-started" }))).toEqual(["seeds"]);
  });

  it("comes back down when the higher levels are used up", () => {
    const s = { dna: "completed", wind: "active", injera: "active", radio: "active" } as const;
    expect(ids(suggestModules(items, { ...s, rocket: "completed" }))).toEqual(["water", "seeds"]);
  });
});

describe("mysteryOf", () => {
  it("takes the hook's last sentence when it is a question, else the tagline", () => {
    expect(mysteryOf({ hook: "A rocket flies. Nothing burns. What pushes it?", tagline: "t" })).toBe("What pushes it?");
    expect(mysteryOf({ hook: "A rocket flies.", tagline: "Launch a rocket" })).toBe("Launch a rocket");
  });
});

describe("sorting", () => {
  it("reads the sort from the URL, defaulting to suggested", () => {
    expect(parseSort({ sort: "az" })).toBe("az");
    expect(parseSort({ sort: "newest" })).toBe("suggested");
    expect(parseSort({})).toBe("suggested");
  });

  it("orders by level and featured, by length, or by title", () => {
    expect(ids(sortModules(items, "suggested"))).toEqual(["rocket", "water", "seeds", "radio", "injera", "wind", "dna"]);
    expect(ids(sortModules(items, "short"))).toEqual(["rocket", "water", "seeds", "injera", "radio", "dna", "wind"]);
    expect(ids(sortModules(items, "az"))).toEqual(["dna", "injera", "radio", "rocket", "seeds", "water", "wind"]);
  });

  it("puts modules outside the pilot last and never suggests or previews them", () => {
    const withLocked = [item("radio-x", "beginner", ["physics"], 6, true, true), ...items];
    expect(ids(sortModules(withLocked, "suggested")).at(-1)).toBe("radio-x");
    expect(ids(previewModules(withLocked, 5))).not.toContain("radio-x");
    expect(ids(suggestModules(withLocked, {}, 10))).not.toContain("radio-x");
  });

  it("adds a sort to the query only when it isn't the default", () => {
    expect(catalogueQuery({ ...NO_FILTERS, level: ["beginner"] }, "suggested")).toBe("?level=beginner");
    expect(catalogueQuery({ ...NO_FILTERS, level: ["beginner"] }, "short")).toBe("?level=beginner&sort=short");
    expect(catalogueQuery(NO_FILTERS, "az")).toBe("?sort=az");
  });
});

describe("covers", () => {
  it("gives each module the same cover every time, and uses every design", () => {
    // Real module ids that between them land on all four designs.
    const ids = ["bottle-rocket", "krar-lab", "lever-lift", "motion-lab", "wave-tank", "thermometer", "pulley-power", "sun-oven"];
    for (const id of ids) expect(coverPattern(id)).toBe(coverPattern(id));
    expect(new Set(ids.map(coverPattern)).size).toBe(COVER_PATTERNS.length);
  });
});

describe("sectionsOf", () => {
  it("expands ranges and lists, and skips what it can't read", () => {
    expect(sectionsOf("5.4–5.5")).toEqual(["5.4", "5.5"]);
    expect(sectionsOf("3.1-3.3, 4.3")).toEqual(["3.1", "3.2", "3.3", "4.3"]);
    expect(sectionsOf("7.7")).toEqual(["7.7"]);
    expect(sectionsOf(undefined)).toEqual([]);
    expect(sectionsOf("Unit 5")).toEqual([]);
  });
});

describe("modulesByUnit", () => {
  const phy = (unit: string, code?: string) => ({ subject: "physics" as const, grade: 9, unit, code });
  const maths = { subject: "mathematics" as const, grade: 9, unit: "Ratios", code: "5.1" };
  const items = [
    item("pulley", "beginner", ["physics"]),
    item("ramp", "intermediate", ["physics"]),
    item("krar", "beginner", ["physics"]),
    item("untagged", "beginner", ["physics"]),
  ];
  const info = {
    pulley: { textbookUnit: 5, curriculum: [phy("Simple Machines", "5.4–5.5"), phy("Physical Quantities", "2.2")] },
    ramp: { textbookUnit: 5, curriculum: [phy("Simple Machines", "5.1, 5.4"), phy("Force, Work, Energy and Power", "4.4"), maths] },
    krar: { textbookUnit: 6, curriculum: [phy("Mechanical Oscillation and Sound Wave", "6.1–6.2, 6.6")] },
    untagged: { curriculum: [phy("Simple Machines", "5.4")] },
  };
  const units = modulesByUnit(items, info);

  it("lists each module once, under its own unit, in book order", () => {
    expect(units.map((u) => [u.n, u.title, u.modules.map((m) => m.id)])).toEqual([
      [5, "Simple Machines", ["pulley", "ramp"]],
      [6, "Mechanical Oscillation and Sound Wave", ["krar"]],
    ]);
  });

  it("lists only the unit's own physics sections", () => {
    expect(units[0].sections).toEqual(["5.1", "5.4", "5.5"]);
    expect(units[1].sections).toEqual(["6.1", "6.2", "6.6"]);
  });
});

describe("followPath", () => {
  const items = ["a", "b", "c", "d", "e"].map((id) => item(id, "beginner", ["physics"]));
  const order = ["c", "a", "b", "d"]; // "e" isn't on the path
  const ids = (xs: CatalogueItem[]) => xs.map((m) => m.id);

  it("starts at the beginning of the path for a new student", () => {
    expect(ids(followPath(items, order, {}, 5))).toEqual(["c", "a", "b", "d", "e"]);
  });

  it("continues after the furthest module started, then comes back for skipped ones", () => {
    expect(ids(followPath(items, order, { b: "completed" }, 5))).toEqual(["d", "c", "a", "e"]);
    expect(ids(followPath(items, order, { c: "completed", a: "active" }, 2))).toEqual(["b", "d"]);
  });

  it("leaves out modules already started or finished", () => {
    expect(ids(followPath(items, order, { c: "active", a: "completed", b: "dropped" }, 5))).toEqual(["d", "e"]);
  });
});
