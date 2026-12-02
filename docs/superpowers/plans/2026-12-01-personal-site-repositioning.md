# Personal Site Repositioning Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn newleaf-analytics.com into Ian Blad's personal site (research-first, for HR analytics and consulting hiring managers), with New Leaf Analytics moved to a standalone `/consulting` client page.

**Architecture:** Static Astro pages. The current home page's client pitch moves to a new `src/pages/consulting.astro`; `src/pages/index.astro` is rewritten as a personal landing page that reads the research JSON at build time via shared helpers in `src/lib/research.ts`. A Node verification script checks the built `dist/` HTML for required copy, forbidden claims, nav order, resume text, and broken internal links; it is the test suite for every task.

**Tech Stack:** Astro 7, Tailwind 3, Node 22+ (script uses only `node:fs`, `node:path`, `node:crypto`).

**Spec:** `docs/superpowers/specs/2026-12-01-personal-site-repositioning-design.md`

## Global Constraints

- Work only in `src/`, `public/`, plus `scripts/verify-site.mjs`. Never read `dist/` or `node_modules/` into context; never read `src/data/research/*.json` in full; never edit it.
- Every internal link uses `const base = import.meta.env.BASE_URL.replace(/\/$/, '');` and `${base}/...`.
- Keep the existing design system (glass cards, emerald/slate, Inter/JetBrains Mono). No new dependencies.
- Wherever research data is shown: display values as provided, always show `status_note` and the `stats_generated_at` date, nulls → "—".
- Voice on personal pages: first person singular ("I"). "We" only on `/consulting` and `/services`.
- Skills order outside the resume page: AI & agentic (Claude Code, AI agents, agent harnesses, agentic workflows, MCP, Copilot) → analytics (Power BI, Excel, Python, R, SQL, statistical analysis) → BigQuery last.
- Forbidden anywhere in built HTML: `Principal`, `recent client`, `New Leaf Consulting`, `HR Analyst for`, `for a client`, `13%`, `Ian_Blad_Resume.docx`, `consulting engagement`, `[and pay]`, `MCP's`, `007ian.github.io`.
- HydroMax title is always "HR Analyst Intern". Ian is "Founder" of New Leaf Analytics.
- Page `<title>` suffix "— Ian Blad" (or "Ian Blad | …") everywhere except `/consulting` and `/services`, which may use New Leaf branding.
- Site-wide email `ian@newleaf-analytics.com`; `/resume` shows `ian@newleaf-analytics.com`. Location "Poulsbo, WA".
- Do not touch `src/pages/research/[topic].astro` beyond its `<title>` suffix.

## Review Focus

1. **Research JSON missing a field or a second topic added** → home feature still renders, shows "—" for nulls, and never crashes the build. (Task 2 test: helpers tolerate `{}`.)
2. **Shared links to old URLs** (`/services`, `/projects/*`, `/research/*`, `/about`, `/contact`, `/resume`) → all still resolve. (Task 1 link check + explicit required-page list.)
3. **Mobile nav** (the `<details>` menu) → same six links in the same order as desktop. (Task 3 test counts both menus.)
4. **Recruiter cross-checks resume vs. site** → every resume line appears verbatim on `/resume`; HydroMax never appears without "Intern". (Task 6 test + global forbidden list.)
5. **Client opens `/consulting` cold** → page stands alone: says who Ian is, what New Leaf offers, how to book a call. (Task 4 test.)

---

### Task 1: Verification script (test harness) + branch

**Files:**
- Create: `scripts/verify-site.mjs`

**Interfaces:**
- Produces: `node scripts/verify-site.mjs` — reads `dist/**/*.html`, prints one line per failed check, exits 1 on any failure, prints `ALL CHECKS PASSED` and exits 0 otherwise. Later tasks add checks by appending to the `checks` array; each check is `{ name: string, run: () => string[] }` returning failure messages.
- Helpers exported for internal use: `page(route) -> { html, text }` where `route` is like `/`, `/consulting`, `/resume`; `text` is tags stripped (drop `<script>`/`<style>` content), HTML entities decoded (`&amp; &lt; &gt; &quot; &#39; &#x27; &nbsp;` and numeric), whitespace collapsed to single spaces.

- [ ] **Step 1:** `git switch -c personal-site` (working tree already has `public/Ian_Blad_Resume.docx` deleted by Ian — keep that deletion).
- [ ] **Step 2: Write the script with all checks below.** Route → file: `/` → `dist/index.html`, `/x` → `dist/x/index.html`.
  - `forbidden-strings`: for every HTML file, each Global Constraints forbidden string absent (case-sensitive) from raw HTML. Exception: skip `13%` under `dist/research/` (pipeline statistics such as I² can legitimately render percentages).
  - `required-pages`: these exist: `/`, `/consulting`, `/services`, `/projects`, `/projects/agentic-ai`, `/projects/organizational-analysis`, `/projects/streamlining-data`, `/research`, `/about`, `/contact`, `/resume`.
  - `internal-links`: every `href="/..."` / `src="/..."` (no `//`) in every page resolves to a dist file (`path`, `path/index.html`, or exact asset), ignoring `#fragment` and `?query`.
  - `nav-order`: in `/` HTML, within `<header>…</header>`, the visible link labels in order include exactly `Home, Research, Work, Resume, About, Consulting` twice (desktop + mobile).
  - `titles`: `<title>` of `/` contains `Ian Blad`; no `<title>` outside `/consulting` and `/services` contains `New Leaf Analytics`.
  - `home`: `/` text contains `I/O Psychology · HR Analytics · AI Workflows`, `Living Meta-Analyses`, `HR Analyst Intern`, `New Leaf Analytics`, `Updated `, and the `status_note` string read from `src/data/research/topology.json` (`JSON.parse`, take `.status_note`; skip that assertion if null). HTML contains `href="/consulting"`, `href="/research"`, `href="/resume"`.
  - `consulting`: `/consulting` text contains `Automate the Busywork`, `New Leaf Analytics`, `Founder`, `HR Analyst Intern`, `Seattle Pacific University`; HTML contains `href="/contact"` and `href="/services"`.
  - `resume`: `/resume` text contains every line in `RESUME_LINES` (below); contains `newleaf-analytics.com`; HTML contains `href="/Ian_Blad_Resume.pdf"`.
  - `resume-pdf`: `public/Ian_Blad_Resume.pdf` exists with md5 `3ee2475d17b9cef47c291e53023608c0`.

  `RESUME_LINES` (exact, from spec appendix with approved corrections):
  ```js
  const RESUME_LINES = [
    'Ian Blad', 'I/O Psychology · HR Analytics · AI Workflows',
    'Poulsbo, WA', 'ian@newleaf-analytics.com', '(469) 873-8496', 'linkedin.com/in/ianblad',
    'I/O psychology graduate student and HR analyst who turns workforce data into clear analysis, dashboards and automated, AI-driven workflows.',
    'Analytics & BI', 'Power BI, Excel, R, Python, SQL, statistical analysis',
    'AI & Automation', 'Claude Code, Copilot, AI agents, agentic workflows',
    'Tools', 'GitHub, Microsoft 365',
    'HR Analyst Intern', 'HydroMax USA', 'May 2025 – Aug 2025', 'Flower Mound, TX',
    'Analyzed turnover and retention drivers, recruiter effectiveness and HR KPIs against industry benchmarks in R and Python; presented findings to the HR director',
    'Designed and automated an employee evaluation workflow, replacing a manual process and saving managers an estimated few hundred hours a year',
    'Handled confidential employee and pay data in line with company data-security practices',
    'Data Science Programming TA', 'BYU-Idaho', 'Jan 2026 – Apr 2026', 'Rexburg, ID',
    'Explained technical concepts to ~90 students across 3 sections of an intermediate data science course; gave code and analysis feedback',
    'Full-Time Volunteer Leader', 'The Church of Jesus Christ of Latter-day Saints', 'Aug 2021 – Aug 2023', 'Scotland / Ireland',
    'Trained and led teams of 8–30 in a cross-cultural setting; ran weekly trainings and presentations',
    'Automated Meta-Analysis Framework', 'Nov 2026 – Present',
    'Built an agentic pipeline with Claude Code and AI agents that gathers the published research on a topic, extracts results, runs the meta-analysis and publishes it to newleaf-analytics.com',
    'Writing the framework up as a research paper for peer review',
    'Agentic AI Curriculum', 'Jan 2026 – Apr 2026',
    'Helped develop curriculum for upcoming agentic AI courses, including designing the lessons on tools, MCPs and Agentic frameworks',
    'M.A. & PhD, Industrial-Organizational Psychology', 'Seattle Pacific University', 'Sept 2026 – Expected 2030',
    'Researching AI integration in the workplace and organizational behavior',
    'B.S. Psychology (I/O Emphasis)', 'Brigham Young University–Idaho', '2021 – 2026',
    'Data Science minor and Statistics certificate; coursework in statistics, experimental design and data analysis, plus philosophy',
  ];
  ```
  Note the en dashes (`–`) and the en dash in `8–30` and `University–Idaho`.
- [ ] **Step 3:** Run `npm run build && node scripts/verify-site.mjs`. Expected: build passes; script exits 1 with failures in `forbidden-strings`, `nav-order`, `titles`, `home`, `consulting`, `resume`, `resume-pdf`, and `required-pages` (`/consulting`). `internal-links` should report the `/Ian_Blad_Resume.docx` link.
- [ ] **Step 4:** Commit: `git add scripts/verify-site.mjs docs/superpowers && git commit -m "Add site verification script, design spec and plan"`.

### Task 2: Shared research helpers

**Files:**
- Modify: `src/lib/research.ts`
- Modify: `src/pages/research/index.astro:1-24` (use helpers; title → `Research | Living Meta-Analyses — Ian Blad`)
- Modify: `src/pages/research/[topic].astro:140` (title suffix only → `— Ian Blad`)

**Interfaces:**
- Produces (in `src/lib/research.ts`):
  - `loadTopics(): any[]` — `import.meta.glob('../data/research/*.json', { eager: true })`, unwrap `.default`, keep `schema_version === 1 && topic`, sort by `stats_generated_at` desc. (Same logic currently inline in `research/index.astro`.)
  - `fmtInt(v: unknown): string` — locale integer or `'—'`.
  - `fmtDate(iso: unknown): string` — `"Month D, YYYY"` UTC or `'—'`.

- [ ] **Step 1:** Move the three helpers into `src/lib/research.ts` as exports; `research/index.astro` imports them and deletes its local copies.
- [ ] **Step 2:** Run `npm run build`. Expected: build passes; `/research` still lists the topic (check `node scripts/verify-site.mjs` shows no new failure classes, and `internal-links` has no `/research/*` failures).
- [ ] **Step 3:** Review-focus check: in a scratch Node REPL is not possible for Astro globs, so verify null-tolerance by reading the code: `fmtInt({})`, `fmtInt(null)`, `fmtDate(undefined)`, `fmtDate('bad')` all return `'—'`.
- [ ] **Step 4:** Commit: `git commit -am "Extract shared research display helpers"`.

### Task 3: Site identity — Layout, Navbar, Footer

**Files:**
- Modify: `src/layouts/Layout.astro:14-17` (defaults)
- Modify: `src/components/Navbar.astro` (links, brand)
- Modify: `src/components/Footer.astro`

**Interfaces:**
- Produces: nav array `[{Home,/},{Research,/research},{Work,/projects},{Resume,/resume},{About,/about},{Consulting,/consulting}]`; `isActive` treats `/services` and `/services/` as active for Consulting.

- [ ] **Step 1:** Layout defaults: title `Ian Blad | I/O Psychology, HR Analytics & AI Workflows`; description `I/O psychology graduate student and HR analyst who turns workforce data into clear analysis, dashboards and automated, AI-driven workflows.`
- [ ] **Step 2:** Navbar: replace links as above in both menus (they share `navLinks`); brand wordmark text → `Ian Blad` (keep the logo image as the mark, alt `Ian Blad`); Consulting active on `/consulting` and `/services`.
- [ ] **Step 3:** Footer: heading `Ian Blad`; "Capabilities" list → `Agentic AI Workflows`, `HR Analytics & Power BI Dashboards`, `Turnover & Retention Analysis`, `Automated Evaluation Systems`, `BigQuery Data Warehousing`; add link `Consulting: New Leaf Analytics →` to `${base}/consulting`; location `Poulsbo, WA`; "Schedule Call" → `Contact` (`${base}/contact`); "Credentials" link label → `Resume`.
- [ ] **Step 4:** Run `npm run build && node scripts/verify-site.mjs`. Expected: `nav-order` passes; `internal-links` fails only on `/consulting` (until Task 4) and the docx link.
- [ ] **Step 5:** Commit: `git commit -am "Rebrand layout, nav and footer as Ian Blad"`.

### Task 4: `/consulting` client page

**Files:**
- Create: `src/pages/consulting.astro` (start from the current `src/pages/index.astro`)

- [ ] **Step 1:** Copy current `index.astro` to `consulting.astro`, then edit:
  - `<Layout title="New Leaf Analytics | HR Analytics & Workflow Automation Consulting" description=…>` (client-focused).
  - Hero pill: `NEW LEAF ANALYTICS | Ian Blad's consulting practice`. Keep headline "Automate the Busywork. Empower Your People."; CTAs → `/services` and `/contact`.
  - Keep the services bento grid; the turnover card links to the case study labeled "(simulated)"; remove any client-result framing.
  - "About The Principal Consultant" → "Who you'll work with"; role line `Ian Blad — Founder`; bio: HR Analyst Intern at HydroMax USA (turnover and retention analysis; automated evaluation workflow); M.A. & PhD student in I/O psychology at Seattle Pacific University; builds agentic AI workflows. Links to `/about` and `/resume`.
  - Metrics: delete the 13% card. Keep one card: `100s` / "Management Hours Saved" / "Estimated yearly savings from the automated evaluation workflow I built during my HR Analyst Internship at HydroMax USA." Optionally a second card linking to `/research` with live studies count (via Task 2 helpers) — builder's call.
  - Keep the dark discovery-call CTA banner.
- [ ] **Step 2:** Run `npm run build && node scripts/verify-site.mjs`. Expected: `consulting` and `required-pages` pass.
- [ ] **Step 3:** Commit: `git add src/pages/consulting.astro && git commit -m "Add /consulting client landing page"`.

### Task 5: Personal home page

**Files:**
- Modify (rewrite): `src/pages/index.astro`

**Interfaces:**
- Consumes: `loadTopics`, `fmtInt`, `fmtDate`, `relationshipCounts` from `src/lib/research.ts`.

- [ ] **Step 1:** Rewrite per spec "Home page" section, in order:
  1. Hero — H1 `Ian Blad`; tagline `I/O Psychology · HR Analytics · AI Workflows`; summary (resume summary sentence); headshot `/images/ian-blad-headshot.jpg`; CTAs: `Resume` (primary, `/resume`), `See the research` (`/research`), `Contact` (`/contact`).
  2. Featured research — eyebrow `Featured project`, heading `Living Meta-Analyses`; 1–2 sentences matching the resume project bullets (agentic pipeline with Claude Code and AI agents; gathers published research, extracts results, runs the meta-analysis, publishes here; being written up for peer review). For the newest topic from `loadTopics()`: topic title, studies coded, participants coded, pooled results (`relationshipCounts(t).pooled`), `Updated {fmtDate(t.stats_generated_at)}`, and `{t.status_note}` (hide only if null). Link `/research`. If `loadTopics()` is empty, show the description and link without stats.
  3. Selected work — four cards: HydroMax (HR Analyst Intern; turnover/retention drivers in R and Python presented to HR director; automated evaluation workflow saving an estimated few hundred hours/yr; link `/resume`); Predictive turnover model (label "Simulated data"; `/projects/organizational-analysis`); Agentic AI curriculum (wrote lessons for BYU-Idaho's agentic AI courses incl. multi-agent systems, tools, agentic frameworks; `/projects/agentic-ai`); HR data pipelines with BigQuery (`/projects/streamlining-data`, last).
  4. Skills — three groups in Global Constraints order.
  5. Consulting — "I also run New Leaf Analytics, a consulting practice helping organizations with turnover diagnostics, HR workflow automation and data infrastructure." → `/consulting`.
  6. Contact band — "Hiring for HR analytics or consulting? Or need help with your people data? Let's talk." → `/contact`, plus `mailto:ian@newleaf-analytics.com`.
- [ ] **Step 2:** Run `npm run build && node scripts/verify-site.mjs`. Expected: `home`, `titles` (for `/`) pass; no `13%`/`Principal`/`recent client` failures from `/`.
- [ ] **Step 3:** Commit: `git commit -am "Rewrite home page as personal research-first landing"`.

### Task 6: Resume page + PDF

**Files:**
- Create: `public/Ian_Blad_Resume.pdf` (copy of `~/Desktop/Job Search Docs/Current Resume etc/Ian's Resume.pdf`)
- Modify (rebuild body): `src/pages/resume.astro`

- [ ] **Step 1:** `cp "$HOME/Desktop/Job Search Docs/Current Resume etc/Ian's Resume.pdf" public/Ian_Blad_Resume.pdf`; confirm `md5 -q` = `3ee2475d17b9cef47c291e53023608c0`.
- [ ] **Step 2:** Rebuild `resume.astro` content to the spec appendix in PDF section order (header, summary, Skills, Experience, Projects, Education), keeping the page shell and card styling. Header: H1 `Ian Blad`, tagline `I/O Psychology · HR Analytics · AI Workflows` (displayed uppercase via CSS `uppercase` is fine — the source text must be the mixed-case string), contact strip `Poulsbo, WA`, `mailto:ian@newleaf-analytics.com`, `tel:4698738496`, LinkedIn, and a site link `newleaf-analytics.com` → `https://newleaf-analytics.com`. Download button → `${base}/Ian_Blad_Resume.pdf`, label `Download PDF`, keep `download` attr. Add a print button (`onclick="window.print()"`) only if one doesn't exist. Keep the "View Curriculum Module Case Study →" link under the Agentic AI Curriculum entry. Title `Resume — Ian Blad`; description must say "HR Analyst Intern".
- [ ] **Step 3:** Run `npm run build && node scripts/verify-site.mjs`. Expected: `resume`, `resume-pdf` pass; no `Ian_Blad_Resume.docx` in `internal-links` or `forbidden-strings`.
- [ ] **Step 4:** Commit: `git add public/Ian_Blad_Resume.pdf public/Ian_Blad_Resume.docx src/pages/resume.astro && git commit -m "Rebuild resume page to match current resume; serve PDF"`.

### Task 7: Claims cleanup — services, about, contact, projects

**Files:**
- Modify: `src/pages/services.astro` (lines ~80-90 retention impact, ~140-145 evaluation impact, "New Leaf Consulting" everywhere)
- Modify: `src/pages/about.astro` (eyebrow "Principal Bio", headshot alt, CTAs, title)
- Modify: `src/pages/contact.astro` (title/description/heading wording)
- Modify: `src/pages/projects/index.astro` (title), `src/pages/projects/organizational-analysis.astro:~8,~56`, `src/pages/projects/agentic-ai.astro` and `streamlining-data.astro` (title suffix only)

- [ ] **Step 1: services.astro** — `New Leaf Consulting` → `New Leaf Analytics`. Retention "Proven Impact": remove the 13%/client paragraph; replace with "See how I approach turnover diagnostics in a simulated case study modeled on empirical turnover research." + existing case-study link. Evaluation "Proven Impact": "During my HR Analyst Internship at HydroMax USA, I designed and automated an employee evaluation workflow that replaced a manual process — saving managers an estimated few hundred hours a year."
- [ ] **Step 2: about.astro** — eyebrow `About Me`; alt `Ian Blad`; "Schedule Consultation →" → `Get in touch →` (`/contact`); bottom CTAs: `View Projects` → `See my work` (`/projects`), `Let's Work Together` → `Get in touch` (`/contact`), add text link `Consulting →` (`/consulting`); "View Full Curriculum Vitae →" → `View Resume →`; title `About — Ian Blad`.
- [ ] **Step 3: contact.astro** — title `Contact — Ian Blad`; description covers hiring and consulting inquiries; heading/eyebrow neutral (e.g. eyebrow `Get in touch`, sub-copy "Whether you're hiring for HR analytics or consulting, or want help with your people data, I'd love to hear from you."). Keep mailto.
- [ ] **Step 4: projects** — `projects/index.astro` title `Work — Ian Blad` (optional meta-analysis card → `/research`, builder's call). `organizational-analysis.astro` line ~56: "This project highlights a consulting engagement for an early-stage technology company…" → "This hypothetical case study uses simulated data to model an early-stage technology company…"; title suffix `— Ian Blad`. `agentic-ai.astro`, `streamlining-data.astro`: title suffix only.
- [ ] **Step 5:** Run `npm run build && node scripts/verify-site.mjs`. Expected: `ALL CHECKS PASSED`, exit 0.
- [ ] **Step 6:** Commit: `git commit -am "Align services, about, contact and case studies with resume"`.

### Task 8: Final verification and review

- [ ] **Step 1:** `npm run build && node scripts/verify-site.mjs` → `ALL CHECKS PASSED`.
- [ ] **Step 2:** `npm run preview` and spot-check `/`, `/consulting`, `/resume` at desktop and ~375px width (mobile nav opens, six links).
- [ ] **Step 3:** Dispatch one fresh reviewer over `git diff main...personal-site` against the spec.
- [ ] **Step 4:** Fix any confirmed findings; re-run Step 1; commit.
- [ ] **Step 5:** Do not push or merge — report to Ian (push to `main` deploys).
