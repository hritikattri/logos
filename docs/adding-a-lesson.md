# Adding an exploration

Start with one insight the learner should be able to reconstruct. Design an action that reveals it before expanding the catalogue or shared infrastructure.

## 1. Describe it

Start with `./logos new <stable-id> --title "Title" --subject "Subject" --topic "Topic"`. This creates a validated data lesson package with a manifest, content document, and authoring notes. `./logos preview <stable-id>` reloads data edits live. Add `--interactive` to both commands when scaffolding and previewing custom React interactions. See [platform workflows](platform.md) for collections, migrations, and examples.

The metadata lives in `lessons/<stable-id>/lesson.json`. IDs are lowercase ASCII letters, digits, and hyphens, beginning with a letter. Nested subject folders are also supported; the ID, not the directory, identifies a lesson.

Required metadata includes `schema_version` (currently 1), `id`, `version`, `checkpoint_version`, `renderer`, title, subtitle, description, subject, topic, tags, objectives, prerequisites, preparation, outline, and suggested minutes. Outline entries have unique IDs and titles. Prerequisites reference actual lesson IDs; `logos check` rejects missing IDs and cycles. Put concise, concrete learning outcomes in objectives. Session length is an estimate, not a deadline.

`sources` lists title, HTTPS URL, and a note explaining the relationship to each reference. Attribute conceptual inspiration and verify redistribution rights before copying assets. The existing derivative lesson is an original implementation inspired by the linked 3Blue1Brown video.

An optional `standalone` declares an HTML `entry` and explicit `resources` paths relative to the workspace. Include the entry and every runtime dependency. Keep personal records, source notes, and unrelated directories out of this allowlist. The HTML edition must work directly from disk; merely pointing at a Vite entry is insufficient.

## 2. Make the model independently checkable

For a document lesson, first check the available models at `/author/experiments`. Put a stable model ID on the section to reuse its controls, diagram, references and checkpoint handling. For a comparison of alternatives, supply choices and steps directly in the section. See [experiment authoring](experiments.md) for both formats.

Create a module under `web/src/lessons/<renderer-id>/`. Prefer TypeScript for new models and UI. The migrated SVG and prose helpers in the first lesson remain JavaScript modules; they are pure and covered by parity/finite-value checks.

Keep physics or mathematics separate from controls and rendering. Write tests that compare independent identities, invariants, or numerical reference results. State the domain and where an approximation begins. Account for finite changes before taking a limit. Use the first lesson’s tests as an example, not a mandatory structure for every subject.

## 3. Implement its renderer

Export a React component accepting `LessonProps` from `lessons/registry.ts`. The host supplies the loaded record, an optional requested part, and a `ProgressSession`. Validate saved state before using it. Keep controls accessible, label quantities and units, respect reduced motion, and design a useful narrow-screen layout.

Call `session.update({ state, checkpoint_version, lesson_version, location, status })` after meaningful changes. State must be a JSON object no larger than 64 KiB. Keep the checkpoint’s own version explicit. Omit `notes` when updating the experiment: the shared reflection editor owns it. The session merges partial updates and handles autosaving. Flush on unmount if the renderer has pending activity. Avoid writing merely because a component rendered.

Use the shared `MathText` component for TeX in React and `lib/math.ts` for trusted authored HTML. Keep static formula markup independent of animated values. Never inject learner text into HTML or SVG strings. Prefer native buttons, sliders, and details; color should reinforce labeled distinctions.

For new long-form readings, use MDX and the components in `components/reading/Reading.tsx`. `Equation` renders responsive display maths with local MathJax SVG and assistive MathML; KaTeX supplies the immediate fallback. `MathText` remains the lightweight choice for inline formulae and existing lessons. See the [toolkit guide](visualization-toolkit.md) before choosing a diagram engine.

For linked, authored diagrams, start with the [diagram framework](diagram-framework.md). It provides a responsive mathematical camera, attached labels, accessible drag handles, and selection shared between geometry and equations. The reflection and product-rule sequences demonstrate different layouts using the same primitives.

The host owns navigation, save indicators, version mismatch recovery, and reflections. Your renderer owns its experiment’s structure and the evidence required for the `explored` status. Do not use that label to imply mastery.

## 4. Register and validate

The build generates explicit lazy imports and the renderer inventory from lesson manifests. Put custom code in `web/src/lessons/<renderer-id>/Lesson.tsx`; do not edit `generated.ts` or `renderer-ids.json` manually. The registry test catches disagreement. Data lessons use the built-in `document` renderer and can install through versioned collections without a rebuild. Reuse a custom renderer for another manifest only when its content really is data-driven; the first derivative renderer intentionally owns a single authored sequence. The artwork registry supplies lightweight SVG previews and captions, with a subject/topic fallback.

Run `./scripts/check`, then the browser checks with `./scripts/check --browser`. Rebuild with `./scripts/build`. Use `./logos check` and open the new lesson. Inspect its narrow and wide layouts, keyboard controls, checkpoint restoration, and any claims about domains, signs, or numerical accuracy.

Increment `checkpoint_version` when the stored shape changes incompatibly and `version` when the lesson’s meaning changes enough to invalidate old experiments. Supply explicit checkpoint migrations when existing values can be retained. The host offers migration where available, or an explicit restart with reflections retained. Recovery history preserves earlier saved records. Editorial changes that do not invalidate records need not force a restart.

## Optional shared workbench

The ten later calculus lessons use `web/src/lessons/calculus-kit`. It supplies controls, staged explanations, predictions, a choice-and-numerical transfer exercise, and validated checkpoints. A definition owns its controls, presets, measurement functions, diagrams, narratives, and answers. `createLesson(definition)` connects it to the common host. Other subjects can continue to provide an independent renderer.

Use `Control.when` to show only controls relevant to the current case. `valuesFor` constrains restored and preset values to the authored domain. Numerical exercise input accepts finite decimals, scientific notation, and simple fractions; it never evaluates expressions. Completion requires reaching each lab’s final explanation, answering each prediction, and completing all transfer questions. Reflections remain separate from lesson state. Author as many purposeful steps as the argument needs; there is no fixed three-step limit. Shared authored calculus arguments live in `calculus-kit/narratives.ts` and are indexed at their actual lesson and lab destinations.

`Chart` provides labeled Cartesian axes and clipping; a custom SVG remains appropriate when equal coordinate scales, number-line transformations, or stacked quantities communicate the idea better. Charts are sampled illustrations. Use an analytic certificate or explicit witness for claims about all inputs, a limit, or convergence.

Check every authored TeX expression, diagram at control bounds, and independent mathematical identities. The browser journey exercises all ten definitions with real controls, numerical answers, reloads, accessibility checks, and narrow widths in its isolated workspace.

## Research entries and collections

Set `collection` to `research` and `format` to `video` or `paper` for a guided research entry. Existing entries default to the Learn shelf and lesson format. Subject and topic filters are generated from the catalog within each collection. Keep content IDs stable when reorganizing shelves so old bookmarks and saved progress continue to work.

The first video-led renderer is `dirac-antimatter`; its reusable workbench and validated checkpoint are in `web/src/components/research/`. Supply source metadata, independent chapter scenes, clearly stated model assumptions, and original explanations in the study definition. Keep technical verification sources optional when a video is the agreed teaching source. See `docs/research-explorations.md` for the collection and compatibility contract.

Supply a `Reading` component and an optional `Experiment` component on each study chapter. The custom experiment receives validated `values` and an `onChange` patch function; the host retains the source links, checks, navigation, and save handling. Keep temporary selection state local. Save deliberate changes and playback stops rather than each animation frame. The reflection chapter shows how to share one pure mathematical model between two rendering adapters.


## Explain notation where it is used

Follow the teaching-review criteria in `docs/lesson-interface.md`. Data sections can supply `equation_explanations`, an array parallel to `equations`. Each entry belongs to that particular equation: define new notation, identify the quantities in the current example, and explain the operation. Validation rejects a nonempty explanation array with missing entries or blanks. Existing documents without the field remain readable with their full section prose beside equation frames.

New document lessons should also supply `sequence`, an array of `{ title, paragraphs: [indices], equations: [indices] }`. Indices refer to the section’s arrays, starting at zero. Put the explanation and its formula in the same frame. Each frame needs a title and at least one paragraph. Every paragraph and equation must appear somewhere in the sequence; validation prevents accidentally hiding material. Repeat a reference when it is useful to keep context. A question can supply `feedback`, one explanation per choice, to address a specific wrong answer. If omitted, the original general explanation remains the fallback. Do not manufacture a new mode or additional button row for this.

A data lab may supply `context` for essential definitions that should remain visible with the picture. Calculus templates keep their required reading context in `calculus-kit/context.ts`; research chapters can supply `context` too. These are visible prose, not optional reference panels. Keep them specific to the model and its coordinates. Do not use the existence of these fields as evidence that a lesson teaches well: review the entire sequence in order, including its first use of each symbol.

## Review the explanation from the reader’s seat

The author owns this review before handing a lesson over. Start a fresh visit at each changed entry point or section, including direct links and custom workshop scenes. Read only what the learner has seen up to that moment. Write down the question they are trying to answer and why it matters. Locate the words or marks that support your answer. If you needed the source file or a later paragraph, move the missing explanation to the point of use.

Put the driving question and a short preview of how the experiment will answer it in the opening the learner sees. Before a limit, explain what a finite measurement includes and why shortening it answers the original question. Keep the same independent variable across the control, diagram, derivation and practice.

Before introducing a model, try the smallest comparison that exposes the idea. Would the same pull add as much area to a short rectangle as to a tall one? Let the learner test that before introducing functions for both sides. Move bookkeeping into an optional derivation when the comparison works without it. Why this picture? What can the reader predict by looking at it? For instance, let the reader trace the strip swept out by one moving edge before asking them to multiply two changing lengths. When introducing an example function, identify the starting values and the growth rule the author chose. Show how they generate the formula, then substitute one actual input. Distinguish a change in input from the new input value.

For a calculation, pick a displayed result and reproduce it with a calculator. Trace each input to a measurement, a definition, an explicit model assumption or a previous displayed step. For an interaction, make a prediction, change one input and compare the diagram, numbers and explanation at two meaningful states. Add a behavioral assertion for any disagreement you repair. A reading-only section can earn its place by answering a question without controls.

The Playwright content-preview test produces an offline contact sheet at `outputs/content-preview/index.html` for all catalog lesson openings at phone and desktop widths. The contact sheet is generated locally. Open the actual changed frames for later steps and custom routes outside the catalog. Record the question and evidence in the pull request. Periodically try a representative lesson with someone new to it and ask them to predict a fresh case before revealing the answer.

For an independent editorial pass, give the reviewer the rendered frames and a learner question. Withhold the intended answer until after the reviewer has answered and cited the visible evidence. A reviewer who already knows the science can still spot a gap by identifying the step they had to supply themselves. For the panel example, ask what happens to collected power when a second equal panel moves fully behind the first, and which marks on the diagram explain the change. Reuse past failures as calibration examples for any future automated reviewer. Measure whether it catches the missing explanation and accepts a clear paraphrase before relying on its findings.

### Reviewing one lesson

For a request to review a lesson, follow its normal reading path through the final application exercise. Check the path back from each reference to the saved explanation. Use the same worked example and notation in the activity, revision material and derivation. Test a shorter interval or a changed input and compare what the diagram and formula predict. Report browser failures separately from editorial findings.

Put each reference link in the “Lesson references” navigation landmark. The local review discovers those destinations from the rendered lesson. Tag Playwright journeys with `@review:<lesson-id>` to run them as part of that lesson’s review. A missing module in the reading sequence fails the capture. Exercise recovery in an isolated browser test.

### Automatic editorial screening

Run `./logos review` from the checkout. It builds the current working tree, captures affected lessons in Chromium, calibrates Qwen3 4B, screens the text and opens a local report. Use `./logos review dyson-coverage` for one chapter, `./logos review @dyson-review` for the two prototype scenes or `./logos review --all` for everything. Add `--no-open` for a terminal-only pass with a failing exit status for findings. The default scope includes branch edits relative to main, staged, unstaged and untracked teaching files. Shared changes invalidate the catalog. Identical passing passages reuse a cache tied to the reviewer and model digest.

`./logos preview <id>` starts a local check in the background for an unreviewed or changed lesson. Its status links to `/author/review`. After further edits the badge shows **Changed since review**; run the review command or relaunch preview for a fresh pass. The reviewer receives one rendered frame at a time. An opt-in reveal gets its own review after the opening state. A reader reconstruction must cite visible lines. For a difficult inference, set data-review-question on its visible teaching container to the question a beginner should be able to answer there. Update the question when an interaction changes the task. The preview lists the reconstruction, its evidence and any missing connection. For a worked numerical example with a reproducible starting state, give the container a data-review-example key and record the necessary observations in scripts/editorial-examples.json. Each quantity can have equivalent forms, such as a gain or the two endpoints from which it can be calculated. The gate checks for those values in the visible screen and in the reader’s cited evidence. Use browser assertions for unit labels, arithmetic, and how the answer changes with the controls. Keep the original failing passage and a complete alternative in the local calibration suite. A report covers the rendered reading sequence at the default control settings. For a reveal or comparison essential to the explanation, put consecutive data-review-action numbers starting at 1 on its controls. The collector follows them and includes the visible live explanation with that frame. Keep the interaction tests and inspect the diagrams for their visual meaning.

The local runner uses the model service at 127.0.0.1:11439 when available. Otherwise it starts Ollama for the run and shuts it down afterward. On this Linux checkout it can use an installed Ollama executable or unpack the pinned Linux runtime from Docker once. Its persistent weights live under `$(logos_cache_dir)/ollama/models` — by default `~/.cache/logos/ollama/models`; findings and the review cache live under `outputs/editorial`. The first download needs internet access. The inference endpoint is loopback. GitHub Actions runs the ordinary builds, validation and regression tests; editorial inference and the opening gallery run locally.
