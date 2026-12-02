#!/usr/bin/env node
// Verifies the built site (dist/) against the personal-site repositioning spec:
// docs/superpowers/specs/2026-12-01-personal-site-repositioning-design.md
// Usage: npm run build && node scripts/verify-site.mjs

import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
// VERIFY_DIST lets the checks run against a copy of dist/ (e.g. to mutation-test this script).
const DIST = process.env.VERIFY_DIST ?? join(ROOT, 'dist');

const FORBIDDEN = [
  'Principal', 'recent client', 'New Leaf Consulting', 'HR Analyst for', 'for a client',
  '13%', 'Ian_Blad_Resume.docx', 'consulting engagement', '[and pay]', "MCP's", '007ian.github.io',
  // Personal address kept off the site so scrapers can't harvest it; ian@newleaf-analytics.com is public.
  'ianblad@gmail',
];

const REQUIRED_PAGES = [
  '/', '/consulting', '/services', '/projects', '/projects/agentic-ai',
  '/projects/organizational-analysis', '/projects/streamlining-data',
  '/research', '/about', '/contact', '/resume',
];

const NAV = ['Home', 'Research', 'Work', 'Resume', 'About', 'Consulting'];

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

const RESUME_PDF_MD5 = '3ee2475d17b9cef47c291e53023608c0';

// ---------- helpers ----------

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });

const htmlFiles = () => (existsSync(DIST) ? walk(DIST).filter((f) => f.endsWith('.html')) : []);

const routeFile = (route) => (route === '/' ? join(DIST, 'index.html') : join(DIST, route.replace(/^\//, ''), 'index.html'));

const decode = (s) =>
  s
    .replace(/&nbsp;/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&amp;/g, '&');

export const toText = (html) =>
  decode(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' '),
  )
    .replace(/\s+/g, ' ')
    .trim();

// Page content lives in <main>; nav and footer are excluded so they cannot satisfy page checks.
const mainOf = (html) => html.match(/<main\b[\s\S]*?<\/main>/i)?.[0] ?? '';

export const page = (route) => {
  const f = routeFile(route);
  if (!existsSync(f)) return null;
  const full = readFileSync(f, 'utf8');
  const html = mainOf(full);
  return { full, html, text: toText(html) };
};

// Same selection as src/lib/research.ts loadTopics(): newest schema-1 topic first.
const loadTopics = () => {
  const dir = join(ROOT, 'src/data/research');
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((n) => n.endsWith('.json'))
    .map((n) => {
      try {
        return JSON.parse(readFileSync(join(dir, n), 'utf8'));
      } catch {
        return null;
      }
    })
    .filter((d) => d && d.schema_version === 1 && d.topic)
    .sort((a, b) => String(b.stats_generated_at ?? '').localeCompare(String(a.stats_generated_at ?? '')));
};

// Every occurrence of `needle` in `text` must have `near` within `before` chars before / `after` chars after it.
const proximity = (text, needle, near, before, after) => {
  const out = [];
  for (const m of text.matchAll(needle)) {
    const win = text.slice(Math.max(0, m.index - before), m.index + m[0].length + after);
    if (!win.includes(near)) out.push(text.slice(Math.max(0, m.index - 60), m.index + m[0].length + 60));
  }
  return out;
};

const needText = (route, strings) => {
  const p = page(route);
  if (!p) return [`${route}: page missing`];
  return strings.filter((s) => !p.text.includes(s)).map((s) => `${route}: missing text "${s}"`);
};

const needHtml = (route, strings) => {
  const p = page(route);
  if (!p) return [`${route}: page missing`];
  return strings.filter((s) => !p.html.includes(s)).map((s) => `${route}: missing markup ${s}`);
};

const rel = (f) => relative(DIST, f).split(sep).join('/');

// ---------- checks ----------

const checks = [
  {
    name: 'forbidden-strings',
    run: () =>
      htmlFiles().flatMap((f) => {
        const html = readFileSync(f, 'utf8');
        const inResearch = rel(f).startsWith('research/');
        return FORBIDDEN.filter((s) => !(s === '13%' && inResearch))
          .filter((s) => html.includes(s))
          .map((s) => `${rel(f)}: contains forbidden "${s}"`);
      }),
  },
  {
    name: 'required-pages',
    run: () => REQUIRED_PAGES.filter((r) => !existsSync(routeFile(r))).map((r) => `${r}: page missing`),
  },
  {
    name: 'internal-links',
    run: () => {
      const out = [];
      for (const f of htmlFiles()) {
        const html = readFileSync(f, 'utf8');
        for (const m of html.matchAll(/(?:href|src)="(\/(?!\/)[^"]*)"/g)) {
          let target = m[1].split('#')[0].split('?')[0];
          try {
            target = decodeURIComponent(target);
          } catch {
            /* keep raw path if it is not valid percent-encoding */
          }
          if (!target) continue;
          const p = join(DIST, target);
          const ok =
            (existsSync(p) && statSync(p).isFile()) ||
            existsSync(join(p, 'index.html')) ||
            existsSync(`${p.replace(/\/$/, '')}.html`);
          if (!ok) out.push(`${rel(f)}: broken link ${m[1]}`);
        }
      }
      return [...new Set(out)];
    },
  },
  {
    name: 'nav-order',
    run: () => {
      const p = page('/');
      if (!p) return ['/: page missing'];
      const header = p.full.match(/<header[\s\S]*?<\/header>/i)?.[0] ?? '';
      const labels = [...header.matchAll(/<a\b[^>]*>([\s\S]*?)<\/a>/gi)]
        .map((m) => toText(m[1]))
        .filter((t) => NAV.includes(t));
      const expected = [...NAV, ...NAV];
      return labels.join('|') === expected.join('|')
        ? []
        : [`header nav labels were [${labels.join(', ')}], expected [${expected.join(', ')}]`];
    },
  },
  {
    name: 'titles',
    run: () => {
      const out = [];
      const home = page('/');
      const homeTitle = home?.full.match(/<title>([\s\S]*?)<\/title>/i)?.[1] ?? '';
      if (!decode(homeTitle).includes('Ian Blad')) out.push(`/: title "${homeTitle}" lacks "Ian Blad"`);
      for (const f of htmlFiles()) {
        const r = rel(f);
        if (r.startsWith('consulting/') || r.startsWith('services/')) continue;
        const t = decode(readFileSync(f, 'utf8').match(/<title>([\s\S]*?)<\/title>/i)?.[1] ?? '');
        if (t.includes('New Leaf Analytics')) out.push(`${r}: title "${t}" still branded New Leaf Analytics`);
      }
      return out;
    },
  },
  {
    name: 'home',
    run: () => {
      const statusNote = loadTopics()[0]?.status_note ?? null;
      const text = [
        'I/O Psychology · HR Analytics · AI Workflows', 'Living Meta-Analyses', 'HR Analyst Intern',
        'New Leaf Analytics', 'Updated ',
        ...(statusNote ? [String(statusNote).replace(/\s+/g, ' ').trim()] : []),
      ];
      return [
        ...needText('/', text),
        ...needHtml('/', ['href="/consulting"', 'href="/research"', 'href="/resume"']),
      ];
    },
  },
  {
    name: 'consulting',
    run: () => [
      ...needText('/consulting', ['Automate the Busywork', 'New Leaf Analytics', 'Founder', 'HR Analyst Intern', 'Seattle Pacific University']),
      ...needHtml('/consulting', ['href="/contact"', 'href="/services"']),
    ],
  },
  {
    name: 'resume',
    run: () => [
      ...needText('/resume', [...RESUME_LINES, 'newleaf-analytics.com']),
      ...needHtml('/resume', ['href="/Ian_Blad_Resume.pdf"']),
    ],
  },
  {
    name: 'hydromax-intern',
    run: () =>
      REQUIRED_PAGES.flatMap((r) => {
        const p = page(r);
        if (!p) return [];
        return proximity(p.text, /HydroMax/g, 'Intern', 40, 0).map((ctx) => `${r}: HydroMax without "Intern": …${ctx}…`);
      }),
  },
  {
    name: 'hours-claims',
    run: () =>
      REQUIRED_PAGES.flatMap((r) => {
        const p = page(r);
        if (!p) return [];
        return proximity(p.text, /hundreds of (management )?hours|few hundred hours|hours saved|hours in management time/gi, 'HydroMax', 400, 400)
          .map((ctx) => `${r}: hours-saved claim not credited to HydroMax: …${ctx}…`);
      }),
  },
  {
    name: 'og-site-name',
    run: () =>
      htmlFiles()
        .filter((f) => !/<meta property="og:site_name" content="Ian Blad"/.test(readFileSync(f, 'utf8')))
        .map((f) => `${rel(f)}: og:site_name is not "Ian Blad"`),
  },
  {
    name: 'home-skills-order',
    run: () => {
      const p = page('/');
      if (!p) return ['/: page missing'];
      const big = p.text.lastIndexOf('Google BigQuery');
      const others = ['Claude Code', 'Power BI', 'Excel', 'GitHub', 'Microsoft 365'].map((s) => [s, p.text.lastIndexOf(s)]);
      return big < 0
        ? ['/: "Google BigQuery" missing from skills']
        : others.filter(([, i]) => i > big).map(([s]) => `/: skill "${s}" listed after Google BigQuery`);
    },
  },
  {
    name: 'case-study-order',
    run: () => {
      const p = page('/projects');
      if (!p) return ['/projects: page missing'];
      const order = ['agentic-ai', 'organizational-analysis', 'streamlining-data'];
      const idx = order.map((slug) => p.html.indexOf(`href="/projects/${slug}"`));
      if (idx.some((i) => i < 0)) return [`/projects: missing a case study link (${order.join(', ')})`];
      return idx.every((v, i) => i === 0 || v > idx[i - 1]) ? [] : [`/projects: case studies not in order ${order.join(' → ')}`];
    },
  },
  {
    name: 'agentic-lesson',
    run: () => [
      // Intro box framing the sample.
      ...needText('/projects/agentic-ai', ['DS 295R', 'tools, MCPs']),
      // Sections and code from the original lesson (Agentic_AI_Course/agentic_ai.qmd).
      ...needText('/projects/agentic-ai', [
        'Preparation', 'Discussion', 'Key Insight', 'Why This CANNOT Be One Agent',
        'Step 1', 'Step 2', 'Step 3', 'Step 4', 'read_student_files', 'What Just Happened?',
        'Make This Multi-Agent Better', 'At least 3 agents', 'search_web', 'Key Takeaways',
      ]),
    ],
  },
  {
    name: 'resume-pdf',
    run: () => {
      const f = join(ROOT, 'public/Ian_Blad_Resume.pdf');
      if (!existsSync(f)) return ['public/Ian_Blad_Resume.pdf missing'];
      const md5 = createHash('md5').update(readFileSync(f)).digest('hex');
      return md5 === RESUME_PDF_MD5 ? [] : [`public/Ian_Blad_Resume.pdf md5 ${md5} != ${RESUME_PDF_MD5}`];
    },
  },
];

// ---------- run ----------

if (!existsSync(DIST)) {
  console.error('dist/ not found — run `npm run build` first.');
  process.exit(1);
}

let failures = 0;
for (const c of checks) {
  const msgs = c.run();
  if (msgs.length) {
    failures += msgs.length;
    console.log(`✗ ${c.name} (${msgs.length})`);
    for (const m of msgs) console.log(`    ${m}`);
  } else {
    console.log(`✓ ${c.name}`);
  }
}

if (failures) {
  console.log(`\n${failures} failure(s)`);
  process.exit(1);
}
console.log('\nALL CHECKS PASSED');
