# Logos: architecture and design

Status: working first release. The command is `logos`; the repository launcher is `./logos`.

Logos is a personal workbench for understanding ideas through interaction. The first release has one complete exploration, five geometric derivative experiments, a searchable library, saved checkpoints, and reflections. The architecture supports more subjects without forcing them into the first lesson’s layout.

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

Rust uses clap, axum, Tokio, and bundled SQLite. The interface uses TypeScript, React, Vite, SVG, and KaTeX. Lockfiles pin dependencies. Vite builds the browser application before Rust embeds it. The server build script tracks changes to the built assets. Neither a JavaScript runtime nor network access is needed when using the compiled product.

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

A checkpoint-version mismatch offers an explicit restart while keeping the reflection. There is no automatic semantic migration yet. SQLite schema version 1 is initialized transactionally; newer database versions are refused. `logos progress --json` provides a portable record of current checkpoints and reflections. There is no history or JSON import command yet; ordinary study notes remain in the repository’s subject and journal folders.

“Explored” means that each picture’s prediction has been answered correctly and its limiting argument visited. It does not certify mastery. There are no scores, streaks, or time-based claims of competence.

## Local service and exports

The service binds only to `127.0.0.1`, chooses an available port by default, and accepts the exact printed Host and matching browser Origin. Cross-site requests are rejected. The server exposes its catalogue, progress API, and compiled public assets; workspace notes and SQLite files have no HTTP route. Requests and records have size limits. This is a single-user local application, not a multi-user hosted service.

`logos export` copies only the manifest’s explicitly listed standalone resources into a new directory. It rejects workspace escapes and resource symlinks and refuses to merge into existing output. The current standalone edition is the original HTML lesson, including vendored KaTeX; it has its own controls and no SQLite persistence. Exporting the React application is not implemented. Public lesson exports and private progress JSON are separate commands.

## Development and validation

Run `./scripts/build` to install locked web dependencies and compile the release binary. `./logos` launches it. All build caches and personal records are ignored by Git.

For frontend iteration, build once, run `.build/target/debug/logos --no-open --port 43120` after `cargo build` with the project-local Cargo environment, and run `npm --prefix web run dev` in another terminal. Open Vite’s printed loopback URL. Its development proxy forwards API requests to that backend; rebuild Rust when changing server code. Use `./scripts/check` to build the debug binary and run the usual checks first.

The checks include TypeScript, formatting, model identities and limits, checkpoint recovery, overlapping saves, manifest errors, prerequisite cycles, exports, SQLite durability, revision conflicts, and loopback API boundaries. Browser checks exercise actual controls, reload recovery, reflections, responsive widths, reduced motion, open explanation panels, and simultaneous tabs. They use a generated workspace under `outputs/`, never the learner’s records. The original standalone lesson’s 184 finite-change checks remain in place.

The next architectural test should be a genuinely different lesson: for example, force and motion or probabilistic inference. Build that complete experience before inventing a universal exercise framework. Preserve the central cycle: make a prediction, manipulate a model, explain the result, and connect it to a formal account.
