#!/usr/bin/env node
// Verifies the built site (dist/) against the personal-site repositioning spec:
// docs/superpowers/specs/2026-12-01-personal-site-repositioning-design.md
// Usage: npm run build && node scripts/verify-site.mjs

import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { createHash } from 'node:crypto';

const ROOT = new URL('..', import.meta.url).pathname;
const DIST = join(ROOT, 'dist');

const FORBIDDEN = [
  'Principal', 'recent client', 'New Leaf Consulting', 'HR Analyst for', 'for a client',
  '13%', 'Ian_Blad_Resume.docx', 'consulting engagement', '[and pay]', "MCP's", '007ian.github.io',
];

const REQUIRED_PAGES = [
  '/', '/consulting', '/services', '/projects', '/projects/agentic-ai',
  '/projects/organizational-analysis', '/projects/streamlining-data',
  '/research', '/about', '/contact', '/resume',
];

const NAV = ['Home', 'Research', 'Work', 'Resume', 'About', 'Consulting'];

const RESUME_LINES = [
  'Ian Blad', 'I/O Psychology · HR Analytics · AI Workflows',
  'Poulsbo, WA', 'ianblad@gmail.com', '(469) 873-8496', 'linkedin.com/in/ianblad',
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

export const page = (route) => {
  const f = routeFile(route);
  if (!existsSync(f)) return null;
  const html = readFileSync(f, 'utf8');
  return { html, text: toText(html) };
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
          const target = decodeURIComponent(m[1].split('#')[0].split('?')[0]);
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
      const header = p.html.match(/<header[\s\S]*?<\/header>/i)?.[0] ?? '';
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
      const homeTitle = home?.html.match(/<title>([\s\S]*?)<\/title>/i)?.[1] ?? '';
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
      let statusNote = null;
      try {
        statusNote = JSON.parse(readFileSync(join(ROOT, 'src/data/research/topology.json'), 'utf8')).status_note ?? null;
      } catch {
        /* no research data: skip the status_note assertion */
      }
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
