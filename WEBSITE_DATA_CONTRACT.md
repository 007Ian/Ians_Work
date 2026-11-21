# Website Data Contract — `web_summary` JSON (schema_version 1)

The data handoff between the meta-analysis pipeline (this repo) and the New Leaf
website. The pipeline writes one file per topic, e.g. `topology.json`. The website
only reads it. If this shape changes in a way that breaks the website,
`schema_version` goes up.

- **Producer:** `analytics/publisher.py` (stage 7 of `run_meta_analysis.py`).
- **Local copy:** `analytics/web/<topic>.json`.
- **Website copy:** `src/data/research/<topic>.json` in the New Leaf site repo
  (`web_publish_repo` + `web_publish_path` in `config.yaml`). The publisher commits
  only that file and pushes to `main`; the GitHub Actions workflow then rebuilds
  the Astro site. The page should `import` the JSON at build time, and it must
  never be edited by hand on the website side (the next run overwrites it).
- **When it changes:** after each pipeline run whose R stage succeeded. If a
  check fails, the publisher writes nothing, so the website keeps the last good file.

## Rules for the frontend

1. **Display numbers exactly as given; never recompute them.** The pooled
   statistics come straight from R (metafor/psychmeta). Rounding them for display is fine.
2. **Always show `status_note`** (the proof-of-concept notice) and the
   "last updated" date from `stats_generated_at`.
3. **Any field may be `null`.** Show "—" or hide the element.
4. **Ignore unknown fields.** New fields may be added without a version bump.
5. Correlations are Pearson **r** (−1 to 1). Positive means more of the
   predictor goes with more of the outcome. Outcomes scored the other way round
   (e.g. task time) were already sign-flipped in R.

## Top level

| Field | Type | Meaning |
|---|---|---|
| `schema_version` | int | `1` |
| `status` | string | `"proof_of_concept"` |
| `status_note` | string | Disclaimer text to show on the page |
| `topic` / `topic_title` | string | e.g. `"topology"` / `"AI Topological Integration (In-, On-, Over-the-Loop)"` |
| `stats_generated_at` | ISO-8601 UTC | When R pooled the data. Use this as "last updated" |
| `published_at` | ISO-8601 UTC | When this file was written |
| `software` | object | `{R, metafor, psychmeta}` version strings |
| `totals` | object | Headline counts (below) |
| `designs` | array | Samples by study design (below) |
| `methods` | object | Plain-text method descriptions (strings, plus `minimum_k` object) |
| `warnings` | string[] | Pipeline-wide caveats (conversions, dropped rows) |
| `analyses` | array | One entry per predictor × outcome pair. Pooled ones first, then by k |
| `studies` | array | Every coded study, newest first |

## `totals`

| Field | Meaning |
|---|---|
| `papers_screened` | Full texts read by the extractor |
| `papers_ineligible` | Excluded (reviews, essays, no human participants…) |
| `studies_coded` / `samples_coded` / `effects_coded` | Included in the coded dataset |
| `participants_coded` | Sum of each coded sample's N (each sample counted once) |
| `studies_pooled` / `samples_pooled` / `effects_pooled` | Actually entered into R models |
| `effects_dropped` | Coded but unusable (e.g. no effect size) |
| `effects_quote_verified` | Effects whose numbers matched a verbatim quote from the paper |
| `analyses` / `analyses_pooled` | Total pairs / pairs with k ≥ 3 that were pooled |

## `designs[]`

`{design, label, samples}`. For example: `{"design": "lab_experiment", "label": "Lab experiment", "samples": 22}`.

## `analyses[]`

| Field | Meaning |
|---|---|
| `id` | `"<predictor>__<outcome>"` |
| `predictor`, `predictor_label` | e.g. `ai_autonomy_level`, "AI autonomy level" |
| `outcome`, `outcome_label` | e.g. `task_performance`, "Task performance" |
| `pooled` | `true` when a random-effects estimate exists (k ≥ 3 samples) |
| `k_studies`, `k_samples`, `k_effects`, `total_n` | Evidence base |
| `random_effects` | **Main result.** `{estimate_r, ci_lower, ci_upper, pi_lower, pi_upper, p, ci_level, pi_level}`, or `null` when not pooled. Use for forest plots |
| `bare_bones` | Hunter-Schmidt sample-size-weighted `{mean_r, ci_lower, ci_upper, cr_lower, cr_upper}` |
| `corrected` | Corrected for unreliability: `{mean_rho, ci_lower, ci_upper, cr_lower, cr_upper}` |
| `heterogeneity` | `{I2 (percent), tau, Q, Q_df, Q_p}` |
| `publication_bias` | `{egger_p, trim_fill_k0, trim_fill_estimate_r, note}`. Only tested when k ≥ 10; otherwise `note` explains why not |
| `moderators[]` | `{moderator, label, QM_p, levels: [{level, label, k, total_n, estimate_r, ci_lower, ci_upper}], note}` |
| `warnings` | string[] caveats for this analysis |

Suggested display: a forest plot of the pooled analyses (point = `estimate_r`,
bar = CI). The table lists k and N. Unpooled pairs go in a "not enough
studies yet" list.

## `studies[]`

`{study_id, title, first_author, authors, year, journal, doi, url, designs[],
topologies[], sample_sizes[], k_effects, predictors[], outcomes[]}`. `url` is
the DOI link. Category values in `predictors`/`outcomes` use the same ids as
`analyses`.

## Not included (on purpose)

Verbatim quotes, extraction notes, Zotero keys, local file paths, and
per-effect numbers (individual r values exist only inside R).
