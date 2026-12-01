import { getConcepts, getModules } from "@/lib/content";
import { ORG_DESCRIPTION, SITE_URL } from "@/lib/seo";
import { LEVELS } from "@/lib/disciplines";

// A plain-text guide to the site for AI tools (https://llmstxt.org). Built from the course content at build time.
export const dynamic = "force-static";

export function GET() {
  const line = (m: ReturnType<typeof getModules>[number]) =>
    `- [${m.title}](${SITE_URL}/modules/${m.id}): ${m.tagline}. ${LEVELS[m.level].label}, about ${m.hours} hours.`;
  const pilot = getModules().filter((m) => !m.locked).map(line).join("\n");
  const later = getModules().filter((m) => m.locked).map(line).join("\n");
  const samples = getConcepts()
    .filter((c) => c.public)
    .map((c) => `- [${c.title}](${SITE_URL}/concepts/${c.id}): ${c.summary}`)
    .join("\n");

  const body = `# Hasesa

> ${ORG_DESCRIPTION}

Key facts:
- Hasesa means "exploration" in Amharic (ሐሰሳ).
- It is building an education system for the AI era: it tries new ways of learning with real students, keeps what works and brings it to schools in Ethiopia and beyond.
- Hasesa Academy is its first program: hands-on science modules for teenagers. Students build at partner schools with a guide and study short concept units at home.
- The pilot is for Grade 9 students and follows the new Grade 9 Physics textbook of Ethiopia's Ministry of Education. Modules for other subjects are listed as coming soon.
- Hands-on sessions run at partner schools in Addis Ababa, Ethiopia. A place at the Academy costs 12,000 ETB a year.
- Online access to the modules and concept units is free during the pilot, which runs to the end of 2027.
- Content is in English. All modules are drafts being checked by subject experts.

## Pages
- [Hasesa](${SITE_URL}/): the thesis, the questions Hasesa is exploring and how it works.
- [Hasesa Academy](${SITE_URL}/academy): how a module works, what parents should know, and frequently asked questions ([FAQ](${SITE_URL}/academy#faq)).
- [All modules](${SITE_URL}/modules)

## Grade 9 Physics pilot modules (open now)
${pilot}

## Coming later
${later}

## Free sample concept units
${samples}
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
