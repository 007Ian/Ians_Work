# Repositioning newleaf-analytics.com as Ian Blad's personal site

**Date:** 2026-12-01
**Status:** Builder-checked; awaiting Ian's approval

## Intent

The site today is a client pitch for New Leaf Analytics. Ian is now applying for
**HR analytics roles and consulting roles**, and wants hiring managers to land on a
site that is about *him*: his expertise, his work, and — first — the living
meta-analysis tool.

A hiring manager should leave thinking: *"This person does rigorous I/O research
and can build the systems behind it."*

Clients remain a second audience. New Leaf Analytics becomes "my consulting
practice" — a section of Ian's site — and gets its own page (`/consulting`) that
Ian can send directly to prospective clients.

## Goals

1. The home page (`/`) is Ian's personal landing page, with the living
   meta-analysis featured near the top.
2. A standalone client landing page at `/consulting` that carries today's client
   pitch, suitable for sending to prospects.
3. Every factual claim on the site is consistent with Ian's current resume
   (the PDF provided 2026-12-01, transcribed in the appendix). A recruiter
   cross-checking site against resume should find no discrepancies.
4. The on-site resume page (`/resume`) matches that PDF exactly.
5. Site-wide identity (page titles, meta descriptions, OG/link previews, footer)
   reads as "Ian Blad", with New Leaf Analytics as his practice.

## Non-goals

- No new domain, second repo, or second deployment (Option B, rejected below).
- No visual redesign. Keep the existing glassmorphic emerald/slate design system,
  components, fonts, and Tailwind classes.
- No changes to the research pages' statistics rendering or to
  `src/data/research/*.json`.
- No changes to the resume source files beyond what Ian supplies (see
  Constraints).

## Anti-goals (would be a failure even if it technically works)

- **Any claim that overstates experience.** No "Principal Consultant", no
  "HR Analyst" without "Intern", no client results that came from simulated
  data, no "recent client" claims Ian hasn't supplied.
- A home page that still reads like a sales pitch (discovery-call CTAs, "we"
  voice, ROI language) to a hiring manager.
- Breaking existing URLs that may already be shared (`/services`, `/projects/*`,
  `/research/*`, `/resume`, `/about`, `/contact`).

## Constraints

- Follow `AGENTS.md`: work only in `src/` and `public/`; use the `base` helper
  for every internal link; never read `topology.json` in full or edit research
  JSONs.
- Follow `WEBSITE_DATA_CONTRACT.md` anywhere research data is shown, including
  the home page feature: display stats as provided, **always show `status_note`
  and the `stats_generated_at` date**, render nulls as "—".
- **BigQuery must not be added to the resume.** It may still appear on other
  site pages (skills list, case study), placed last among skills.
- Ian's skill emphasis order, wherever skills are listed outside the resume page:
  1. **AI & agentic work first:** Claude Code, AI agents, agent harnesses,
     agentic workflows, MCP, Copilot
  2. **Then analytics:** Power BI, Excel, Python, R, SQL, statistical analysis
  3. **Then BigQuery** (and other data-warehousing)
- The 13% turnover figure was simulated, and it does not appear in the
  simulated case study either (that page shows 23% and 75.8%). **Remove it from
  the site entirely** (home and `/services`).
- "Hundreds of management hours saved" is real — from the HydroMax internship —
  and must be attributed to that internship, not to a New Leaf client.
- Ian has said New Leaf has had paying clients, but has supplied no specific
  client results. Until he does, the site makes no specific client-result claims.

## Approaches considered

**A. One site: new personal home + `/consulting` client page — CHOSEN.**
Rebuild `/` as Ian's personal home; move the current client pitch to
`/consulting`; reorder nav; switch site identity to Ian. Trade-off: clients and
employers share one site and nav, so a client can click into the resume — judged
to *add* credibility for a solo consultant. Cheapest, keeps research in one
place, and can grow into B later.

**B. Two separate sites** (e.g. `ianblad.com` for employers,
`newleaf-analytics.com` for clients). Cleanest per-audience experience, but
needs a second domain, repo and deployment, and the research would have to live
on one or be duplicated. Rejected as too much overhead now.

**C. One page that swaps content by link** (e.g. `?for=clients`). Rejected:
needs client-side JS, and duplicate-content versions of one URL confuse search
engines and link previews.

Optional, outside this work: Ian could buy `ianblad.com` and redirect it to this
site so the resume link carries his name.

## Design

### Navigation (`src/components/Navbar.astro`)

Desktop and mobile menus:

**Home · Research · Work · Resume · About · Consulting** + the existing
right-hand **Contact** button.

- "Work" points at the existing `/projects` (label change only; URL unchanged).
- "Consulting" points at `/consulting` and should show as active on both
  `/consulting` and `/services`.
- Brand logo/wordmark at top-left reads **Ian Blad** (New Leaf logo image may stay
  as the mark, or be replaced with a simple monogram — builder's call).

### Home page (`src/pages/index.astro`) — rewritten

Voice: first person singular ("I"), not "we". Order:

```
┌──────────────────────────────────────────────┐
│ Ian Blad                                     │
│ I/O Psychology · HR Analytics · AI Workflows │
│ <resume summary line>                        │
│ [Resume]  [See the research]  [Contact]      │
├──────────────────────────────────────────────┤
│ FEATURED: Living Meta-Analyses               │
│ live stats · updated <date> · status_note    │
│ "being written up for peer review"           │
├──────────────────────────────────────────────┤
│ Selected work                                │
├──────────────────────────────────────────────┤
│ Skills (AI → analytics → BigQuery)           │
├──────────────────────────────────────────────┤
│ My consulting practice: New Leaf Analytics → │
├──────────────────────────────────────────────┤
│ Contact band                                 │
└──────────────────────────────────────────────┘
```

1. **Hero.** Name as the H1; tagline "I/O Psychology · HR Analytics · AI
   Workflows"; summary line taken from the resume ("I/O psychology graduate
   student and HR analyst who turns workforce data into clear analysis,
   dashboards and automated, AI-driven workflows."). Headshot
   (`/images/ian-blad-headshot.jpg`) in the hero. CTAs: **Resume** (primary),
   **See the research** (`/research`), **Contact**.
2. **Featured: Living Meta-Analyses.** A prominent card, describing the pipeline
   in one or two sentences (consistent with the resume project bullet: agentic
   pipeline built with Claude Code and AI agents that gathers published
   research, extracts results, runs the meta-analysis and publishes it here;
   being written up for peer review). Pull live numbers from the research JSONs
   at build time the same way `src/pages/research/index.astro` does
   (`import.meta.glob` + `relationshipCounts` from `src/lib/research.ts`):
   studies, participants, pooled results, "Updated <stats_generated_at>", and the
   `status_note` (per the data contract). If there are several topics, show
   aggregate or per-topic cards — builder's call; link to `/research`.
3. **Selected work.** Cards for:
   - **HydroMax USA — HR Analyst Intern:** turnover & retention driver analysis
     in R and Python, presented to the HR director; automated evaluation
     workflow saving managers an estimated few hundred hours a year. Real, so a
     "hundreds of hours saved" metric may appear here.
   - **Predictive turnover model** — link to
     `/projects/organizational-analysis`, clearly labeled *simulated*.
   - **Agentic AI curriculum, BYU-Idaho** — Ian wrote lessons for BYU-Idaho's
     agentic AI courses, including the multi-agent lesson, tools and agentic
     frameworks; link to `/projects/agentic-ai`.
   - Optionally **HR data pipelines (BigQuery)** — link to
     `/projects/streamlining-data`, placed last.
4. **Skills.** Grouped in the required order (AI & agentic → analytics →
   BigQuery/warehousing). Content must not contradict the resume.
5. **Consulting practice.** Short section: "I also run New Leaf Analytics, a
   consulting practice helping organizations with turnover diagnostics, HR
   workflow automation and data infrastructure." Link to `/consulting`.
6. **Contact band.** Neutral wording that works for both hiring managers and
   clients (e.g. "Hiring for HR analytics or consulting? Or need help with your
   people data? Let's talk."). Replaces the current "30-minute discovery session"
   banner.

Remove from home: the 13% "recent client" metric, "About The Principal
Consultant", the services bento grid, "We build you automated systems…" copy.

### Consulting page (`src/pages/consulting.astro`) — new

The current home page's client pitch, moved here and cleaned up. This is the
link Ian sends to prospects, so it should stand on its own (a client landing here
needs no other page to understand the offer).

- Hero: the current headline ("Automate the Busywork. Empower Your People.")
  and pill, rebranded as "New Leaf Analytics — Ian Blad's consulting practice".
- Services bento grid (current home grid), links to `/services` for detail.
- A short "Who you'll work with" block: Ian, **Founder**, with headshot and a
  bio consistent with the resume (HR Analyst Intern at HydroMax; M.A./PhD
  student in I/O psychology at Seattle Pacific University). Link to `/about`
  and `/resume`.
- Metrics: "hundreds of management hours saved" attributed to Ian's HydroMax
  internship work. No 13% figure.
- Discovery-call CTA banner (current home banner) stays here.
- Own `<title>`/description/OG text aimed at clients (e.g. "New Leaf Analytics |
  HR Analytics & Workflow Automation Consulting").

### Services page (`src/pages/services.astro`) — claims cleanup only

- "New Leaf Consulting" → "New Leaf Analytics" throughout.
- "Proven Impact: Retention Analytics" (13% for "a recent client") → remove the
  13% claim; may be replaced with a pointer to the simulated case study without
  any figure.
- "Proven Impact: Automated Evaluations" ("for a client") → reframe as work
  Ian did as an HR Analyst Intern at HydroMax USA.
- Keep URL; nav marks "Consulting" active here.

### Resume page (`src/pages/resume.astro`) — rebuilt to match the PDF

Content must match the appendix **word for word** (the appendix already carries
Ian's two approved corrections), in the same section order:
header (name, tagline, contact line, LinkedIn, site link), summary, Skills,
Experience, Projects, Education. Keep the existing page shell and styling, the
download and print actions.

- Site link in the header shows `newleaf-analytics.com` (the PDF's
  `007ian.github.io/Ians_Work` is outdated; Ian will update his resume source).
- Contact details as on the PDF (Poulsbo, WA · ian@newleaf-analytics.com ·
  (469) 873-8496).
- Downloads: **replace the .docx with the PDF.** Copy
  `~/Desktop/Job Search Docs/Current Resume etc/Ian's Resume.pdf` (the 2026-12-01
  resume, md5 `3ee2475d17b9cef47c291e53023608c0`) to `public/Ian_Blad_Resume.pdf`,
  point the download button at it (label "Download PDF"), and delete
  `public/Ian_Blad_Resume.docx` (outdated). Keep the print action.
- Known, accepted differences between the downloadable PDF and the page until Ian
  regenerates his PDF: the site link, "[and pay]" vs "and pay", "MCP's" vs
  "MCPs". When Ian supplies a corrected PDF, it simply replaces the file.
- Existing link from the curriculum project to `/projects/agentic-ai` may stay.
- The `/resume` `<title>`/description must not say "HR Analyst at HydroMax"
  without "Intern".

### About page (`src/pages/about.astro`) — light edits

- "Principal Bio" eyebrow → "About Me" / similar; headshot alt "Principal
  Consultant" → "Ian Blad".
- "Schedule Consultation →" and "Let's Work Together" CTAs → neutral ("Get in
  touch"), with a secondary link to `/consulting`.
- Title: "About Ian Blad".
- Reading lists and personal narrative unchanged.

### Case study pages — consistency edits

- `projects/organizational-analysis.astro` line ~56: "This project highlights a
  consulting engagement for an early-stage technology company…" → make explicit
  that it is a hypothetical scenario with simulated data.
- `projects/index.astro`: page title → "Work | Ian Blad". The agentic-AI
  entry stays as is — Ian confirmed he wrote that lesson (plus lessons on tools,
  agentic frameworks and other parts), so it is not an overstatement. Consider
  adding a card for the Automated Meta-Analysis Framework linking to
  `/research` (builder's call).
- `streamlining-data.astro` and `agentic-ai.astro`: titles switch suffix from
  "— New Leaf Analytics" to "— Ian Blad"; content unchanged.

### Contact page (`src/pages/contact.astro`)

Make wording audience-neutral: serve both hiring inquiries and consulting
inquiries (e.g. two short prompts, or one neutral heading). Title "Contact |
Ian Blad". Keep the existing mailto mechanism.

### Site identity (`src/layouts/Layout.astro`, `src/components/Footer.astro`)

- Default `<title>`: "Ian Blad | I/O Psychology, HR Analytics & AI Workflows".
- Default description: based on the resume summary; must not lead with BigQuery.
- Page title suffixes across the site: "— Ian Blad" (except `/consulting` and
  `/services`, which may keep New Leaf branding).
- Footer: name "Ian Blad"; "Capabilities" list reordered to lead with AI /
  agentic workflows and analytics, BigQuery last, plus a "Consulting: New Leaf
  Analytics →" link; location "Poulsbo, WA" (matches resume); "Schedule Call"
  link → "Contact".
- OG image: keep the current preview image for now (a new personal preview
  image is a nice-to-have, builder's call).

## Decisions made by Ian

- Personal site, New Leaf as consulting practice.
- Option A (one site + `/consulting`).
- Target roles: HR analytics and consulting.
- HydroMax title is **HR Analyst Intern**.
- 13% turnover figure is simulated (removed from the site).
- Resume download: replace the .docx with the 2026-12-01 PDF.
- Resume text corrections: "[and pay]" → "and pay"; "MCP's" → "MCPs".
- Agentic-AI case study is accurate; leave its content unchanged.
- Skills emphasis: AI/agents/harnesses first, then Power BI/Excel/Python, then
  BigQuery.
- `/resume` matches the PDF exactly; BigQuery not added to the resume.

## Calls made by Claude (for Ian to check)

- Nav labels "Work" (for Case Studies) and "Consulting"; `/services` kept as a
  detail page under Consulting.
- Ian titled "Founder" on the consulting page.
- Site-wide email stays `ian@newleaf-analytics.com`; `/resume` shows
  `ian@newleaf-analytics.com` because it must match the PDF.
- Footer location changes to Poulsbo, WA.
- Client-result claims removed until Ian supplies real ones.
- Organizational-analysis case study reworded as hypothetical.
- `/Ian_Blad_Resume.docx` will stop resolving once deleted (accepted; unlikely
  to be linked externally).

## Left to the builder

- Exact copy within the constraints above.
- Layout details of each new section using existing design-system classes.
- Whether the home research feature shows aggregate or per-topic stats.
- Logo treatment in the navbar.

## Verification

- `npm run build` succeeds.
- Every internal link resolves (no 404s), including all pre-existing URLs.
- Grep `src/` for "Principal", "recent client", "New Leaf Consulting",
  "HR Analyst for", and "for a client" — no matches remain in claim contexts.
- `/resume` text diffed against the appendix: identical apart from the site link.
- `public/Ian_Blad_Resume.pdf` exists, matches the md5 above, and the download
  button links to it; no references to `Ian_Blad_Resume.docx` remain.
- No "13%" remains in `src/pages`.
- Home research feature shows `status_note` and the updated date.

## Appendix: resume text (source of truth, PDF dated 2026-12-01)

```
Ian Blad
I/O PSYCHOLOGY · HR ANALYTICS · AI WORKFLOWS
Poulsbo, WA · ian@newleaf-analytics.com · (469) 873-8496
linkedin.com/in/ianblad
007ian.github.io/Ians_Work   [display as newleaf-analytics.com]

I/O psychology graduate student and HR analyst who turns workforce data into clear analysis, dashboards and automated, AI-driven workflows.

SKILLS
Analytics & BI — Power BI, Excel, R, Python, SQL, statistical analysis
AI & Automation — Claude Code, Copilot, AI agents, agentic workflows
Tools — GitHub, Microsoft 365

EXPERIENCE
HR Analyst Intern · HydroMax USA — May 2025 – Aug 2025 · Flower Mound, TX
- Analyzed turnover and retention drivers, recruiter effectiveness and HR KPIs against industry benchmarks in R and Python; presented findings to the HR director
- Designed and automated an employee evaluation workflow, replacing a manual process and saving managers an estimated few hundred hours a year
- Handled confidential employee and pay data in line with company data-security practices

Data Science Programming TA · BYU-Idaho — Jan 2026 – Apr 2026 · Rexburg, ID
- Explained technical concepts to ~90 students across 3 sections of an intermediate data science course; gave code and analysis feedback

Full-Time Volunteer Leader · The Church of Jesus Christ of Latter-day Saints — Aug 2021 – Aug 2023 · Scotland / Ireland
- Trained and led teams of 8–30 in a cross-cultural setting; ran weekly trainings and presentations

PROJECTS
Automated Meta-Analysis Framework — Nov 2026 – Present
- Built an agentic pipeline with Claude Code and AI agents that gathers the published research on a topic, extracts results, runs the meta-analysis and publishes it to newleaf-analytics.com
- Writing the framework up as a research paper for peer review

Agentic AI Curriculum · BYU-Idaho — Jan 2026 – Apr 2026
- Helped develop curriculum for upcoming agentic AI courses, including designing the lessons on tools, MCPs and Agentic frameworks

EDUCATION
M.A. & PhD, Industrial-Organizational Psychology · Seattle Pacific University — Sept 2026 – Expected 2030
- Researching AI integration in the workplace and organizational behavior

B.S. Psychology (I/O Emphasis) · Brigham Young University–Idaho — 2021 – 2026
- Data Science minor and Statistics certificate; coursework in statistics, experimental design and data analysis, plus philosophy
```

Note: two corrections approved by Ian on 2026-12-01 are applied above
("[and pay]" → "and pay"; "MCP's" → "MCPs"). The PDF itself still carries the
originals.
