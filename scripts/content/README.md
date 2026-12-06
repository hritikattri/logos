# Content generators — historical provenance, NOT the source of truth

These two scripts generated the first draft of the 43 `renderer: "document"` lessons under
`lessons/`. They are tracked here for provenance only.

**Do not run them to rebuild lesson content. They are stale and running them destroys work.**

They previously lived in `outputs/`, which is excluded by the `**/outputs/` rule in
`.gitignore` — so the only copy of ~170 KB of hand-authored lesson prose was untracked and
one `rm -rf outputs/` from gone. That is why they were moved here.

## Why they must not be re-run

Measured on 2026-12-06: running both scripts against the then-current `lessons/` tree
produced **86 changed files, 900 insertions, 6,940 deletions**. The committed JSON has been
hand-improved substantially since generation; the generators would revert all of it.
Representative losses in `lessons/de-fourier-series/lesson.json`:

| Field | Committed (keep) | Generator output (worse) |
|---|---|---|
| `title` | "But what is a Fourier series? From heat flow to drawing with circles" | "Fourier series: build a shape from oscillations" |
| `prerequisites` | `de-heat-equation`, `integration` | `de-heat-equation` only |
| `preparation` | "Add sine waves and integrate over a period" | boilerplate: "Read each symbol when it is introduced…" |
| `series.id` | `three-blue-one-brown-differential-equations` | `3b1b-differential-equations` |

One `content.json` alone shrank by 212 lines.

**The committed JSON under `lessons/` is the source of truth.** Edit it directly.

A guard at the top of each script aborts unless `LOGOS_ALLOW_STALE_REGEN=1` is set. The
guard exists to stop an accident, not because regeneration is a supported workflow.

## Inputs

- `source-audit/inventory.json` — the 3Blue1Brown lesson catalogue (topic, slug, title,
  video id, credits, url). Hand-curated; keep.
- `source-audit/<videoId>.json` — YouTube metadata; the article generator reads
  `['videoDetails']`. Eight files.

Large scrape artifacts (`captions-tree.json`, `site-tree.json`, the `*-mirror.html`
pages) were deliberately left in the ignored `outputs/source-audit/` tree — nothing
references them.

## Where this is going

Per the current plan, the `content.json` schema is being retired in favour of the
component model already proven by `web/src/lessons/dirac-antimatter/chapters/*.mdx` and
`web/src/components/reading/` — `Section` / `Explanation` / `Equation` / `Symbols` /
`MoreMath` / `WorkedExample`. The fixed 6-section / 3-paragraph / 3-equation container
these generators emit is the direct cause of the amputated derivations and the 148-of-198
duplicated equation explanations in the current content.

When a lesson is ported, it leaves `lessons/<id>/content.json` behind entirely.
