# New Leaf Analytics — Portfolio & Research Platform

Official web portfolio and research dissemination platform for **New Leaf Analytics**, owned by **Ian Blad** (Industrial-Organizational Intelligence & Workforce Analytics).

🌐 **Live Website:** [https://newleaf-analytics.com](https://newleaf-analytics.com)

---

## 🚀 Overview

New Leaf Analytics helps organizations translate people data into operational business strategy. This repository hosts the high-performance Astro website showcasing:

- **Predictive Turnover & Retention Diagnostics:** Statistical modeling and early warning systems for workforce retention.
- **Enterprise HR Data Engineering:** Automated Google BigQuery ETL pipelines consolidating disparate HRIS, ATS, and survey data into single sources of truth.
- **Agentic AI & Multi-Agent Architectures:** Scalable AI systems engineering and hands-on curriculum development (DS 295R Agent Engineering).
- **Automated Meta-Analytic Research:** Live empirical research data drops powered by an automated R/Python meta-analysis extraction and pooling pipeline.

---

## 🛠️ Tech Stack & Architecture

- **Framework:** [Astro](https://astro.build/) (SSR/SSG, fast component islands)
- **Styling:** [Tailwind CSS](https://tailwindcss.com/) with custom glassmorphism design system
- **Typography:** Inter & JetBrains Mono
- **Deployment:** GitHub Pages via GitHub Actions (`.github/workflows/deploy.yml`) with automated builds on push to `main`
- **Data Integration:** Automated JSON data contracts with external R/Python meta-analysis pipelines (`WEBSITE_DATA_CONTRACT.md`)

---

## 📁 Project Structure

```
├── src/
│   ├── pages/               # Astro routes (Home, Services, Case Studies, About, Resume, Contact)
│   │   └── projects/        # Detailed case studies
│   ├── layouts/             # Master layout with SEO & Open Graph meta
│   ├── components/          # Reusable UI components (Navbar, Footer)
│   ├── styles/              # Global Tailwind base & glassmorphic utility classes
│   └── data/research/       # Auto-generated meta-analysis data drops (e.g., topology.json)
├── public/                  # Static assets (CNAME, favicons, resume docx, social previews)
├── astro.config.mjs         # Astro configuration & domain settings
├── tailwind.config.mjs      # Brand colors (emerald & ink palette) & typography
└── WEBSITE_DATA_CONTRACT.md # Schema contract for research pipeline payloads
```

---

## 💻 Local Development

### Prerequisites
- Node.js 22 LTS
- npm

### Setup & Commands
```bash
# Install dependencies
npm install

# Start local development server (http://localhost:4321)
npm run dev

# Build production bundle (outputs to dist/)
npm run build

# Preview production build locally
npm run preview
```

---

## 📄 License

This project is licensed under the terms described in [LICENSE](LICENSE).
