"use client";

import Link from "next/link";
import { type ReactNode, useEffect, useState } from "react";
import { useLocale } from "@/components/LocaleProvider";
import { googleSignInHref } from "@/components/GoogleButton";
import type { t as Dict } from "@/lib/i18n";
import type { ModuleSummary, PathStage } from "@/lib/content/types";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { type CardState, type CatalogueItem, type Status, type TextbookUnit, type Viewer, catalogueItem, followPath, modulesByUnit } from "@/lib/catalogue";
import { SolveIt, type Challenge } from "../landing/SolveIt";
import { Partners } from "../landing/Partners";
import { SectionLabel } from "../landing/SectionLabel";
import { ArrowRightIcon, Check, PlusIcon } from "lucide-react";
import { FAQ_KEYS } from "./faq";

type Key = keyof typeof Dict;
type TR = (k: Key) => string;

// The Academy's page (/academy). Project first: the main way in is the project
// path, every pilot module in a suggested order where each build brings in the
// theory it needs. The Grade 9 Physics textbook units are a lookup beside it
// ("Studying this in class?"). The hero has the two things a visitor does (sign
// up, try a free unit) and, for a student, where they stopped. Signed-in
// students skip the sections that explain the Academy to newcomers.

/** Lever Lift (or whichever module "Try one" comes from), as the worked example of how a module goes. */
export type InsideModule = {
  id: string;
  title: string;
  hook: string;
  whatYouBuild: string;
  hours: number;
  steps: string[];
  signoff: string[];
};

export function AcademyClient({
  modules,
  path,
  states,
  viewer,
  challenge,
  inside,
}: {
  modules: ModuleSummary[];
  path: PathStage[];
  states: Record<string, CardState>;
  viewer: Viewer;
  challenge: Challenge | null;
  inside: InsideModule | null;
}) {
  const { tr } = useLocale();
  const signedIn = viewer !== "visitor";
  const items = modules.map(catalogueItem);
  const byId = new Map(items.map((m) => [m.id, m]));
  const hooks = Object.fromEntries(modules.map((m) => [m.id, m.hook]));
  const info = Object.fromEntries(modules.map((m) => [m.id, { textbookUnit: m.textbookUnit, curriculum: m.curriculum }]));

  // Where this viewer is on the path: a module in progress (earliest on the
  // path), else the next one to start, else the path's first module.
  const order = path.flatMap((s) => s.modules.map((x) => x.module)).filter((id) => byId.has(id));
  const status = (id: string): Status => (viewer === "full" ? (states[id]?.status ?? "not-started") : "not-started");
  const doing = order.filter((id) => status(id) === "active");
  const nextId = followPath(items, order, Object.fromEntries(order.map((id) => [id, status(id)])), 1)[0]?.id;
  const featuredId = doing[0] ?? nextId ?? order[0];
  const featured = featuredId ? byId.get(featuredId) : undefined;
  const mode: FeatureMode = doing.length ? "continue" : order.some((id) => status(id) !== "not-started") ? "next" : "start";

  return (
    <div className="bg-background">
      <Hero
        tr={tr}
        signedIn={signedIn}
        count={items.length}
        featured={featured && { item: featured, teaser: teaser(hooks[featured.id] ?? "", featured.mystery), state: states[featured.id], mode, more: Math.max(0, doing.length - 1) }}
      />
      <ModuleBrowser
        tr={tr}
        path={path}
        byId={byId}
        units={modulesByUnit(items, info)}
        status={status}
        nextId={nextId}
        featuredId={featuredId}
        markNext={viewer === "full" && order.some((id) => status(id) !== "not-started")}
      />
      {!signedIn && (
        <>
          {inside && <InsideOneModule tr={tr} m={inside} challenge={challenge} />}
          <Faq tr={tr} />
          <Partners tr={tr} />
          <FinalCta tr={tr} />
        </>
      )}
    </div>
  );
}

/* ─────────────────────────────  HERO  ───────────────────────────── */

type FeatureMode = "start" | "next" | "continue";

/** The end of a module's hook: its last two sentences when they're short, else just the mystery. */
function teaser(hook: string, mystery: string): string {
  // Split only where punctuation is followed by a space, so "2.5 m" stays whole.
  const sentences = hook.trim().split(/(?<=[.!?…])\s+/);
  const two = sentences.slice(-2).join(" ");
  return two.length > 0 && two.length <= 170 ? two : mystery;
}

/**
 * The hero shows the method instead of explaining it: one line, then the first
 * mystery to solve (for a student, the module they're on or the next one).
 */
function Hero({
  tr,
  signedIn,
  count,
  featured,
}: {
  tr: TR;
  signedIn: boolean;
  count: number;
  featured?: { item: CatalogueItem; teaser: string; state?: CardState; mode: FeatureMode; more: number };
}) {
  const f = featured;
  const stepHref = f ? `/modules/${f.item.id}/${f.state?.nextStepId ?? f.item.firstStepId}` : "/modules";
  return (
    <section className="mx-auto max-w-6xl px-4 pt-10 pb-12 sm:pt-16 sm:pb-16">
      <p className="font-mono text-xs tracking-[0.08em] text-muted-foreground uppercase">{tr("academy.eyebrow")}</p>
      <h1 className="mt-4 max-w-4xl text-[2.75rem] leading-[1] font-semibold tracking-[-0.04em] sm:text-7xl">
        {tr("hero.title.a")} <span className="text-primary">{tr("hero.title.b")}</span>
      </h1>
      <p className="mt-5 max-w-2xl text-lg leading-relaxed text-foreground/75">{tr("hero.sub").replace("{n}", String(count))}</p>

      {f && (
        <div className="mt-8 max-w-2xl rounded-lg border border-border bg-card p-5 sm:p-6">
          <p className="font-mono text-xs tracking-[0.08em] text-primary uppercase">
            {tr(f.mode === "continue" ? "hero.feature.continue" : f.mode === "next" ? "hero.feature.next" : "hero.feature.start")} · {f.item.title}
          </p>
          <p className="mt-3 text-xl leading-snug font-semibold sm:text-2xl">“{f.teaser}”</p>
          {f.mode === "continue" && f.state && (
            <p className="mt-2 text-sm text-muted-foreground">
              {tr("continue.progress").replace("{done}", String(f.state.stepsDone)).replace("{total}", String(f.state.stepsTotal))}
            </p>
          )}
          <div className="mt-5 flex flex-wrap items-center gap-3">
            {signedIn ? (
              <>
                <Link href={f.mode === "continue" ? stepHref : `/modules/${f.item.id}`} className={buttonVariants({ size: "lg", variant: "ink" })}>
                  {tr(f.mode === "continue" ? "hero.cta.continue" : "hero.cta.build")}
                  <ArrowRightIcon aria-hidden className="size-4" />
                </Link>
                <Link href="/dashboard" className={buttonVariants({ size: "lg", variant: "outline" })}>
                  {tr("hero.cta.dashboard")}
                </Link>
              </>
            ) : (
              <>
                <Link href={`/modules/${f.item.id}`} className={buttonVariants({ size: "lg", variant: "ink" })}>
                  {tr("hero.cta.build")}
                  <ArrowRightIcon aria-hidden className="size-4" />
                </Link>
                {/* Plain <a>: the sign-in route needs a full-page navigation. */}
                <a href={googleSignInHref("/modules")} className={buttonVariants({ size: "lg", variant: "outline" })}>
                  {tr("hero.cta.signup")}
                </a>
              </>
            )}
          </div>
          {f.more > 0 && (
            <Link href="/modules?progress=active" className="mt-4 inline-block text-sm font-medium text-primary">
              {tr("hero.more").replace("{n}", String(f.more))}
            </Link>
          )}
        </div>
      )}

    </section>
  );
}

/* ─────────────────────────  THE BUILDS  ───────────────────────── */

type Tab = { key: string; anchor: string; name: string; count: number; done: boolean; here: boolean };
type Lens = "path" | "textbook";

/**
 * Every module, in one place, two ways to look: by stage of the project path
 * (the main way) or by textbook unit. The stations of the line are the tabs,
 * and one stage or unit shows at a time, opening where the student is. All
 * panels are in the page (inactive ones hidden), so every module stays linked.
 * Links to #stage-<id> or #unit-<n> open that tab.
 */
function ModuleBrowser({
  tr,
  path,
  byId,
  units,
  status,
  nextId,
  featuredId,
  markNext,
}: {
  tr: TR;
  path: PathStage[];
  byId: Map<string, CatalogueItem>;
  units: TextbookUnit<CatalogueItem>[];
  status: (id: string) => Status;
  nextId?: string;
  featuredId?: string;
  markNext: boolean;
}) {
  const why = new Map(path.flatMap((s) => s.modules.map((x) => [x.module, x.why] as const)));
  const pathTabs: Tab[] = path.map((s) => ({
    key: s.id,
    anchor: `stage-${s.id}`,
    name: s.title,
    count: s.modules.length,
    done: markNext && s.modules.every((x) => status(x.module) === "completed"),
    here: !!featuredId && s.modules.some((x) => x.module === featuredId),
  }));
  const unitTabs: Tab[] = units.map((u) => ({
    key: String(u.n),
    anchor: `unit-${u.n}`,
    name: `${tr("units.unit")} ${u.n}: ${u.title}`,
    count: u.modules.length,
    done: markNext && u.modules.every((m) => status(m.id) === "completed"),
    here: !!featuredId && u.modules.some((m) => m.id === featuredId),
  }));
  const startOf = (tabs: Tab[]) => (tabs.find((t) => t.here) ?? tabs[0])?.key ?? "";

  const [lens, setLens] = useState<Lens>("path");
  const [picked, setPicked] = useState<Record<Lens, string>>({ path: startOf(pathTabs), textbook: startOf(unitTabs) });

  // #stage-<id> or #unit-<n> in the address (e.g. from a module's finish step) opens that tab.
  useEffect(() => {
    const open = () => {
      const h = decodeURIComponent(window.location.hash.slice(1));
      const s = pathTabs.find((t) => t.anchor === h);
      const u = unitTabs.find((t) => t.anchor === h);
      if (!s && !u) return;
      setLens(s ? "path" : "textbook");
      setPicked((p) => (s ? { ...p, path: s.key } : { ...p, textbook: u!.key }));
      requestAnimationFrame(() => document.getElementById("builds")?.scrollIntoView());
    };
    open();
    window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Numbers run along the whole path, not per stage.
  const firstNumber = new Map<string, number>();
  path.reduce((n, s) => (firstNumber.set(s.id, n), n + s.modules.length), 1);

  const card = (m: CatalogueItem, n?: number) => (
    <li key={m.id}>
      <BuildCard tr={tr} m={m} n={n} why={why.get(m.id) ?? m.tagline} st={status(m.id)} isNext={m.id === nextId} markNext={markNext} />
    </li>
  );

  return (
    <section id="builds" className="scroll-mt-20 border-t border-border bg-card">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:py-20">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
          <SectionLabel n="01">{tr("label.builds")}</SectionLabel>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <div role="radiogroup" aria-label={tr("builds.lens")} className="inline-flex rounded-full border border-border bg-background p-1 text-sm">
              {(["path", "textbook"] as const).map((l) => (
                <button
                  key={l}
                  type="button"
                  role="radio"
                  aria-checked={lens === l}
                  onClick={() => setLens(l)}
                  className={cn(
                    "rounded-full px-3.5 py-1.5 font-medium transition-colors",
                    lens === l ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {tr(l === "path" ? "builds.byPath" : "builds.byUnit")}
                </button>
              ))}
            </div>
            <Link href="/modules" className="inline-flex items-center gap-1.5 text-sm font-medium text-primary">
              {tr("showcase.all").replace("{n}", String(byId.size))}
              <ArrowRightIcon aria-hidden className="size-4" />
            </Link>
          </div>
        </div>

        {(["path", "textbook"] as const).map((l) => (
          <div key={l} hidden={lens !== l}>
            <StationTabs
              tr={tr}
              tabs={l === "path" ? pathTabs : unitTabs}
              active={picked[l]}
              numbered={l === "path"}
              showHere={markNext}
              label={tr(l === "path" ? "builds.byPath" : "builds.byUnit")}
              onPick={(k) => setPicked((p) => ({ ...p, [l]: k }))}
            />
            {l === "path"
              ? path.map((s, i) => (
                  <div key={s.id} role="tabpanel" aria-labelledby={`stage-${s.id}`} hidden={picked.path !== s.id} className="mt-8">
                    <h3 className="text-2xl font-semibold tracking-[-0.02em] sm:text-3xl">
                      {tr("path.stage")} {i + 1}: {s.title}
                    </h3>
                    <p className="mt-1 max-w-2xl text-muted-foreground">{s.summary}</p>
                    <ol className="mt-5 grid gap-3 md:grid-cols-2">
                      {s.modules.map((x, j) => {
                        const m = byId.get(x.module);
                        return m ? card(m, (firstNumber.get(s.id) ?? 1) + j) : null;
                      })}
                    </ol>
                  </div>
                ))
              : units.map((u) => (
                  <div key={u.n} role="tabpanel" aria-labelledby={`unit-${u.n}`} hidden={picked.textbook !== String(u.n)} className="mt-8">
                    <h3 className="text-2xl font-semibold tracking-[-0.02em] sm:text-3xl">
                      {tr("units.unit")} {u.n}: {u.title}
                    </h3>
                    <p className="mt-1 max-w-2xl text-muted-foreground">
                      {tr("units.sections")} {u.sections.join(", ")}
                    </p>
                    <ul className="mt-5 grid gap-3 md:grid-cols-2">{u.modules.map((m) => card(m))}</ul>
                  </div>
                ))}
          </div>
        ))}
      </div>
    </section>
  );
}

/** The line of stations: one per stage (or textbook unit), each a tab. Finished ones fill in; the student's is marked. */
function StationTabs({
  tr,
  tabs,
  active,
  numbered,
  showHere,
  label,
  onPick,
}: {
  tr: TR;
  tabs: Tab[];
  active: string;
  numbered: boolean;
  showHere: boolean;
  label: string;
  onPick: (key: string) => void;
}) {
  const inset = `calc(100% / ${tabs.length * 2})`;
  return (
    <div className="mt-8 -mx-4 overflow-x-auto px-4 pb-2 [scrollbar-width:none]">
      <div role="tablist" aria-label={label} className="relative flex min-w-[44rem]">
        {/* The line through the stations. */}
        <span aria-hidden className="absolute top-[0.6875rem] h-0.5 bg-border" style={{ left: inset, right: inset }} />
        {tabs.map((t, i) => {
          const on = t.key === active;
          return (
            <button
              key={t.key}
              id={t.anchor}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => onPick(t.key)}
              className="group relative flex flex-1 flex-col items-center rounded-md px-1 pb-1 text-center"
            >
              <span
                aria-hidden
                className={cn(
                  "relative z-10 flex size-6 items-center justify-center rounded-full border-2 bg-background transition-colors group-hover:border-primary",
                  t.done ? "border-primary bg-primary text-primary-foreground" : on ? "border-primary" : "border-foreground/30",
                  on && "ring-4 ring-primary/20"
                )}
              >
                {t.done ? <Check className="size-3.5" strokeWidth={3} /> : on ? <span className="size-2 rounded-full bg-primary" /> : null}
              </span>
              <span className={cn("mt-2 text-sm leading-tight font-medium", on ? "text-foreground" : "text-muted-foreground group-hover:text-foreground")}>
                {numbered ? `${i + 1}. ${t.name}` : t.name}
              </span>
              <span className="mt-0.5 text-xs text-muted-foreground">
                {t.count === 1 ? tr("units.one") : tr("map.builds").replace("{n}", String(t.count))}
              </span>
              {showHere && t.here && <span className="mt-1 text-xs font-medium text-primary">{tr("map.here")}</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** One module in the browser: its place on the path, what it adds, and the student's progress on it. */
function BuildCard({
  tr,
  m,
  n,
  why,
  st,
  isNext,
  markNext,
}: {
  tr: TR;
  m: CatalogueItem;
  n?: number;
  why: string;
  st: Status;
  isNext: boolean;
  markNext: boolean;
}) {
  return (
    <Link
      href={`/modules/${m.id}`}
      className={cn(
        "group flex h-full gap-4 rounded-lg border bg-background p-4 transition-colors hover:border-foreground/40",
        isNext ? "border-primary ring-1 ring-primary" : "border-border"
      )}
    >
      <span
        aria-hidden
        className={cn(
          "flex size-9 shrink-0 items-center justify-center rounded-full border text-sm tabular-nums",
          st === "completed" ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground"
        )}
      >
        {st === "completed" ? <Check className="size-4" strokeWidth={3} /> : (n ?? <span className="size-1.5 rounded-full bg-muted-foreground/50" />)}
      </span>
      <span className="min-w-0">
        <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="font-semibold group-hover:text-primary">{m.title}</span>
          {isNext && (
            <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-medium text-primary-foreground">
              {markNext ? tr("path.next") : tr("path.start")}
            </span>
          )}
          {st === "active" && <span className="text-xs font-medium text-primary">{tr("path.active")}</span>}
        </span>
        <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">{why}</span>
        <span className="mt-2 block text-xs text-muted-foreground">
          {m.hours} {tr("showcase.hours")}, {m.stepCount} {tr("showcase.steps")}
        </span>
      </span>
    </Link>
  );
}

/* ──────────────────────  INSIDE ONE MODULE  ────────────────────── */

/**
 * How a module works, shown with a real one: its mystery, what students
 * build, the theory met in the middle (the free problem, solvable here) and
 * the guide's sign-off list.
 */
function InsideOneModule({ tr, m, challenge }: { tr: TR; m: InsideModule; challenge: Challenge | null }) {
  const move = (i: number, title: Key, body: ReactNode, wide = false) => (
    <li className={cn("border-t border-input pt-5", wide && "md:col-span-2")}>
      <span className="text-3xl text-primary tabular-nums">{i}</span>
      <h3 className="mt-2 text-xl font-semibold">{tr(title)}</h3>
      <div className="mt-2 leading-relaxed text-muted-foreground">{body}</div>
    </li>
  );
  return (
    <section className="border-t border-border">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:py-24">
        <SectionLabel n="02">{tr("label.inside")}</SectionLabel>
        <h2 className="mt-4 max-w-3xl text-3xl leading-tight font-semibold sm:text-5xl">{tr("inside.title").replace("{title}", m.title)}</h2>
        <p className="mt-3 max-w-2xl text-lg text-muted-foreground">
          {tr("inside.sub").replace("{hours}", String(m.hours)).replace("{steps}", String(m.steps.length))}
        </p>
        {/* The idea the pilot tests, in Dewey's own words (Democracy and Education, ch. 12). */}
        <figure className="mt-6 max-w-2xl border-l border-input pl-5">
          <blockquote className="leading-relaxed text-foreground/75 italic">“{tr("academy.quote")}”</blockquote>
          <figcaption className="mt-2 text-sm text-muted-foreground">{tr("academy.quote.source")}</figcaption>
        </figure>

        <ol className="mt-12 grid gap-x-10 gap-y-12 md:grid-cols-2">
          {move(1, "how.1.title", <p className="max-w-xl text-foreground/85">“{m.hook}”</p>)}
          {move(
            2,
            "how.2.title",
            <>
              <p className="max-w-xl text-foreground/85">{m.whatYouBuild}</p>
              <p className="mt-2 max-w-xl text-sm">{tr("inside.build.note")}</p>
            </>
          )}
          {move(
            3,
            "how.3.title",
            <>
              <p className="max-w-2xl">{tr("inside.theory.note")}</p>
              {challenge && (
                <div className="mt-6 text-foreground">
                  <SolveIt
                    bare
                    challenge={challenge}
                    labels={{
                      eyebrow: tr("solve.eyebrow"),
                      title: tr("solve.title"),
                      check: tr("solve.check"),
                      solved: tr("solve.solved"),
                      wrong: tr("solve.wrong"),
                      open: tr("solve.open"),
                      more: tr("solve.more"),
                      tryAgain: tr("solve.tryAgain"),
                    }}
                  />
                </div>
              )}
            </>,
            true
          )}
          {move(
            4,
            "how.4.title",
            <>
              <p className="max-w-2xl">{tr("inside.signoff.note")}</p>
              <ul className="mt-3 grid gap-x-8 gap-y-1.5 md:grid-cols-2">
                {m.signoff.map((x) => (
                  <li key={x} className="flex gap-2 text-foreground/85">
                    <Check aria-hidden className="mt-1 size-4 shrink-0 text-primary" strokeWidth={3} />
                    <span>{x}</span>
                  </li>
                ))}
              </ul>
            </>,
            true
          )}
        </ol>

        <Link href={`/modules/${m.id}`} className={cn(buttonVariants({ size: "lg", variant: "outline" }), "mt-12")}>
          {tr("inside.open").replace("{title}", m.title)}
        </Link>
      </div>
    </section>
  );
}

/* ─────────────────────────────  FAQ  ───────────────────────────── */

// Plain questions and answers: what parents ask, and what AI answer engines quote.
// The same wording is published as FAQPage structured data (app/academy/page.tsx).
function Faq({ tr }: { tr: TR }) {
  return (
    <section id="faq" className="scroll-mt-20 border-t border-border">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:py-24 lg:grid-cols-[1fr_2fr]">
        <div>
          <SectionLabel n="03">{tr("label.faq")}</SectionLabel>
          <h2 className="mt-4 text-3xl leading-tight font-semibold sm:text-5xl">{tr("faq.title")}</h2>
        </div>
        <div className="border-t border-border">
          {FAQ_KEYS.map((k) => (
            <details key={k} className="group border-b border-border">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 text-lg font-semibold [&::-webkit-details-marker]:hidden">
                <h3>{tr(`faq.${k}.q` as Key)}</h3>
                <PlusIcon aria-hidden className="size-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-45" />
              </summary>
              <p className="max-w-2xl pb-5 leading-relaxed text-muted-foreground">{tr(`faq.${k}.a` as Key)}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ──────────────────────────  FINAL CTA  ────────────────────────── */

/** Shown to visitors only. */
function FinalCta({ tr }: { tr: TR }) {
  return (
    <section className="mx-auto max-w-6xl px-4 pb-8">
      <div className="flex flex-wrap items-end justify-between gap-8 rounded-lg bg-accent px-6 py-12 sm:px-10 sm:py-14">
        <div className="max-w-2xl flex-[999_1_26rem]">
          <h2 className="text-3xl leading-tight font-semibold sm:text-5xl">{tr("cta.title")}</h2>
          <p className="mt-4 text-lg leading-relaxed text-foreground/75">{tr("cta.sub")}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          {/* Plain <a>: the sign-in route needs a full-page navigation. */}
          <a href={googleSignInHref("/modules")} className={buttonVariants({ size: "lg", variant: "ink" })}>
            {tr("hero.cta.signup")}
          </a>
        </div>
      </div>
    </section>
  );
}
