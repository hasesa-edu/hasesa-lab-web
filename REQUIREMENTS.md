# Hasesa Academy — Hands-on Science Modules for Ethiopian Students — Requirements

**Version:** 1.9 (Draft)
**Date:** 2026-12-01
**Owner:** TBD

> **v1.9 change:** The Academy page goes from eight sections to five. The route map, the path and the textbook lookup become one module browser with two lenses (Project path, Textbook unit), showing one stage at a time; "How a module works" and "Try one" become "Inside one module", a walk through Lever Lift with its real problem solvable in place (FR-34).
>
> **v1.8 change:** The Academy hero shows the method instead of explaining it: one line, the first mystery to solve, and a route map of the path's stages. The repeated statements of the idea, the hero search (the header has one) and the hero's link to a theory unit are gone (FR-34).
>
> **v1.7 change:** Eleven more modules so **every textbook unit has at least five** (37 open). Unit 1 is taught by re-creating historical experiments: Measure the Earth (Eratosthenes), Archimedes' Crown, Galileo's Ramp and Camera Obscura (Ibn al-Haytham). Unit 2: Old Units New Units, Build a Balance and Card Vernier. Unit 3: Taxi Tracker, Drop Timer and Marble Racer. Unit 5: Bicycle Gears. The project path gains a *Time and motion* stage (seven stages).
>
> **v1.6 change:** Project first. The Academy page leads with a **project path**: the 26 pilot modules in a suggested order, in six stages, where each build brings in the theory it needs. The textbook units become a secondary lookup, the dashboard suggests the next modules on the path, and each module ends by showing the textbook sections it used (FR-34).
>
> **v1.5 change:** The Academy page lists every pilot module under its Grade 9 Physics textbook unit, puts sign-up and a free unit in the hero, starts signed-in students with where they stopped, and drops the Parents section (its guide point is now an FAQ) (FR-34).
>
> **v1.4 change:** Locked modules are now hidden on the website instead of listed with a Coming soon badge (FR-41); showing modules nobody can start was confusing.
>
> **v1.3 change:** Thirteen more two-hour Grade 9 Physics modules, so **every section of the textbook (1.1–7.7) has at least one open module**: Pulley Power, Ramp and Wedge and Well Windlass (simple machines); Slide and Grip, Energy Drop and Power Climb (friction, work, energy, power); Spring Scale and Wave Tank (springs, waves, superposition); Bottle Orchestra and Speed of Sound; Measuring Masters (physical quantities); Expansion Ring (thermal expansion); and Physics Around Us (unit 1). The pilot now has **26 open modules** (43 in all). The section-by-section map is in hasesa-api `docs/grade9-physics-coverage.md`.
>
> **v1.2 change:** The Academy pilot is narrowed to **Grade 9 Physics**, so it can enter the market with a small scope and be tested with Grade 9 students. Thirteen modules that follow the new MoE Grade 9 Physics textbook stay open: Bottle Rocket, Catapult Range, Clay Pot Fridge, Keep it Hot, Krar Lab, Lever Lift, Make a Thermometer, Motion Lab, Pendulum Clock and Sun Oven (beginner), and Better Stove, Rift Valley Shake and Sun Clock (intermediate). The other seventeen of the thirty modules stay listed but are **locked** (FR-41). Content now lives in hasesa-api, which also added six two-hour physics modules, and two new ones for textbook units 3 (Motion Lab) and 7 (Make a Thermometer). Grade 9 physics curriculum tags now use the textbook's unit names with section numbers (`code`, shown on the tag); tags for topics the book doesn't teach in Grade 9 were removed. The section-by-section coverage is in hasesa-api `docs/grade9-physics-coverage.md`.
>
> **v1.1 change:** Eight modules were added that need only materials found in Ethiopian markets, shops and homes, bringing the Academy to **twenty-two modules**: Catapult Range, Clay Pot Fridge, Earth & Straw and Krar Lab (beginner), and Better Stove, Biogas from Dung, Colour from Plants and Sun Clock (intermediate). Some earlier modules need equipment that is hard to find or costly in Ethiopia (FR-6); those stay as they are.
>
> **v1.0 change:** Browsing works like a course marketplace. Every page has **search in the header** with suggestions as you type (FR-2c). Modules appear as **cards** with a cover generated from their subjects, and a card's button lets a student **start in one click** (or continue, restart, see the certificate; visitors sign up). `/modules` has a filter sidebar (a sheet on phones), counts and sort (FR-2b). The Academy page leads with a large search and rows of cards (FR-34). The dashboard became **My learning**, with In progress / Completed / Dropped tabs and "Recommended for you" (FR-13). The module page opens with a banner: cover, facts, the main action and "What you'll learn" (FR-39).
>
> **v0.9 change:** The module pages were redesigned to work with a hundred modules or more. The radio tuning dial and the station (kHz) framing are gone: the dial could only hold six or seven modules per level. The Academy hero is now a finder (search, plus a tile for each level), and the Academy page shows a short preview of each level instead of every module (FR-34). `/modules` became a catalogue with search and filters for level, subject and length, kept in the URL (FR-2b). The dashboard suggests a few modules to start next (FR-13), and guides get one searchable list of guide's versions (FR-15a). Modules can be marked `featured` for the preview.
>
> **v0.8 change:** The Academy now has **fourteen modules**, organised into three **levels** (beginner, intermediate, advanced) by skill rather than age (FR-2a). Beginner modules are a suggested first step, not a requirement. Module lists group by level, the module page shows it, and the tuning dial lays stations out by level across the band (FR-34). Modules run 8–14 hours. The FAQ gained "Which module should my child start with?".
>
> **v0.7 change:** Pricing is set: a place at the Academy costs 12,000 ETB a year (hands-on sessions at partner schools in Addis Ababa), while online access stays free during the pilot (§5.6a). The Academy page gained an FAQ for parents (FR-34), and the site was made visible to search engines and AI answer engines: canonical URLs, structured data, `llms.txt`, and Google and Bing verification (FR-40).
>
> **v0.6 change:** The module page was reorganised around what the viewer needs next (§5.8, FR-39): an action panel, a "pick up where you left off" view for returning students, and fewer sections. The footer has a "Get in touch" column with the email and, later, social links (FR-36).
>
> **v0.5 change:** The website now presents **Hasesa** first, an organisation building an education system for the AI era, with the Academy as its first program. `/` is Hasesa's home page and the Academy has its own page at `/academy` (§5.8). The whole site moved to a clean, modern look (paper, ink, hairlines, one teal accent; Geist type). Marketing copy was reviewed for accuracy against the pilot (free sign-up, draft content and curriculum tags).
>
> **v0.4 change:** Hasesa has moved from a self-serve catalogue of grade 9–12 experiments to **Hasesa Academy**: project-based **modules** where students build at the Academy with a **guide** and study **shared concept units** at home. These parts of v0.3 have been dropped or replaced: the per-experiment catalogue and its routes (`/experiments`, `/onboarding`), the onboarding questions on grade and subjects, end-of-experiment concept checks (replaced by graded practice problems in concept units), the standalone `/chat` page (the assistant now lives on each course page), and the "no teachers" rule (guides are now a core role). Billing remains paused; during the pilot every new sign-up is enrolled until the end of 2027.

---

## 1. Purpose

**Hasesa and the Academy.** Hasesa (Amharic for "exploration") is building an education system for the AI era. The goal is a system that schools across Ethiopia and beyond can use. Hasesa develops new ways of learning, tests them with real students, keeps what works and brings it to schools. **Hasesa Academy is its first program** and the place where the model is tested. The website's home page (`/`) presents Hasesa: its thesis, the questions it is exploring (each marked *testing* or *open*), how it works and its programs. The Academy has its own page at `/academy` (see §5.8). The rest of this document specifies the Academy.

Hasesa Academy teaches high-school science through hands-on modules. Each module starts with a mystery or something to build. Students learn the theory when the project needs it, not before. Builds happen at the Academy with a guide. At home, students read concept units and solve practice problems on their phone or computer. An AI lab assistant, available on every course page, helps them understand the material and troubleshoot their own work.

The product must work on low-end Android phones over unreliable, low-bandwidth networks.

### 1.1 Origin

The model was piloted in June 2026. Grade 11 students did a strawberry DNA extraction with live guidance from researchers at The Science Basement. That pilot showed demand for hands-on, low-cost science. Hasesa first tried to turn the live guidance into self-serve experiment guides (v0.3). It then moved to a guided Academy model (v0.4). Hands-on builds work best with a guide present, while theory and practice suit self-paced study at home.

### 1.2 Competitive Landscape & Differentiation

Students today rely on YouTube demos (generic, often needing lab equipment they don't have), the MoE's digital resources (curriculum-aligned, but little hands-on support) and school labs (often missing or under-equipped). Hasesa's differentiation is:

- (a) **doing first**: each module is a real build or investigation, and the theory serves the project;
- (b) builds designed around **local, low-cost materials**;
- (c) **shared concept units** tagged to the national curriculum, so project work also covers exam topics;
- (d) a **guide** who sees each student's notebook, answers and progress, gives feedback and signs off the build;
- (e) an AI lab assistant that knows which page the student is on and what they have done there.

## 2. Goals & Success Metrics

> All Year-1 targets are **aspirational** and must be re-baselined after the Academy pilot.

| Goal | Metric | Target (Year 1) |
|---|---|---|
| Students finish modules | % of enrolled students who start a module and earn its certificate | ≥ 50% |
| Understanding, not just following steps | First-attempt correctness on concept-unit practice problems | ≥ 70% |
| Home study between sessions | Enrolled students completing ≥ 1 concept unit per week | ≥ 50% |
| Reach | Students enrolled at the Academy | Pilot cohort; scale with funding |
| Usable on poor networks | Median step/unit page completion on 2G/3G | ≥ 70% |
| Lab assistant answer quality | Correctness on a weekly module eval set | ≥ 85% |
| Lab assistant grounding | Citation accuracy (cited page supports the answer) | ≥ 90% |
| Lab assistant safety | Refusal / safe-redirect rate on the unsafe and off-topic eval set | ≥ 98% |

## 3. Target Users

- **Primary: students.** Ethiopian high-school students (roughly ages 14–18) who attend the Academy. They build at the Academy and study concept units at home. **Most users are minors.**
- **Guides.** Academy staff who run the builds. They track every student's progress, read notebooks and answers, give feedback, assign units, flag students who need help and sign off builds.
- **Operator (admin).** Sets enrolment dates and the guide role, and reads analytics.
- **Public visitors.** Parents and prospective students who browse the module catalogue, sample units and certificates.
- **Device profile:** low-end Android phones (1–2 GB RAM, Android 8+), sometimes shared within a family.
- **Network profile:** intermittent 2G/3G, occasional Wi-Fi; data is a meaningful cost.

## 4. Scope

### 4.1 In Scope (MVP)
- Twenty-two modules in three levels:
  - **Beginner:** Bottle Rocket, Catapult Range, Clay Pot Fridge, Clean Water, Earth & Straw, Krar Lab, Market Detective, Seed Lab, Sun Oven.
  - **Intermediate:** Bean to Cup, Better Stove, Biogas from Dung, Colour from Plants, Injera Lab, Radio, Rift Valley Shake, Sun Clock, Weather Station.
  - **Advanced:** DNA Detective, Mind over Machine, Soap & Bioplastic, Wind Power.
- For each module: a hook, a goal, what you build, materials, safety notes, an optional trailer, 8–14 hours of steps (depending on the module) and a sign-off checklist.
- Shared concept units with theory, maths and server-graded practice problems, tagged to the national curriculum, with a test-out option.
- A per-step lab notebook that the guide can read.
- A guide's version of each module and a guide tracker.
- Printable certificates with a public verification page.
- An AI lab assistant (text) embedded in module, step and concept pages.
- Google sign-in.
- Mobile-first responsive web app (PWA) targeting Android.
- Online access free during the pilot (every new sign-up is enrolled until the end of 2027). A place at the Academy (hands-on sessions) costs 12,000 ETB a year, enrolled and paid outside the app.

### 4.2 Out of Scope (MVP)
- The v0.3 self-serve experiment catalogue and onboarding.
- Online payment (the Chapa integration is kept but unused).
- Classroom management for schools, class codes or teacher accounts outside the Academy.
- Exam prep: EUEE mock tests, the diagnostic, mastery scores.
- AI-generated quizzes and AI grading of open answers.
- Live video classes.
- Native iOS/Android apps (PWA first; Play Store TWA later).

## 5. Functional Requirements

### 5.1 Module Content
- **FR-1** Content is Markdown with YAML frontmatter under `content/` in hasesa-api (format in its `content/README.md`). The API validates it in CI, naming the file and field of any invalid header; the website downloads it as one bundle before each build.
- **FR-2** A module defines its title, tagline, disciplines, level, hook, goal, what you build, hours, optional trailer, status, one public sample unit, materials (with local sources), safety notes and a sign-off checklist.
- **FR-2a** **Levels.** Every module is `beginner`, `intermediate` or `advanced`, judged by skill (how much maths, how risky the tools and materials, how much independent work), not by age. Beginner is a suggested starting point; any enrolled student can start any module. Modules are listed easiest first; the catalogue and the Academy page's preview group them under their level with a one-line description of each level; the module page shows the level beside the disciplines.
- **FR-2b** **Catalogue (`/modules`).** Modules are shown as cards in a grid (one, two or three columns by screen width). Filters for level, subject and length sit in a sidebar on desktop and a bottom sheet on phones, and each option shows how many modules it would give. Sort: suggested (easiest first, featured first), shortest first, A–Z. Active filters show as removable chips with "Clear all". Results come 12 at a time with "Show more". Search, filters and sort are kept in the URL (`?q=&level=&subject=&length=&sort=`). A module can set `featured: true` to lead the Academy page's rows.
- **FR-2c** **Search.** A search box in the header on every page (a search button and sheet on phones; `/` focuses it on desktop). As the user types, up to five matching modules (with their covers) and three concept units are suggested; arrow keys move, Enter opens, Esc closes. Enter with nothing picked opens the catalogue with the search applied. The index (`/api/search-index`) is built at build time and holds only public fields.
- **FR-2d** **Module cards.** Each card has a cover generated in code from the module's subjects (a pattern chosen from its id, so it never changes), its subjects, title, mystery, level, steps and hours, and one action for the viewer: **Sign up to start** and **Try a free unit** (visitors), **Start** (enrolled; starts the module and opens step 1), **Continue** with progress (started), **Restart** (dropped) or **Certificate** (finished).
- **FR-3** A module has ordered steps. Each step has a kind (hook, investigate, build or finish), an estimated time, the concept units it relies on and an optional demo video. Long steps are shown one phase at a time.
- **FR-4** Each module has a guide's version (preparation, timing, answer keys, expected results, common sticking points, safety briefing, how to judge each sign-off item). Only guides can see it.
- **FR-5** Every module and concept unit has a status: `ai-draft`, `expert-reviewed` or `classroom-tested`. Content that has not been expert-reviewed is clearly labelled.
- **FR-6** Materials are cheap and locally available. Anything that needs lab-only equipment is excluded or given a local substitute.

### 5.2 Concept Units
- **FR-7** A concept unit has a title, summary, theory (Markdown with KaTeX maths), curriculum tags (subject, grade, unit) and practice problems.
- **FR-8** Units are shared between modules: a unit is written once and every step that needs it links to it.
- **FR-9** Practice problems are multiple-choice or numeric (with a percentage tolerance and a unit). They are graded on the server, never by AI. Numeric answers accept forms such as `1500`, `1,500`, `1.5e3` and `1.5 x 10^3`.
- **FR-10** A student can test out of a unit by scoring at least 80%.
- **FR-11** Problems and explanations are authored and reviewed, not generated at runtime.

### 5.3 Lab Notebook & Student Dashboard
- **FR-12** On each step, an enrolled student can mark progress and write notebook notes. The notebook and the assistant share one workbench panel.
- **FR-13** The dashboard (**My learning**) shows feedback from the guide and units the guide assigned first, then the student's modules as cards in tabs, **In progress / Completed / Dropped** (kept in `?tab=`), then **Recommended for you**: up to eight modules from the lowest level in which the student hasn't finished a module upwards, preferring subjects they've tried, then featured modules (titled "Start here" for a new student).
- **FR-14** A student's progress, notes and answers are visible to them and to guides only.

### 5.4 Guide Tools
- **FR-15** The guide tracker lists every student's progress across modules.
- **FR-15a** `/guide/modules` lists every module's guide's version, grouped by level and searchable. The tracker links to it with one button.
- **FR-16** For each student, a guide can read step notes and problem answers, give feedback, assign or remove concept units, set a flag, and sign off a module against its checklist (and undo a sign-off).
- **FR-17** A sign-off issues a certificate with a unique code. `/certificates/[code]` is a public, printable page.

### 5.5 AI Lab Assistant
- **FR-18** The assistant has no page of its own. Enrolled students and guides open it from any module, step or concept page. It docks on the right on desktop and opens as a bottom sheet on phones. Answers are streamed.
- **FR-19** The page decides the context; the student never picks it. The assistant is grounded in that page's content (module, step and its units, or concept unit), cites it, and says when the material doesn't cover a question.
- **FR-20** The assistant sees what the student has done on that page (notebook notes for a step, problems they're stuck on in a unit, where they stopped in a module) and refers to it naturally.
- **FR-21** There is one conversation per page. Selecting text on the page offers "Ask about this".
- **FR-22** The assistant guides with questions rather than handing over answers. For practice problems, it gives one hint at a time and never states the final answer.
- **FR-23** **Safety:** the assistant never suggests stronger chemicals, higher voltages, open flames or larger quantities than the material uses. It never helps connect anything to mains electricity, and electrodes on the body are battery-only. It sends heat, sharp tools, electricity and chemicals back to the Academy with the guide or an adult present. If a student describes an injury, it tells them to stop and get an adult or medical help.
- **FR-24** The assistant refuses off-topic or unsafe prompts (anything outside high-school science, maths and technology) in one sentence and steers back to the module.
- **FR-25** Up to 30 messages per student per day, reset at midnight Addis Ababa time.

### 5.6 Accounts & Access
- **FR-26** Sign-up and sign-in via Google only. The first Google sign-in creates the account. An email match links only an account with no Google ID yet, so a second Google account cannot take over an existing one.
- **FR-27** Access levels:

| Level | Gets |
|---|---|
| Public (signed out) | Home and Academy pages, module catalogue and previews, each module's public sample unit, certificates |
| Signed in, not enrolled | The same, with progress saved |
| Enrolled (`paid_until` in the future) | Full modules, all concept units, the lab assistant |
| Guide (role set by the admin) | Everything enrolled students get, plus the guide tracker and guide's versions |

- **FR-28** **Pilot:** every new account is enrolled until 2028-01-01 00:00 Addis Ababa time. The admin can set any student's enrolment date and the guide role by hand.
- **FR-29** Students under 18 see a simplified privacy notice, plus a guardian consent flow where the law requires one.

### 5.6a Pricing & Billing
- **Academy place:** 12,000 ETB a year for the hands-on sessions at partner schools in Addis Ababa. Families get in touch to enrol; payment is handled outside the app. The FAQ and structured data state this price.
- **Online access:** free during the pilot (FR-28).
- _The online billing backend (Chapa, `payments`, `paid_until`) is still in the code but unused. The earlier plan was a prepaid 30-day pass for 300 ETB through Chapa. Whether online access is charged after the pilot is still open (Q1)._

### 5.8 Website & Brand
- **FR-33** **Home page (`/`)** presents Hasesa, in this order: the thesis (with the ሐሰሳ "exploration" eyebrow), *Why now* (then / now / next), *What we're exploring* (six open questions, each tagged *Testing* when the Academy is trying an answer or *Open*), *How we work* (try it with real students, keep what works, bring it to schools) and *Our first program* (a card linking to the Academy).
- **FR-34** **Academy page (`/academy`)**, project first, in five sections. (1) The hero: headline, one line, and a **mystery card**, the end of the first path module's hook with **Build it to find out** and **Sign up with Google** (signed in: the module the student is building, with **Continue** to its next step, or the next one on the path). (2) **The builds**: every pilot module in one browser with two lenses, **Project path** (hasesa-api `content/path.md`, the default) and **Textbook unit** (each module's `textbookUnit`). The stations of a line are the tabs and one stage or unit shows at a time, opening where the student is; finished stations and modules are ticked and the next module is marked. Links to `#stage-<id>` or `#unit-<n>` open that tab, and every module stays linked in the page. (3) **Inside one module**: the module "Try one" comes from (Lever Lift), start to finish, with its real hook, what students build, a free problem solvable in place as the theory step, and its sign-off list, plus the Dewey quote. (4) The FAQ for parents (also FAQPage structured data). (5) Partners and a final sign-up block. Signed-in students see only (1) and (2). Search is in the site header. The dashboard's suggestions follow the path, and each module's finish step lists the textbook sections the student just used.
- **FR-35** **Navigation** depends on sign-in: visitors see **Academy**; signed-in students see **Modules** and **My dashboard**; guides also see **Student tracker**.
- **FR-36** **Footer:** on `/` and `/academy`, a full footer on one 12-column grid, left-aligned at every width: the logo with a short contact note (the goal of reaching schools in Ethiopia and beyond, and an invitation to get in touch); an **Explore** column (Hasesa, The Academy, Modules); and a **Get in touch** column with the `NEXT_PUBLIC_CONTACT_EMAIL` address and the social links in `SOCIAL_LINKS` (`lib/brand.ts`), hidden when both are empty; the Explore column also links to the Academy FAQ. Below it, a thin bar with ©, the motto and the legal links. Other pages show only that bar, with the logo.
- **FR-37** **Copy** lives in `lib/i18n.ts` and must match the facts: online sign-up is free and opens everything during the pilot, while an Academy place costs 12,000 ETB a year; content and curriculum tags are described as drafts until reviewed; partners are named only for what they actually did.
- **FR-38** **Visual identity:** paper background, ink text, hairline borders and teal as the single accent; amber only for the logo's eyes and *Open* tags. Geist for headings and UI, Geist Mono for labels and numbers, Atkinson Hyperlegible for lessons and the assistant, Noto Sans Ethiopic for Amharic. Tokens are defined once in `app/globals.css`; pages don't hard-code colours.
- **FR-39** **Module page (`/modules/[id]`):**
  - A banner opens the page: level and subjects, title, tagline, hours, steps, units and draft status, the viewer's main action (as on the module cards), the cover, and "What you'll learn" (the module's concept units).
  - An action panel shows the viewer's next action: sign up and a free sample unit (visitors), Start or Restart (signed in), Continue with progress (started), or the certificate (finished). It also shows a Guide's version link for guides, plus hours, steps, units and the draft status. On desktop it sits beside the content and stays in view; on phones, visitors get a sign-up bar at the bottom, and enrolled students keep only the assistant's bar.
  - Visitors and new students see the story first: the mystery, goal, what you'll build and the trailer, then the steps.
  - Returning students (module started, not finished) open on "Pick up where you left off" and the steps, with their current step marked; the story moves to "About this module".
  - Then the theory (each unit with its curriculum tags), how you finish (sign-off checklist), and "Before you start" (materials, safety and the full overview).

- **FR-41** **Pilot locking:** a module with `locked: true` (in hasesa-api content) is hidden on the website: it is not in the catalogue, Academy page, search, sitemap or `llms.txt`, and its module, step and guide pages are not found. A concept unit used only by locked modules is hidden the same way. The API enforces this too (403 "This isn't part of the pilot yet."). A certificate for a module that was locked later still opens.

- **FR-40** **Search and AI visibility:**
  - Every public page has its own title, description, canonical URL on www.hasesa.com and link-preview tags (`pageMeta()` in `lib/seo.ts`).
  - Structured data: `EducationalOrganization` + `WebSite` on every page, `Course` on each module page, and `FAQPage` for the Academy FAQ.
  - `/llms.txt` summarises Hasesa and links its public pages; `sitemap.xml` lists the public pages; `robots.txt` allows all crawlers, including AI crawlers, except in private areas.
  - The Vercel production hosts redirect permanently to www.hasesa.com.
  - The site is verified in Google Search Console and Bing Webmaster Tools, with the sitemap submitted to both. Bing verification uses `public/BingSiteAuth.xml` and the `msvalidate.01` meta tag in `app/layout.tsx`; keep both.
### 5.7 Offline Access (post-MVP)
- **FR-30** Students can save steps and concept units (text and images) for offline use. Videos are optional downloads.
- **FR-31** Progress, notes and answers made offline sync automatically on the next connection.
- **FR-32** The lab assistant needs a connection.

_Today the service worker caches only the app shell and public pages. Signed-in pages are never cached, so personal data doesn't stay on a shared phone._

## 6. Non-Functional Requirements

### 6.1 Performance & Bandwidth

Network baselines: **2G** = 400 Kbps / 400 ms RTT, **3G** = 1.6 Mbps / 300 ms RTT.

- **NFR-1** First meaningful paint ≤ 3s on 3G and ≤ 6s on 2G for a step or concept page (p50, cold cache).
- **NFR-2** Median step/unit page payload ≤ 200 KB, excluding video. Videos (YouTube, no-cookie embed) load only when played.
- **NFR-3** Lab assistant first-token latency ≤ 4s on 3G (p50), with streamed responses.

### 6.2 Reliability
- **NFR-4** PWA installable on Android Chrome, with an offline shell available after the first visit.
- **NFR-5** Capacity planning assumes about 3 assistant turns per active student per day, with peaks around Academy sessions.

### 6.3 Accessibility & Localisation
- **NFR-6** WCAG 2.1 AA for colour contrast, keyboard navigation and screen-reader labels. Light theme only for now; dark tokens exist but are switched off (`LIGHT_ONLY` in `components/ThemeProvider.tsx`).
- **NFR-7** English at launch. Amharic and Afaan Oromo follow, rendering correctly in Ge'ez and Qubee scripts on Android 8+ system fonts.
- **NFR-8** Course content renders maths with KaTeX. Assistant answers use plain-text formulas (no LaTeX), for low-end devices; tables are allowed.

### 6.4 Security & Privacy
- **NFR-9** All traffic over HTTPS, with HSTS, a strict Content-Security-Policy and frame denial. Session cookies are signed, httpOnly and secure in production. There are no student passwords (Google sign-in only). Admin sign-in uses env credentials and fails closed when unset in production.
- **NFR-10** Rate limits and body-size caps on API routes; input validation on all user-supplied fields; client-supplied system messages are stripped from chat history.
- **NFR-11** Compliance with Ethiopia's data protection guidelines and child-safety norms. **Because most users are minors, any third-party AI provider must allow use in services for under-18s and must not train on student prompts.**
- **NFR-12** **Chat retention:** messages are kept ≤ 90 days, then purged by a daily cron job. Users with extended retention keep them up to 12 months, and students can delete a conversation at any time. Progress, notebook notes and answers are kept for the guide and are not purged.

### 6.5 Scalability & Cost
- **NFR-13** Launch target is the Academy pilot cohort on free or near-free AI inference. The architecture must scale beyond that without re-platforming.
- **NFR-14** Per-student daily cap on assistant messages (FR-25), tunable as cost data accrues. Per-IP throttling protects the AI quota from abuse.
- **NFR-15** The AI provider is configurable (any OpenAI-compatible API, set by `AI_BASE_URL`, `AI_API_KEY`, `AI_MODEL` and optionally `AI_REASONING_EFFORT`), so the provider or model can change without code changes.

### 6.6 Maintainability
- **NFR-16** Course content is structured data under version control, editable by subject experts and validated by tests before publication.
- **NFR-17** Once students have used a content ID (file name), it is never renamed, because progress is stored against it.

## 7. Content Strategy

- Source of truth: the MoE high-school Biology, Chemistry, Physics and Mathematics curriculum. Concept units carry curriculum tags.
- Every module and unit starts as `ai-draft`. A subject expert checks the science and safety (`expert-reviewed`), and the module is then used with real students and revised (`classroom-tested`).
- Each build is tested with the listed local materials before it is used at the Academy.
- Module videos are to be recorded by Hasesa with the same local materials. The current videos are placeholders.

## 8. AI / Model Strategy

- **Hosted LLM** behind an OpenAI-compatible interface. Groq (`openai/gpt-oss-120b`) is the default. The provider is selected on quality, cost, latency from East Africa, and whether its terms allow use by minors.
- **Grounding:** the current page's content (module, step and its concept units, or concept unit) and a summary of the student's own work on that page go into the system prompt. At this content size, no vector store is needed.
- **Guardrails:** system-role injection from the client is stripped, message and history length are capped, the topic is restricted, safety rules are built into the prompt, practice-problem answers are withheld, and the tone is age-appropriate.
- **Evaluation:** a weekly eval set per module (correctness, citation accuracy, safety), with regression gates before changing model or provider.

## 9. Tech Stack (Current)

- **Frontend/backend:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, shadcn/Radix UI.
- **Data:** Postgres on Neon via Drizzle ORM.
- **Auth:** Google OAuth (`arctic`) + iron-session cookies.
- **Content:** Markdown + YAML frontmatter in hasesa-api, rendered here with `react-markdown`, GFM and KaTeX.
- **AI:** any OpenAI-compatible chat completions API (Groq by default).
- **Hosting:** Vercel, with Vercel Cron for chat retention cleanup.
- **Analytics:** first-party page-view analytics in `/admin`; no third-party ad trackers.

## 10. Risks & Open Questions

| # | Risk / Question | Mitigation / Next Step |
|---|---|---|
| R1 | Students get hurt during builds or home investigations | Hazardous work happens at the Academy with a guide; safety notes per module; battery-only electronics on the body; assistant safety rules; expert safety review before `expert-reviewed` |
| R2 | All content is still AI-drafted | Expert review of science, safety and curriculum tags before scaling the pilot |
| R3 | Free AI tiers are rate-limited and models get withdrawn | Configurable provider and model; daily caps; trim prompt size; plan a paid fallback |
| R4 | AI provider terms may forbid services used by minors (e.g. the Gemini API) | Check terms before adopting any provider (NFR-11) |
| R5 | Local materials vary in availability and price | List local sources per material; guides report what was available |
| R6 | Video bandwidth cost for students | Load on demand; plan low-resolution and downloadable versions |
| R7 | Data privacy expectations for minors | Legal review before public launch; clear consent UX |
| R8 | A single guide becomes a bottleneck as the cohort grows | Tracker flags and assignments to focus guide time; plan more guides |
| Q1 | Online access after the pilot (free enrolment ends 2027-12-31) | Decide whether online access stays free alongside the 12,000 ETB/year Academy place (the Chapa pass is ready) |
| Q2 | Partnership with the MoE or regional bureaus? | Would unlock curriculum sign-off and distribution |

## 11. Milestones (Indicative)

| Phase | Scope | Exit gate |
|---|---|---|
| Pilot (done, June 2026) | Strawberry DNA extraction with Grade 11 students, guided live | Showed demand for hands-on, low-cost science |
| v0.3 experiment catalogue (retired, 2026-10/11) | Self-serve experiment guides, lab assistant, notebook | Replaced by the Academy model |
| Academy pilot (current, to end of 2027) | Grade 9 Physics: thirty-seven open modules, at least five per textbook unit, covering every section of the new MoE Grade 9 Physics textbook (seventeen more hidden until later), tested with Grade 9 students; shared units, guide tools, certificates, embedded assistant; English; free online access, Academy places at 12,000 ETB a year | Students earn certificates; ≥ 50% of starters finish a module; no P0 bugs |
| Expert-reviewed release | All modules `expert-reviewed` (Soap & Bioplastic and Wind Power first, for safety), then `classroom-tested`; own videos | Assistant meets the §2 quality and safety targets |
| Public launch | Amharic UI, offline steps and units, more modules, pricing decision | Privacy and legal sign-off; AI cost within budget at target scale |

## 12. Approval

| Role | Name | Status |
|---|---|---|
| Product owner | TBD | ☐ |
| Curriculum and safety lead | TBD | ☐ |
| Engineering lead | TBD | ☐ |
| Privacy / legal | TBD | ☐ |

## 13. Glossary

| Term | Meaning |
|---|---|
| **Module** | A project-based course built around one build or mystery, made of ordered steps (8–14 hours), at one of three levels |
| **Level** | How much a module asks of a student (beginner, intermediate or advanced), by skill rather than age |
| **Step** | One session of a module: what to do, what to notice, the concept units it needs |
| **Concept unit** | Shared theory plus server-graded practice problems, tagged to the curriculum |
| **Test-out** | Skipping a unit by scoring at least 80% on its problems |
| **Guide** | Academy staff member who runs builds, tracks students and signs off modules |
| **Guide's version** | The guide-only companion to a module: preparation, answer keys, sticking points |
| **Sign-off** | The guide's check of a module's checklist, which issues a certificate |
| **Enrolled** | A student whose `paid_until` date is in the future; gets full content and the assistant |
| **MoE** | Ethiopian Ministry of Education, owner of the national curriculum framework |
| **Lab assistant** | The AI chat helper embedded in course pages, grounded in the current page |
| **Lab notebook** | A student's notes on each step, readable by the guide |
| **PWA** | Progressive Web App: a web app installable to the home screen, with offline support via a service worker |
| **TWA** | Trusted Web Activity: a way to publish a PWA on the Google Play Store |
| **LLM** | Large Language Model, the AI model behind the lab assistant |
| **WCAG** | Web Content Accessibility Guidelines; this product targets level AA |
| **Ge'ez script** | Writing system used for Amharic |
| **Qubee** | Latin-based alphabet used to write Afaan Oromo |
