// Shared display rules for pipeline-generated research JSON (src/data/research/*.json).
// The JSON itself is never edited; filtering happens here at render time.

const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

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
