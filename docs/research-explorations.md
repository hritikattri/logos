# Learn and Research

Logos has two shelves. **Learn** contains foundations organized by subject and topic. **Research** contains guided explorations of videos and papers. Both shelves share search, saved practice, reflections, and the same versioned checkpoint storage. Filters are encoded in the URL so a reload keeps the selected subject and topic.

Open the library with `./logos`, select **Research**, then open **Dirac and the discovery of antimatter**. Direct access: `./logos open dirac-antimatter`.

## Content metadata

Manifests accept `collection: "learn" | "research"` and `format: "lesson" | "video" | "paper"`. Missing fields default to `learn` and `lesson`, preserving existing manifests, IDs, URLs, exports, and progress. Subjects and topics remain independent of these fields. New categories appear from manifest data; do not maintain a parallel hard-coded list of subjects in the UI.

The internal `/api/catalog` field remains `lessons` and content URLs remain `/lesson/:id` for compatibility. These are implementation names, not restrictions on content types. Research entries must describe their actual source format: a video exploration is not labelled as an original research paper.

## First exploration: Dirac and antimatter

The primary teaching source is the Veritasium video, not required original-paper reading. Its scientific agenda is developed with original examples, diagrams, prose, and exercises. No video script, images, or audio are bundled. Video and timestamp links open externally on demand; the models, mathematics, controls, and progress otherwise work offline.

The twelve chapters cover relativistic energy, wave operators, initial data and Klein–Gordon density, scalar linearization, noncommuting reflections, Gaussian uncertainty, Dirac matrices, free spinor modes, the historical sea, positron-track evidence, the reversed-line interpretation, and annihilation/asymmetry accounting. Dates provide historical orientation. The biography, advertisements, and personal anecdotes remain in the linked video.

Each chapter states units, assumptions, and what its model cannot establish. Important distinctions include total versus kinetic energy; negative frequency versus detected negative energy; signed charge density versus probability; anticommutation versus merely noncommuting; spin components versus particle species; free spin degeneracy versus atomic fine structure; historical sea versus modern vacuum; charge inference versus mass measurement; and pair removal versus a mechanism generating cosmic asymmetry.

`web/src/components/research/` supplies a reusable video-study workbench, plotting component, checkpoint validation, and study types. `web/src/lessons/dirac-antimatter/` owns the scientific content, pure numerical models, and chapter scenes. The reading view introduces vocabulary and symbols before each experiment, then continues with the explanation and a worked calculation. Formal derivations are optional disclosures. Answering a chapter check records that chapter as visited; all twelve checks must be correct for completion. It records exploration, not demonstrated mastery. Model reset changes controls while retaining the check and reading progress.

Run `./scripts/check` for code, math/typesetting, model, catalog, and API checks. `./scripts/check --browser` includes Learn/Research navigation, actual model interactions, chapter checks, persisted resume, mobile widths, and automated accessibility checks. Browser fixtures use generated records under `outputs/`; they do not use personal reflections.

The Dirac chapter copy lives in `chapters/*.mdx`, separate from controls, metadata in `readings.ts`, and numerical models. `Reading` places each document’s introduction, explanation, worked example, and conclusion around its experiment. Keep the explanatory prose at 18–19px or larger, define symbols beside their first equation, describe every plot axis before the learner uses it, and give a specific observation for each exercise. Avoid slogan headings and a glossary as a substitute for explaining a term where it appears. Editorial changes retain chapter IDs and saved controls.

Chapter 5 is the first reference implementation of the [visualization toolkit](visualization-toolkit.md). Its custom `Experiment` links draggable geometry, matrix rows, coordinates, and a pauseable timeline. Other chapters retain their individual scenes. An experiment can choose its layout without changing the reading host or checkpoint storage.
