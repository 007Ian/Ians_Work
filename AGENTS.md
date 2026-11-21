# AGENTS.md — Repository Instructions & Context Guidelines

> **Notice for AI Agents:** Read this file first. It summarizes the repository architecture, active tech stack, conventions, and strict rules to prevent wasting context tokens or modifying generated files.

---

## 1. Executive Summary & Brand Identity

- **Project:** Portfolio & Research Platform for **New Leaf Analytics**
- **Domain:** `https://newleaf-analytics.com` (GitHub Pages with custom CNAME)
- **Owner:** Ian Blad — Industrial-Organizational (I/O) Intelligence & Workforce Analytics
- **Core Focus:** Predictive turnover/retention diagnostics, HR workflow automation, Google BigQuery enterprise data pipelines, multi-agent AI research systems, and empirical meta-analytic research.

---

## 2. Architecture Map

```
Ians_Work/
├── src/                          # 🟢 ACTIVE SITE (Work here)
│   ├── pages/                    # Astro routes (index, services, projects, about, contact, resume)
│   │   └── projects/             # Case studies (agentic-ai, organizational-analysis, streamlining-data)
│   ├── layouts/Layout.astro      # Master layout (SEO meta, OG tags, ambient emerald glow, nav, footer)
│   ├── components/               # UI components (Navbar.astro, Footer.astro)
│   ├── styles/global.css         # Tailwind base/utilities, glassmorphism styles, Inter/JetBrains fonts
│   └── data/research/            # ⚠️ AUTO-GENERATED: Pipeline data drops (e.g., topology.json)
├── public/                       # Static assets (CNAME, favicons, resume docx, social previews)
├── astro.config.mjs              # Astro configuration (site: https://newleaf-analytics.com)
├── tailwind.config.mjs           # Tailwind theme (brand green palette, ink slate palette)
├── package.json                  # Scripts & dependencies (Astro, Tailwind)
├── WEBSITE_DATA_CONTRACT.md      # Schema contract for research pipeline JSONs
└── README.md                     # Platform overview & project documentation
```

*Note: All legacy Quarto files, templates, and pre-migration build outputs have been completely removed.*

---

## 3. Strict Rules for AI Agents (Token & Context Optimization)

1. **All site development lives exclusively in `src/` and `public/`:**
   - Do **NOT** look for or recreate Quarto configurations.
   - Do **NOT** read or index `dist/`, `node_modules/`, or build caches.

2. **Never read or edit research JSONs directly:**
   - Files under `src/data/research/*.json` (e.g., `topology.json`) are machine-generated statistical payloads from an external R/Python pipeline (`metafor`/`psychmeta`).
   - `topology.json` contains thousands of lines. **Never read it in full into context**—read small line ranges if inspecting fields, or refer to `WEBSITE_DATA_CONTRACT.md`.
   - **Never manually edit `src/data/research/*.json`**. Changes will be overwritten by automated pipeline commits.

3. **Adhere to `WEBSITE_DATA_CONTRACT.md`:**
   - Display pooled statistics exactly as provided (never recompute or recalculate).
   - Always display `status_note` and the `stats_generated_at` timestamp.
   - Safely handle null fields (`null` -> `"—"` or conditionally hide elements).
   - Positive Pearson $r$ indicates higher predictor = higher outcome (already sign-adjusted in R).

4. **URL & Navigation Routing Pattern:**
   - Always use the base-path helper in Astro pages and components:
     ```astro
     const base = import.meta.env.BASE_URL.replace(/\/$/, '');
     ```
   - Prepend `${base}` to internal links (e.g., `href={`${base}/projects`}`).

5. **Design System & Styling Conventions:**
   - **Color Palette:**
     - Primary brand: Emerald green scale (`brand-50` through `brand-950`, `bg-emerald-500`, `text-emerald-700`).
     - Neutrals: Ink/Slate dark tones (`text-slate-950`, `text-slate-700`, `ink-900`).
   - **Glassmorphic UI Classes (from `src/styles/global.css`):**
     - `.glass-card`: `bg-white/55 backdrop-blur-2xl border border-white/70 shadow-[0_8px_30px_rgba(0,0,0,0.04)]`
     - `.glass-card-subtle`: `bg-white/40 backdrop-blur-xl border border-white/60`
     - `.glass-nav`: Sticky navigation bar with subtle blur and bottom border.
   - **Typography:**
     - Sans: `Inter`
     - Mono: `JetBrains Mono`

---

## 4. Development & Build Commands

- **Package Manager:** `npm` (Node.js 22 LTS recommended)
- **Local Development Server:**
  ```bash
  npm run dev
  # Runs ASTRO_TELEMETRY_DISABLED=1 astro dev on http://localhost:4321
  ```
- **Production Build:**
  ```bash
  npm run build
  # Outputs production bundle to dist/
  ```
- **Preview Production Build:**
  ```bash
  npm run preview
  ```
- **Peer Dependencies Note:** `.npmrc` is configured with `legacy-peer-deps=true` to ensure clean CI builds on GitHub Actions.

---

## 5. Deployment Pipeline

- **Hosting Platform:** GitHub Pages
- **Custom Domain:** `newleaf-analytics.com` (configured in `public/CNAME` and `astro.config.mjs`)
- **CI/CD:** Automated deployment via GitHub Actions (`.github/workflows/deploy.yml`) on every push to `main` using `withastro/action@v3`.
