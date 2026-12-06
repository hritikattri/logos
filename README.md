# Logos

A lifelong study of mathematics, physics, and the questions surrounding existence.

The ambition is to develop enough understanding to form, test, and revise informed views about reality, and perhaps eventually contribute to a specific research problem. The intended horizon is 30–40 years. The immediate task is one honest study session.

## Start

Open [START_HERE.md](START_HERE.md). It contains the first month's plan and a suggested weekly rhythm. Use [ROADMAP.md](ROADMAP.md) for direction, with progress determined by understanding rather than dates.

## Open the learning lab

```bash
./logos
```

The Rust CLI opens a local, offline learning app in your browser. Explore five basic derivative rules through geometry, then build the sum, product, and chain rules in **Visualizing the chain rule and product rule**. Discover exponential rates, Euler’s number, and logarithms in **What's so special about Euler's number e?**. All explorations include LaTeX typesetting, predictions, saved experiments, and personal reflections. Search the library, use Focus to widen the workbench, and find saved work in **Your practice**.

The library contains **61 explorations**: thirteen calculus lessons, three ordered 3Blue1Brown courses (16 linear algebra, 10 differential equations, and 9 probability lessons), and nine video-led research explorations. The rollout adds local linearity, partial derivatives, pendulum models, and harmonic waves. Choose a topic card to browse a course; **Before you begin** links to its foundations. See the [calculus collection](docs/calculus-collection.md) and [source-led learning library](docs/learning-library.md) for coverage, source references, and experiment descriptions.

On a fresh checkout, install Rust 1.85+ and Node.js 22.12+ (Node 24 LTS recommended), then build once:

```bash
./scripts/build
./logos
```

After building, Node.js is unnecessary for running the app. The executable contains the web interface and math fonts; lesson manifests remain editable workspace files.

```bash
./logos list
./logos open geometric-derivatives
./logos open combining-functions
./logos open eulers-number
./logos resume
./logos check
./logos review dyson-coverage   # local editorial report in your browser
./logos export geometric-derivatives --output outputs/derivatives-share
./logos progress --json > outputs/personal-progress.json
```

The export is the original standalone HTML lesson edition; it excludes your records. The progress JSON contains your reflections and checkpoints. Keep that backup private. Use a new export directory; its parent must already exist.

`--no-open` prints the local address without launching a browser; `--port 0` selects an available port. Stop the local server with Ctrl+C. The launcher uses this repository as its workspace; the Rust binary also supports `--root PATH` and `LOGOS_ROOT`.

Personal records live in `.logos/progress.sqlite3` and are ignored by Git. Build output and caches live outside the checkout, under `${XDG_CACHE_HOME:-~/.cache}/logos` — override with `LOGOS_CACHE_DIR`. No telemetry, login, or runtime Internet connection is required. The [standalone lesson](mathematics/calculus/geometric-derivatives/index.html) still opens directly from disk.

See [architecture and design](docs/product-direction.md), [the visualization toolkit](docs/visualization-toolkit.md), and [adding a lesson](docs/adding-a-lesson.md). Run `./scripts/check` for source, model, storage, and API checks; `./scripts/check --browser` also exercises the product in Chromium (install it first with `cd web && npx playwright install chromium`).

## Repository map

Search now includes explanations, equations, concepts, sources, and your saved reflections. **Concepts** links ideas across subjects; **Workspace data** downloads and restores private backups. Earlier saved revisions can be recovered from each lesson.

Authors can scaffold a lesson with `./logos new`, preview it with `./logos preview`, and distribute compatible data collections through `./logos pack`. Custom interactions retain the React and diagram framework. See [authoring and platform workflows](docs/platform.md) for commands, versioning, and the installable example collection.

```text
Logos/
├── crates/            Rust core, local server, and logos CLI
├── web/               Modular React interface and lesson renderers
├── lessons/           Versioned, searchable lesson manifests
├── docs/              Architecture and authoring guide
├── START_HERE.md       First sessions and a sustainable routine
├── ROADMAP.md          Learning stages and readiness checkpoints
├── mathematics/        Concepts, derivations, and mathematical notes
├── physics/            Mechanics through advanced physics
├── astronomy/          Observations, cosmology, and data investigations
├── philosophy/         Arguments, definitions, and competing positions
├── problems/           Original attempts, corrections, and retries
├── simulations/        Models, code, validation, and interpretation
├── papers/             Research reading notes and reproductions
├── questions/          Questions worth keeping and revisiting
├── worldview/         Dated records of beliefs and uncertainty
├── journal/           Brief session records and periodic reviews
├── resources/         A small source list and prerequisite diagnostic
└── templates/         Reusable starting points
```

Keep folders broad until actual work warrants subfolders. Name topic notes descriptively, such as `mathematics/functions.md`; date journal entries and worldview snapshots as `YYYY-MM-DD.md`. Prefer relative links within the repository.

## Working habits

- Attempt problems before reading solutions. Keep wrong attempts and explain the correction.
- Separate established results, assumptions, interpretations, and personal speculation.
- Record sources with chapter, section, or problem number so claims can be checked.
- Use AI for explanation, feedback, and criticism. Check consequential claims against sources and independent calculations.
- Make simulation predictions before running code; check units, known solutions, and numerical convergence.
- Revisit old problems without notes. Familiarity with an explanation is different from being able to reconstruct it.
- Keep a little room for curiosity alongside the main course of study.

Plain Markdown and ordinary source files are the default. Add tools when a real task needs them. Store links and reading notes for books and papers; keep redistribution permissions in mind before adding source documents.

This repository begins locally. Add an off-device backup and decide whether any future remote should be private before pushing personal reflections.

The library now has separate **Learn** and **Research** shelves, with subjects and topics generated from the catalog. Research begins with a twelve-chapter, video-led exploration of **Dirac and the discovery of antimatter**: `./logos open dirac-antimatter`. See [Research explorations](docs/research-explorations.md) for its scope and the collection model.

### Visual learning rollout

Open lessons through the normal library. Geometric derivatives now includes a scrubbed area derivation and optional derivative sketching. Combining functions opens with linked area/equation terms; its adding and composing experiments remain available. The cross-product lessons include orbitable 3D, parallel and perspective cameras, linked projections, and an inverse construction exercise. Limits and Taylor lessons link their original explanations to the new counterexamples and microscope.

The four new lessons are **Local linearity**, **Partial derivatives**, **Pendulums**, and **Harmonic waves**. Controls, camera presets, sketches, answers, and small CSV observations save in normal lesson checkpoints. Existing checkpoints and reflections remain available. The standard reading layout places mathematical models beside their explanations and keeps graph labels readable on phones.

Build with `./scripts/build` and launch `./logos`. The release application contains the learning features; developer prototype pages remain development-only.
