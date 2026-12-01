"use client";

import Link from "next/link";
import { useLocale } from "@/components/LocaleProvider";
import { googleSignInHref } from "@/components/GoogleButton";
import type { t as Dict } from "@/lib/i18n";
import type { ModuleSummary } from "@/lib/content/types";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { ModuleCard } from "@/components/module/ModuleCard";
import { CardRow } from "@/components/module/CardRow";
import { HeaderSearch } from "@/components/HeaderSearch";
import { type CardState, type CatalogueItem, type Viewer, catalogueItem, modulesByUnit } from "@/lib/catalogue";
import { SolveIt, type Challenge } from "../landing/SolveIt";
import { Partners } from "../landing/Partners";
import { SectionLabel } from "../landing/SectionLabel";
import { ArrowRightIcon, PlusIcon } from "lucide-react";
import { FAQ_KEYS } from "./faq";

type Key = keyof typeof Dict;
type TR = (k: Key) => string;

// The Academy's page (/academy). The hero has the two things a visitor does
// (sign up, try a free unit) and, for a student, where they stopped. The
// modules are grouped by the Grade 9 Physics textbook unit they teach, so a
// student finds what they're studying in class. Signed-in students skip the
// sections that explain the Academy to newcomers.

export function AcademyClient({
  modules,
  states,
  viewer,
  challenge,
}: {
  modules: ModuleSummary[];
  states: Record<string, CardState>;
  viewer: Viewer;
  challenge: Challenge | null;
}) {
  const { tr } = useLocale();
  const signedIn = viewer !== "visitor";
  const items = modules.map(catalogueItem);
  const first = modules[0];
  const sampleHref = first ? `/concepts/${first.publicSample.id}` : "/modules";
  const doing = viewer === "full" ? items.filter((m) => states[m.id]?.status === "active") : [];
  const info = Object.fromEntries(modules.map((m) => [m.id, { textbookUnit: m.textbookUnit, curriculum: m.curriculum }]));

  return (
    <div className="bg-background">
      <Hero tr={tr} signedIn={signedIn} sampleHref={sampleHref} doing={doing} states={states} />
      <Modules tr={tr} items={items} info={info} states={states} viewer={viewer} />
      {challenge && (
        <section className="border-t border-border">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:py-24">
            <SectionLabel n="02" className="mb-6">{tr("label.solve")}</SectionLabel>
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

const POPULAR = ["rocket", "pulley", "sound", "spring", "thermometer"];

function Hero({
  tr,
  signedIn,
  sampleHref,
  doing,
  states,
}: {
  tr: TR;
  signedIn: boolean;
  sampleHref: string;
  doing: CatalogueItem[];
  states: Record<string, CardState>;
}) {
  return (
    <section className="mx-auto max-w-6xl px-4 pt-10 pb-12 sm:pt-16 sm:pb-16">
      <p className="font-mono text-xs tracking-[0.08em] text-muted-foreground uppercase">{tr("academy.eyebrow")}</p>
      <h1 className="mt-4 max-w-4xl text-[2.75rem] leading-[1] font-semibold tracking-[-0.04em] sm:text-7xl">
        {tr("hero.title.a")} <span className="text-primary">{tr("hero.title.b")}</span>
      </h1>
      {doing.length > 0 ? (
        <Continue tr={tr} doing={doing} states={states} />
      ) : (
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-foreground/75">{tr("hero.sub")}</p>
      )}
      <div className="mt-7 flex flex-wrap gap-3">
        {signedIn ? (
          <Link href="/dashboard" className={buttonVariants({ size: "lg", variant: doing.length ? "outline" : "ink" })}>
            {tr("hero.cta.dashboard")}
          </Link>
        ) : (
          <>
            {/* Plain <a>: the sign-in route needs a full-page navigation. */}
            <a href={googleSignInHref("/modules")} className={buttonVariants({ size: "lg", variant: "ink" })}>
              {tr("hero.cta.signup")}
            </a>
            <Link href={sampleHref} className={buttonVariants({ size: "lg", variant: "outline" })}>
              {tr("hero.cta.sample")}
            </Link>
          </>
        )}
      </div>
      <div className="mt-8 max-w-2xl">
        <HeaderSearch size="lg" shortcut />
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
          <span className="text-muted-foreground">{tr("finder.popular")}</span>
          {POPULAR.map((q) => (
            <Link key={q} href={`/modules?q=${encodeURIComponent(q)}`} className="rounded-full border border-border bg-card px-3 py-1 transition-colors hover:border-foreground/40">
              {q}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Where a signed-in student stopped: up to three modules, each a link to its next step. */
function Continue({ tr, doing, states }: { tr: TR; doing: CatalogueItem[]; states: Record<string, CardState> }) {
  return (
    <div className="mt-6 max-w-2xl">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="text-lg font-semibold">{tr("rows.continue")}</h2>
        {doing.length > 3 && (
          <Link href="/modules?progress=active" className="text-sm font-medium text-primary">
            {tr("continue.all")}
          </Link>
        )}
      </div>
      <ul className="mt-3 divide-y divide-border rounded-lg border border-border bg-card">
        {doing.slice(0, 3).map((m) => {
          const s = states[m.id];
          return (
            <li key={m.id}>
              <Link
                href={`/modules/${m.id}/${s?.nextStepId ?? m.firstStepId}`}
                className="group flex min-h-14 items-center justify-between gap-4 px-4 py-3 transition-colors hover:bg-muted"
              >
                <span className="min-w-0">
                  <span className="block truncate font-medium">{m.title}</span>
                  <span className="block text-sm text-muted-foreground">
                    {tr("continue.progress").replace("{done}", String(s?.stepsDone ?? 0)).replace("{total}", String(s?.stepsTotal ?? m.stepCount))}
                  </span>
                </span>
                <span className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-primary">
                  {tr("continue.go")} <ArrowRightIcon aria-hidden className="size-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* ───────────────────────────  MODULES  ─────────────────────────── */

/** Every pilot module, grouped by the textbook unit it teaches, with a jump bar to each unit. */
function Modules({
  tr,
  items,
  info,
  states,
  viewer,
}: {
  tr: TR;
  items: CatalogueItem[];
  info: Parameters<typeof modulesByUnit>[1];
  states: Record<string, CardState>;
  viewer: Viewer;
}) {
  const units = modulesByUnit(items, info);
  const sections = new Set(units.flatMap((u) => u.sections)).size;

  return (
    <section className="border-t border-border bg-card">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:py-20">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <SectionLabel n="01">{tr("label.modules")}</SectionLabel>
            <h2 className="mt-4 text-3xl leading-tight font-semibold sm:text-5xl">{tr("units.title")}</h2>
            <p className="mt-3 max-w-xl text-lg text-muted-foreground">
              {tr("units.sub")
                .replace("{modules}", String(items.length))
                .replace("{units}", String(units.length))
                .replace("{sections}", String(sections))}
            </p>
          </div>
          <Link href="/modules" className="inline-flex items-center gap-2 font-medium text-primary">
            {tr("showcase.all").replace("{n}", String(items.length))}
            <ArrowRightIcon className="size-4" />
          </Link>
        </div>

        <nav aria-label={tr("units.jump")} className="mt-8 flex flex-wrap gap-2">
          {units.map((u) => (
            <a
              key={u.n}
              href={`#unit-${u.n}`}
              className="rounded-full border border-border bg-background px-3 py-1.5 text-sm transition-colors hover:border-foreground/40"
            >
              <span className="font-mono text-muted-foreground">{u.n}</span> {u.title}
            </a>
          ))}
        </nav>

        <div className="mt-12 space-y-14">
          {units.map((u) => (
            <div key={u.n} id={`unit-${u.n}`} className="scroll-mt-24">
              <CardRow
                title={`${tr("units.unit")} ${u.n} · ${u.title}`}
                sub={`${tr("units.sections")} ${u.sections.join(", ")}`}
              >
                {u.modules.map((m) => (
                  <li key={m.id}>
                    <ModuleCard item={m} state={states[m.id]} viewer={viewer} />
                  </li>
                ))}
              </CardRow>
            </div>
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
        <SectionLabel n="03">{tr("label.method")}</SectionLabel>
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
          <SectionLabel n="04">{tr("label.faq")}</SectionLabel>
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
