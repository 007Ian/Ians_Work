// Shared display rules for pipeline-generated research JSON (src/data/research/*.json).
// The JSON itself is never edited; filtering happens here at render time.

const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

const DASH = '—';

// All published research topics, newest stats first.
export const loadTopics = (): any[] => {
  const modules = import.meta.glob('../data/research/*.json', { eager: true });
  return Object.values(modules)
    .map((m: any) => m.default ?? m)
    .filter((d: any) => d && d.schema_version === 1 && d.topic)
    .sort((a: any, b: any) => String(b.stats_generated_at ?? '').localeCompare(String(a.stats_generated_at ?? '')));
};

export const fmtInt = (v: unknown): string => (isNum(v) ? v.toLocaleString('en-US') : DASH);

export const fmtDate = (iso: unknown): string => {
  if (typeof iso !== 'string') return DASH;
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? DASH
    : d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
};

// "Other" is a catch-all bucket of unlike constructs, so any relationship
// involving it is not a meaningful single effect and is hidden from the site.
export const isHiddenAnalysis = (a: any): boolean => a?.predictor === 'other' || a?.outcome === 'other';

export const visibleAnalyses = (data: any): any[] =>
  (Array.isArray(data?.analyses) ? data.analyses : []).filter((a: any) => !isHiddenAnalysis(a));

export const isPooledAnalysis = (a: any): boolean =>
  Boolean(a?.pooled && a.random_effects && isNum(a.random_effects.estimate_r));

// Relationship counts matching what the page actually shows (excludes hidden analyses).
export const relationshipCounts = (data: any) => {
  const shown = visibleAnalyses(data);
  return { examined: shown.length, pooled: shown.filter(isPooledAnalysis).length };
};
