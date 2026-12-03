# A consistent lesson interface

The teaching rollout uses four approaches from the explanation studies: build context in steps, carry one example through the argument, inspect a calculation when needed, and describe the current model state. Guided construction is offered where it teaches something specific: the secant exercise in geometric derivatives, the inverse-vector problem, and derivative sketching.

The situation simulator, separate words-to-equation workflow, two-world mode, branching detours, and three-stage handover are not course features. The original review collection remains at `/explanation-lab` for reference.

## Placement and behavior

Lesson headers use the recorded source title, with minor punctuation cleanup where needed. Lessons without an external source use a direct subject name. Subtitles state the mathematical or scientific content in plain language. Do not replace subject names with metaphors or promotional slogans, or append decorative punctuation to headings.

- One **Lesson section** menu appears immediately below the lesson heading. It includes activities and, when the original reading is open, its examples. Renderers register their sections rather than adding competing button rows.
- The explanation sits on the left and the model on the right. On narrow screens, the explanation comes first in the document order, followed by the model and its controls.
- **Explanation** selects the current frame. One fixed navigation dock always puts **Back** on the left and **Next** on the right. The last action can open **Try it yourself** without resetting the page scroll.
- Model inputs sit below the figure. Camera viewpoints sit above 3D figures; projection settings are optional. Reset affects the model inputs without discarding the learner’s notes.
- Numerical calculations expand in place. The first implementation is deliberately one level deep: show the actual inputs and operation, then explain what is being measured.
- Exercises and secondary mathematical details remain collapsed until requested. Opening the lesson does not require answering a quiz.

The shared implementation is in `web/src/components/lesson/`. Legacy lessons keep their existing numerical models and checkpoint schemas. The common stylesheet replaces competing button themes and layout rules; the previous global font-size overrides were removed rather than adding more competing overrides.

## Teaching content

The product-rule activity follows one 3-by-2 rectangle through eight frames, including the finite corner and its limiting contribution. Cross products build from one arrow through twelve frames, with progressive geometry, input order, live measurements, and an explicit collapsed-input case. The selected secant construction supports pointer placement and equivalent keyboard controls.

All 43 current document lessons use authored `sequence` frames. Each frame has a purposeful title and references the paragraphs and equations that belong together. The renderer presents that argument as a unit; it does not paginate paragraphs first and equations afterwards. Validation rejects missing content or out-of-range references. `equation_explanations` remains available for older renderers; imported legacy documents without sequences retain their previous reading behavior.

The ten calculus-template lessons have variable-length authored arguments (currently six steps per lab, seven for the integration-sliver argument). Step names describe the reasoning, rather than a generic three-stage cycle. The four standalone labs use the same explanation picker and navigation dock for their arguments. Diagrams retain their existing inputs and calculations. `explorations/observations.ts` and `calculus-kit/observation.ts` interpret values from those same numerical models; they do not make remote AI requests.

## Saved work and verification

Frame positions are additive entries in `state.learning.frames`. Existing tool inputs, original renderer state, answers, reflections, and revisions remain intact. Existing save conflict and recovery behavior is unchanged.

Calculus checkpoints retain version 1 and add `teaching_version: 2`. Restore maps the previous three positions to the new opening, middle, and final explanation, keeping values and answers. New checkpoints restore the full position range. Document reading positions are clamped to the authored sequence length, preserving the selected section and all experiment state.

Run `./scripts/check` for formatting, frontend tests, production compilation, Rust checks, and catalogue validation. Run `LOGOS_CHROMIUM=/usr/bin/chromium npm --prefix web run test:e2e` for browser checks. Browser fixtures use generated workspaces inside `outputs/browser/`, so tests do not modify personal learning records.

`web/e2e/teaching.spec.ts` checks all 61 lesson destinations for one menu, one navigation dock, consistent Back/Next positions, and horizontal overflow. It also checks exact calculation inspection, frame restoration across old and new renderers, the zero cross product, construction, and representative phone layouts.


## Reviewing an explanation

The end-to-end teaching review covers all 61 current lessons; its inventory is in `docs/teaching-audit.json`. It records the arguments reviewed, concrete changes, and retained material. It is not a learner mastery assessment.

- Start with the question the calculation answers. Establish the objects and quantities before manipulating their names.
- Introduce a symbol with its meaning, its role in the current example, and units where relevant. Distinguish a quantity, its finite change, and its rate. Do not silently reuse a symbol with a different meaning.
- Keep context needed for the current diagram visible beside it. Optional derivations may be collapsed; definitions required to read the main argument may not.
- Give a frame one purpose. Every equality or limit needs an explanation of the operation and its assumptions. Cutting text into pages is not an authored progression.
- Match the diagram to what the explanation has introduced. In the reference product lesson the original rectangle appears first, the two strips next, and the corner only when it is accounted for. The corner is retained in the finite equation and disappears from the limiting rate for an explicit reason.
- Finish by connecting the example to the general result. Computing 8 for one rectangle does not by itself explain the product rule.

The browser checks verify that definitions accompany the relevant state, that disclosed geometry matches the step, and that calculations and saving work. Those checks cannot establish that an unfamiliar reader understands the lesson. That remains an editorial review and learner-feedback question.
