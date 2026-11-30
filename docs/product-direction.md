# Logos product direction

Status: proposed architecture. The command name is **`logos`**. The first interactive lesson exists; the Rust CLI and application shell have not been implemented.

## The product

Logos is a personal laboratory for understanding ideas through interaction. It should grow into a library of hundreds of lessons across mathematics, physics, and other subjects while preserving the focus and clarity of a single good exercise.

The main experience is a sequence of meaningful actions: make a prediction, manipulate a model, explain the result, connect it to formal notation, and test transfer to a new situation. Progress should record evidence such as attempts and revisits. Watching an animation or moving every slider does not by itself establish mastery.

## Recommended stack

| Part | Proposed choice | Purpose |
| --- | --- | --- |
| CLI | Rust with clap | Commands, library discovery, validation, exports, and starting the local application |
| Local service | Rust with axum | Serve the application on loopback and handle progress storage |
| Browser UI | TypeScript, React, Vite | Reusable controls, lesson navigation, narrative steps, and accessible interface behavior |
| Diagrams | SVG first; Canvas or WebGL when a model warrants it | Keep ordinary geometry inspectable; support particles, fields, and larger simulations where needed |
| Mathematics | LaTeX through locally bundled KaTeX | Consistent equations and accessible MathML without a runtime network dependency |
| Content catalogue | Versioned manifests and ordinary repository files | Stable IDs, subject tags, prerequisites, learning objectives, and attribution |
| Personal progress | SQLite | Store attempts and checkpoints independently of lesson source files |

Rust handles the local application lifecycle; the browser handles the learning experience. The first release can use the system browser and a local server. A desktop wrapper can be considered if a concrete need emerges.

Vite is a development/build dependency. A distributed release should contain the built application assets so a learner does not need Node.js to run `logos`. Larger datasets and optional media can remain separate lesson assets. Package them explicitly rather than relying on live third-party URLs.

Supporting documentation: [clap](https://docs.rs/clap/latest/clap/_derive/_tutorial/), [axum serving](https://docs.rs/axum/latest/axum/fn.serve.html), [Vite](https://vite.dev/guide/), and [KaTeX](https://katex.org/docs/api.html).

## Proposed commands

```text
logos                         Open the local learning library
logos list                    List available lessons
logos search "derivatives"    Find lessons by title, topic, or objective
logos open <lesson-id>        Open a particular lesson
logos resume                  Return to the previous lesson checkpoint
logos check [lesson-id]       Validate content and run available lesson checks
logos export <lesson-id>      Produce a portable offline lesson package
```

These are proposed commands, not currently executable features. Launching should print the local URL, optionally open the browser, and provide a clear way to stop the service. Bind to loopback by default. Keep project data under a configurable directory inside Logos for the initial workspace-based implementation.

## Design for many lessons

The library should make the next useful action easy to find: continue the current lesson, revisit an idea, or explore a related question. Search and topic filters are more useful than displaying hundreds of cards at once. Prerequisites form a graph; a lesson may connect to several subjects even if its source files live in one folder.

Each lesson should provide:

- A stable ID, title, subject tags, prerequisites, and explicit learning objectives.
- A numerical or logical model that can be checked independently of its visual presentation.
- A view suited to the idea, with meaningful controls and clear labels or units.
- A narrative in small steps, with equations or definitions close to the relevant diagram.
- Predictions or challenges with explanatory feedback and stated limitations.
- A versioned checkpoint shape for restoring state, plus provenance and asset licenses.

A reusable shell can handle navigation, sliders, step controls, hints, equation rendering, accessibility, and progress. Individual lessons should retain freedom over their diagrams and explanatory sequence. Do not reduce every subject to the layout of the first calculus lesson.

Keep arbitrary lesson content separate from learner records. Version progress data and provide migrations or explicit invalidation when a lesson's checkpoint format changes. Repository notes and personal reflections should remain ordinary files rather than becoming trapped in a database.

## Formula and diagram design

The current lesson now uses LaTeX for display equations and inline notation. Preserve semantic colors between a geometric piece and the corresponding term. Colors should supplement labels and shapes so understanding does not depend on color perception alone.

Cache mathematical markup when the formula is unchanged. Update animated geometry and numerical readouts independently; typesetting an entire explanation on every animation frame wastes work. The framework migration should also avoid replacing focused controls or open explanation panels during routine slider updates.

The first lesson still uses short SVG text labels for its diagrams. A future shared math-label component can handle more elaborate notation inside diagrams without making their layout dependent on improvised strings.

## Quality that should be repeatable

1. Define the specific insight the interaction should reveal.
2. Construct and check the underlying model, including domains, units, and limiting cases.
3. Design a task that lets the learner encounter the idea before reading its formula.
4. Develop the explanation and connect each important visual object to the formal account.
5. Verify challenge feedback, reset behavior, small screens, keyboard use, reduced motion, and offline assets.
6. Test at least one unfamiliar application or reconstruction task where appropriate.

Use numerical identities, convergence checks, conservation laws, or reference results where relevant. Browser tests should exercise actual controls and verify that the visualization and displayed values agree. Screenshots help detect layout defects; they do not establish mathematical correctness.

## First implementation milestone

Build a small Rust launcher and searchable local library around the existing lesson, then move shared infrastructure into the frontend. Carry over its checked mathematical model and improve state updates during the migration.

Add two contrasting interaction types before designing a broad lesson framework: for example, a force-and-motion experiment and a probabilistic inference exercise. Let those expose what genuinely needs to be shared. Only then expand the catalogue and progress system.

The immediate deliverable is still a good learning experience. The architecture should make such experiences easier to build, validate, revisit, and preserve.
