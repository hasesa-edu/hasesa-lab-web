import { clientProblems, getConcept, getModule, getModules, getPath, summarize } from "@/lib/content";
import type { Challenge } from "../landing/SolveIt";
import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { t } from "@/lib/i18n";
import { getViewer } from "@/lib/viewer";
import { cardStates } from "@/lib/summary";
import { hasFullAccess } from "@/lib/access";
import type { Viewer } from "@/lib/catalogue";
import { FAQ_KEYS } from "./faq";
import { AcademyClient, type InsideModule } from "./AcademyClient";

// The hero's "Can you solve it?" problem: the see-saw from Lever Lift (Grade 9 Physics, simple machines).
const CHALLENGE = { unitId: "levers-and-moments", problemId: "seesaw-balance", moduleId: "lever-lift", hint: "Balanced means the moments match: force × distance on each side." };

function pickChallenge(): Challenge | null {
  const preferred = getConcept(CHALLENGE.unitId);
  const module = getModule(CHALLENGE.moduleId);
  const problem = preferred && clientProblems(preferred).find((p) => p.id === CHALLENGE.problemId);
  if (preferred?.public && module && problem) {
    return { unitId: preferred.id, unitTitle: preferred.title, problem, moduleId: module.id, moduleTitle: module.title, hint: CHALLENGE.hint };
  }
  // Fallback: the first numeric problem of the first open module's free sample unit.
  const m = getModules()[0];
  const c = m && getConcept(m.publicSample);
  const p = c && (clientProblems(c).find((x) => x.type === "numeric") ?? clientProblems(c)[0]);
  return m && c && p ? { unitId: c.id, unitTitle: c.title, problem: p, moduleId: m.id, moduleTitle: m.title } : null;
}

/** The module "Inside one module" walks through: the one "Try one" comes from. */
function insideModule(): InsideModule | null {
  const m = getModule(CHALLENGE.moduleId) ?? getModules()[0];
  if (!m) return null;
  return {
    id: m.id,
    title: m.title,
    hook: m.hook,
    whatYouBuild: m.whatYouBuild,
    hours: m.hours,
    steps: m.steps.map((s) => s.title),
    signoff: m.signoff.map((x) => x.text),
  };
}

const TITLE = "Hasesa Academy · Hands-on science for teenagers";
const DESCRIPTION =
  "Hasesa Academy's Grade 9 Physics pilot: launch a water rocket, build a krar, lift a sack with a lever, tune a pendulum clock. Hands-on modules that follow the new Grade 9 Physics textbook; students start by doing and learn the theory when the project needs it.";

export const metadata: Metadata = pageMeta({ title: TITLE, description: DESCRIPTION, path: "/academy" });

// The FAQ as structured data, from the same wording the page shows.
const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ_KEYS.map((k) => ({
    "@type": "Question",
    name: t[`faq.${k}.q`].en,
    acceptedAnswer: { "@type": "Answer", text: t[`faq.${k}.a`].en },
  })),
};

// Server wrapper: passes module summaries, the viewer's progress on each and one
// answer-free problem to the Academy page.
export default async function AcademyPage() {
  const { access, state } = await getViewer();
  const modules = getModules();
  const viewer: Viewer = !access.userId ? "visitor" : hasFullAccess(access) ? "full" : "limited";
  return (
    <>
      <JsonLd data={faqJsonLd} />
      <AcademyClient modules={modules.map(summarize)} path={getPath()} inside={insideModule()} states={cardStates(modules, state)} viewer={viewer} challenge={pickChallenge()} />
    </>
  );
}
