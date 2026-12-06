# Logos: architecture and design

Status: working first release. The command is `logos`; the repository launcher is `./logos`.

Logos is a personal workbench for understanding ideas through interaction. It contains 61 built-in explorations, Learn and Research shelves, full-content search, a concept map, durable checkpoints and reflections, and independently installable data collections. The architecture supports more subjects without forcing them into one lesson layout. See [platform workflows](platform.md) for authoring, recovery, collections, and compatibility, and [the learning library](learning-library.md) for the audited source collections.

## Boundaries

| Module | Responsibility |
| --- | --- |
| `crates/logos-core` | Workspace paths, manifest validation, prerequisite graph, SQLite records, public standalone exports |
| `crates/logos-server` | Loopback HTTP API and embedded web assets; no general filesystem serving |
| `crates/logos-cli` | Commands, workspace discovery, browser launch, service lifecycle |
| `web/src/components` | Shared presentation, math, feedback, identity |
| `web/src/pages` | Library, lesson host, saved practice |
| `web/src/lib` | API types, serialized autosaving, record loading, cached KaTeX |
| `web/src/lessons` | Explicit lazy renderer registry; subject-specific models, geometry, narratives, interactions |
| `lessons/` | Versioned JSON manifests describing the catalogue |

Rust uses clap, axum, Tokio, and bundled SQLite. The interface uses TypeScript, React, Vite, MDX, SVG, KaTeX, and lazy MathJax, with optional graph and 3D adapters. Lockfiles pin dependencies. Vite builds the browser application before Rust embeds it. Neither a JavaScript runtime nor network access is needed to run the compiled product or its data collections. React authoring uses Node and Vite.

A manifest and a renderer have different jobs. A manifest supplies identity, subject, objectives, prerequisites, outline, source attribution, and versioning. Its renderer controls the learning experience. Later lessons can use Canvas, audio, data analysis, or different layouts without changing storage or navigation. The registry loads lesson code on demand, and the library discovers subjects from actual metadata.

## A lesson’s shape

Keep a numerical or logical model independent of its diagram. Validate identities, domains, signs, units, and limiting behavior against independent references or calculations. A diagram is a view of the model, not its source of truth.

The derivative renderer separates:

- A typed mathematical model and checkpoint validator in `model.ts`.
- Authored experiment definitions, domains, legends, and predictions.
- Pure SVG geometry migrated from the verified standalone lesson.
- Static, cached mathematical explanations, independent of slider readouts.
- React controls, stage navigation, predictions, and convergence tables.

Moving a slider never replaces the explanation panel or its open details. KaTeX produces HTML and MathML with strict parsing and trusted commands disabled. Its fonts are bundled locally. Authored SVG and explanation markup come only from repository source; reflections render as text.

## Records and recovery

SQLite stores a versioned generic checkpoint, lesson version, exploration status, location, reflection, timestamp, and monotonically increasing revision per lesson. The shared host does not interpret a subject’s state.

The client debounces updates and serializes writes, retaining new edits that arrive during a request. The server compares the expected revision inside an immediate transaction. A second tab receives HTTP 409 instead of silently replacing someone’s work. The UI retains the unsaved draft and lets the learner explicitly discard it and load the saved version. Transport failures retain drafts for retry. Navigation flushes pending changes; closing with unsaved changes invokes the browser’s normal warning.

A checkpoint-version mismatch offers an authored migration where available, or an explicit restart while keeping the reflection. SQLite schema version 2 upgrades the original database transactionally and records recovery revisions. Newer unknown database schemas are refused. `logos backup` and `logos restore` round-trip current records and their retained history; restoration skips existing records unless replacement is explicit. `logos progress --json` remains available for the original current-record export. Ordinary study notes remain in the repository’s subject and journal folders.

“Explored” means that each picture’s prediction has been answered correctly and its limiting argument visited. It does not certify mastery. There are no scores, streaks, or time-based claims of competence.

## Local service and exports

The service binds only to `127.0.0.1`, chooses an available port by default, and accepts the exact printed Host and matching browser Origin. Cross-site requests are rejected. The server exposes its catalogue, progress API, and compiled public assets; workspace notes and SQLite files have no HTTP route. Requests and records have size limits. This is a single-user local application, not a multi-user hosted service.

`logos export` copies only the manifest’s explicitly listed standalone resources into a new directory. It rejects workspace escapes and resource symlinks and refuses to merge into existing output. The current standalone edition is the original HTML lesson, including vendored KaTeX; it has its own controls and no SQLite persistence. Exporting the React application is not implemented. Public lesson exports and private progress JSON are separate commands.

## Development and validation

Run `./scripts/build` to install locked web dependencies and compile the release binary. `./logos` launches it. All build caches and personal records are ignored by Git.

For frontend iteration, build once, run `~/.cache/logos/target/debug/logos --no-open --port 43120` after `cargo build` with the project-local Cargo environment, and run `npm --prefix web run dev` in another terminal. Open Vite’s printed loopback URL. Its development proxy forwards API requests to that backend; rebuild Rust when changing server code. Use `./scripts/check` to build the debug binary and run the usual checks first.

The checks include TypeScript, formatting, model identities and limits, checkpoint recovery and migration, backup restoration, staged pack updates, concept dependencies, revision conflicts, and loopback API boundaries. Browser journeys use independent marked workspaces, databases, and browser processes under `outputs/`. Each calculus lesson has a separate case; common UI has desktop/mobile visual baselines. Personal records are never test fixtures. The original standalone lesson’s 184 finite-change checks remain in place.

The next architectural test should be a genuinely different lesson: for example, force and motion or probabilistic inference. Build that complete experience before inventing a universal exercise framework. Preserve the central cycle: make a prediction, manipulate a model, explain the result, and connect it to a formal account.

## Shipped visual learning components

`web/src/components/learning/` contains the shared workbenches and their pure numerical models. Components load lazily at ordinary lesson routes, selected by the explicit `catalogue.ts` mapping. New `interactive` manifests use the same lesson host, sources, prerequisite graph, search, reflections, and backup/recovery APIs as earlier lessons. Shared components do not import the prototype directory.

Checkpoint version 1 adds an optional `learning` namespace with a versioned set of known activity inputs, an active activity, and optional answers. Restore functions validate enums, finite ranges, vectors, and bounded arrays. Each activity saves through the existing serialized `ProgressSession`; original renderers replacing their own state preserve this namespace. New activities preserve the original renderer state and reflection. Existing checkpoint versions and lesson IDs retain their meaning.

Normal lessons open in the wide reading layout with a library toggle. Data-driven readings pair prose and equations with their working model. Responsive SVG typography measures the displayed width rather than shrinking mathematical labels with a fixed viewBox. The full 3D dependency loads only for a spatial activity.

The directed narration system, branching notebook, and authoring studio are not shipped. The production build eliminates the development-only Design Lab import. Previously shared review URLs redirect to their corresponding lessons; excluded study URLs return to the library.
