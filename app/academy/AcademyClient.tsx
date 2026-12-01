"use client";

import Link from "next/link";
import { useLocale } from "@/components/LocaleProvider";
import { googleSignInHref } from "@/components/GoogleButton";
import type { t as Dict } from "@/lib/i18n";
import type { ModuleSummary, PathStage } from "@/lib/content/types";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { type CardState, type CatalogueItem, type Viewer, catalogueItem, followPath, modulesByUnit } from "@/lib/catalogue";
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

export function AcademyClient({
  modules,
  path,
  states,
  viewer,
  challenge,
}: {
  modules: ModuleSummary[];
  path: PathStage[];
  states: Record<string, CardState>;
  viewer: Viewer;
  challenge: Challenge | null;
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
  const status = (id: string) => (viewer === "full" ? (states[id]?.status ?? "not-started") : "not-started");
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
        stations={path.map((s) => ({
          id: s.id,
          title: s.title,
          count: s.modules.length,
          done: viewer === "full" && s.modules.every((x) => status(x.module) === "completed"),
          here: !!featuredId && s.modules.some((x) => x.module === featuredId),
        }))}
        showHere={signedIn && mode !== "start"}
      />
      <PathSection tr={tr} path={path} byId={byId} states={states} viewer={viewer} />
      <UnitLookup tr={tr} items={items} info={info} />
      {challenge && (
        <section className="border-t border-border">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:py-24">
            <SectionLabel n="03" className="mb-6">{tr("label.solve")}</SectionLabel>
            <SolveIt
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
        </section>
      )}
      {!signedIn && (
        <>
          <HowItWorks tr={tr} />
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
type Station = { id: string; title: string; count: number; done: boolean; here: boolean };

/** The end of a module's hook: its last two sentences when they're short, else just the mystery. */
function teaser(hook: string, mystery: string): string {
  // Split only where punctuation is followed by a space, so "2.5 m" stays whole.
  const sentences = hook.trim().split(/(?<=[.!?…])\s+/);
  const two = sentences.slice(-2).join(" ");
  return two.length > 0 && two.length <= 170 ? two : mystery;
}

/**
 * The hero shows the method instead of explaining it: one line, then the first
 * mystery to solve (for a student, the module they're on or the next one),
 * then the whole path as a route map.
 */
function Hero({
  tr,
  signedIn,
  count,
  featured,
  stations,
  showHere,
}: {
  tr: TR;
  signedIn: boolean;
  count: number;
  featured?: { item: CatalogueItem; teaser: string; state?: CardState; mode: FeatureMode; more: number };
  stations: Station[];
  showHere: boolean;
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

      {stations.length > 0 && <RouteMap tr={tr} stations={stations} showHere={showHere} />}
    </section>
  );
}

/**
 * The project path as a route map, like a light-rail line: one station per
 * stage, each a link to that stage below. Signed in, finished stages fill in
 * and the stage the student is on is marked.
 */
function RouteMap({ tr, stations, showHere }: { tr: TR; stations: Station[]; showHere: boolean }) {
  return (
    <nav aria-label={tr("map.label")} className="mt-10 -mx-4 overflow-x-auto px-4 pb-2 [scrollbar-width:none]">
      <ol className="relative flex min-w-[42rem] justify-between">
        {/* The line through the stations. */}
        <span aria-hidden className="absolute top-[0.6875rem] right-[calc(100%/14)] left-[calc(100%/14)] h-0.5 bg-border" />
        {stations.map((st, i) => (
          <li key={st.id} className="relative flex-1">
            <a href={`#stage-${st.id}`} className="group flex flex-col items-center text-center">
              <span
                aria-hidden
                className={cn(
                  "relative z-10 flex size-6 items-center justify-center rounded-full border-2 bg-background transition-colors group-hover:border-primary",
                  st.done ? "border-primary bg-primary text-primary-foreground" : "border-foreground/30",
                  showHere && st.here && !st.done && "border-primary ring-4 ring-primary/20"
                )}
              >
                {st.done ? <Check className="size-3.5" strokeWidth={3} /> : showHere && st.here ? <span className="size-2 rounded-full bg-primary" /> : null}
              </span>
              <span className="mt-2 px-1 text-sm leading-tight font-medium group-hover:text-primary">{st.title}</span>
              <span className="mt-0.5 font-mono text-xs text-muted-foreground">
                {i + 1} · {tr("map.builds").replace("{n}", String(st.count))}
              </span>
              {showHere && st.here && <span className="mt-1 text-xs font-medium text-primary">{tr("map.here")}</span>}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

/* ────────────────────────────  PATH  ──────────────────────────── */

/**
 * The main way in: every pilot module in the suggested order, in stages.
 * Each build brings in the theory it needs. Signed in, finished modules are
 * ticked and the next one on the path is marked.
 */
function PathSection({
  tr,
  path,
  byId,
  states,
  viewer,
}: {
  tr: TR;
  path: PathStage[];
  byId: Map<string, CatalogueItem>;
  states: Record<string, CardState>;
  viewer: Viewer;
}) {
  const order = path.flatMap((s) => s.modules.map((x) => x.module));
  const status = (id: string) => (viewer === "full" ? (states[id]?.status ?? "not-started") : "not-started");
  const next = followPath([...byId.values()], order, Object.fromEntries(order.map((id) => [id, status(id)])), 1)[0]?.id;
  let n = 0;

  return (
    <section id="path" className="scroll-mt-20 border-t border-border bg-card">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:py-20">
        <div className="flex flex-wrap items-baseline justify-between gap-6">
          <SectionLabel n="01">{tr("label.path")}</SectionLabel>
          <Link href="/modules" className="inline-flex items-center gap-2 font-medium text-primary">
            {tr("showcase.all").replace("{n}", String(byId.size))}
            <ArrowRightIcon className="size-4" />
          </Link>
        </div>

        <ol className="mt-8 space-y-12">
          {path.map((stage, si) => (
            <li key={stage.id} id={`stage-${stage.id}`} className="scroll-mt-24">
              <p className="font-mono text-xs tracking-[0.08em] text-muted-foreground uppercase">
                {tr("path.stage")} {si + 1}
              </p>
              <h3 className="mt-1 text-2xl font-semibold tracking-[-0.02em] sm:text-3xl">{stage.title}</h3>
              <p className="mt-1 max-w-2xl text-muted-foreground">{stage.summary}</p>
              <ol className="mt-5 grid gap-3 md:grid-cols-2">
                {stage.modules.map(({ module: id, why }) => {
                  const m = byId.get(id);
                  if (!m) return null;
                  n += 1;
                  const st = status(id);
                  const isNext = id === next;
                  return (
                    <li key={id}>
                      <Link
                        href={`/modules/${id}`}
                        className={cn(
                          "group flex h-full gap-4 rounded-lg border bg-background p-4 transition-colors hover:border-foreground/40",
                          isNext ? "border-primary ring-1 ring-primary" : "border-border"
                        )}
                      >
                        <span
                          aria-hidden
                          className={cn(
                            "flex size-9 shrink-0 items-center justify-center rounded-full border font-mono text-sm tabular-nums",
                            st === "completed" ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground"
                          )}
                        >
                          {st === "completed" ? <Check className="size-4" strokeWidth={3} /> : n}
                        </span>
                        <span className="min-w-0">
                          <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span className="font-semibold group-hover:text-primary">{m.title}</span>
                            {isNext && (
                              <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-medium text-primary-foreground">
                                {viewer === "full" && order.some((x) => status(x) !== "not-started") ? tr("path.next") : tr("path.start")}
                              </span>
                            )}
                            {st === "active" && <span className="text-xs font-medium text-primary">{tr("path.active")}</span>}
                          </span>
                          <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">{why}</span>
                          <span className="mt-2 block font-mono text-xs text-muted-foreground">
                            {m.hours} {tr("showcase.hours")} · {m.stepCount} {tr("showcase.steps")}
                          </span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ol>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ────────────────────────  TEXTBOOK LOOKUP  ──────────────────────── */

/** "Studying this in class?": the textbook units, each with the modules that teach it. Secondary to the path. */
function UnitLookup({ tr, items, info }: { tr: TR; items: CatalogueItem[]; info: Parameters<typeof modulesByUnit>[1] }) {
  const units = modulesByUnit(items, info);
  if (!units.length) return null;
  return (
    <section id="textbook" className="scroll-mt-20 border-t border-border">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:py-20 lg:grid-cols-[1fr_2fr]">
        <div>
          <SectionLabel n="02">{tr("label.textbook")}</SectionLabel>
          <h2 className="mt-4 text-3xl leading-tight font-semibold sm:text-4xl">{tr("units.title")}</h2>
          <p className="mt-3 text-muted-foreground">{tr("units.sub")}</p>
        </div>
        <div className="border-t border-border">
          {units.map((u) => (
            <details key={u.n} id={`unit-${u.n}`} className="group scroll-mt-24 border-b border-border">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 [&::-webkit-details-marker]:hidden">
                <span className="min-w-0">
                  <span className="block font-semibold">
                    {tr("units.unit")} {u.n} · {u.title}
                  </span>
                  <span className="block text-sm text-muted-foreground">
                    {u.modules.length === 1 ? tr("units.one") : tr("units.count").replace("{n}", String(u.modules.length))} · {tr("units.sections")} {u.sections.join(", ")}
                  </span>
                </span>
                <PlusIcon aria-hidden className="size-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-45" />
              </summary>
              <ul className="flex flex-wrap gap-2 pb-5">
                {u.modules.map((m) => (
                  <li key={m.id}>
                    <Link href={`/modules/${m.id}`} className="inline-block rounded-full border border-border bg-card px-3 py-1.5 text-sm transition-colors hover:border-foreground/40">
                      {m.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────  HOW IT WORKS  ───────────────────────── */

function HowItWorks({ tr }: { tr: TR }) {
  const steps: { title: Key; body: Key }[] = [
    { title: "how.1.title", body: "how.1.body" },
    { title: "how.2.title", body: "how.2.body" },
    { title: "how.3.title", body: "how.3.body" },
    { title: "how.4.title", body: "how.4.body" },
  ];
  return (
    <section className="border-t border-border">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:py-24">
        <SectionLabel n="04">{tr("label.method")}</SectionLabel>
        <h2 className="mt-4 max-w-3xl text-3xl leading-tight font-semibold sm:text-5xl">{tr("how.title")}</h2>
        {/* The idea the pilot tests, in Dewey's own words (Democracy and Education, ch. 12). */}
        <figure className="mt-6 max-w-2xl border-l border-input pl-5">
          <blockquote className="text-lg leading-relaxed text-foreground/75 italic">“{tr("academy.quote")}”</blockquote>
          <figcaption className="mt-2 font-mono text-xs tracking-[0.08em] text-muted-foreground uppercase">{tr("academy.quote.source")}</figcaption>
        </figure>
        <ol className="mt-10 grid gap-10 sm:grid-cols-2 md:grid-cols-4 md:gap-8">
          {steps.map((s, i) => (
            <li key={s.title} className="border-t border-input pt-5">
              <span className="font-mono text-3xl text-primary tabular-nums">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="mt-3 text-xl font-semibold">{tr(s.title)}</h3>
              <p className="mt-2 leading-relaxed text-muted-foreground">{tr(s.body)}</p>
            </li>
          ))}
        </ol>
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
          <SectionLabel n="05">{tr("label.faq")}</SectionLabel>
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
