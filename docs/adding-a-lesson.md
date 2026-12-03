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
