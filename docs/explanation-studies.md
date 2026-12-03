# Explanation studies

Open `/explanation-lab` in Logos. This is the original review collection of ten working teaching approaches. The selected approaches are now used in courses; see [the lesson interface](lesson-interface.md) for the rollout and exclusions. The archive itself is separate from the course catalogue and does not write lesson progress.

| Study                           | Try this                                                                          | What to assess                                                                   |
| ------------------------------- | --------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| Build the missing context       | Advance through twelve frames; shear, tilt, and reverse the inputs.               | Does the cross-product equation arrive after its geometric meaning?              |
| Experience it before naming it  | Walk east and north; compare average and local slopes; switch to eye level.       | Do the measurements give partial derivatives a concrete meaning?                 |
| Stay with one example           | Find the missing corner; shrink the shared input increase.                        | Is the distinction between a finite change and a limiting rate clear?            |
| Follow any number home          | Select the amber strip, its width ingredient, then the original input.            | Can you resolve an unexplained number without searching elsewhere?               |
| Let the equation earn its place | Move from words to symbols; try total area as the numerator.                      | Does the equation preserve the meaning of the original question?                 |
| Change one assumption           | Set B’s height-growth multiplier to zero, then restore it.                        | Can you identify exactly why the worlds differ?                                  |
| Build the picture yourself      | Place points, connect them, compare rise/run with run/rise, and shrink the gap.   | Does constructing a secant help explain the tangent?                             |
| Take the detour you need        | Test the false vertical normal; shear the shape; swap input order.                | Does each detour resolve its specific question and return you to the main model? |
| Explain this exact picture      | Make the vectors parallel, then use a negative component and reverse their order. | Does the explanation remain accurate after you change the model?                 |
| Hand the work over gradually    | Complete the missing corner, then calculate all pieces of the 4-by-3 example.     | Does reduced support leave you able to use the idea independently?               |

The frame-based studies have a persistent Back/Next control and allow any frame to be opened directly. Construction and answer inputs have keyboard alternatives. Help is optional; it does not depend on passing a quiz.

## Implementation

`web/src/explanation-lab/ExplanationLab.tsx` owns the collection and lazy study routes. Each study is its own module. `math.ts` contains the shared numerical models and dependency graph; `shared.tsx` contains area geometry, measurements, and frame navigation. `Space.tsx` renders actual 3D models with React Three Fiber, Three.js, projected labels, and camera presets. Plots and accessible ranges reuse the existing learning components. KaTeX renders the equations. No new dependencies were added.

The cross-product experiments deliberately fix the first input at `(2, 0, 0)` so changing one assumption remains easy to follow. The hillside is an illustrative smooth height function, sampled into a surface; its plotted heights and local slopes use the same analytic function. Exact rectangle areas include the corner at every nonzero nudge. The corner inset uses a separate scale and preserves its proportions.

Explanations are authored from the live numerical state. No remote AI call is needed to explain a diagram. These examples demonstrate teaching behavior; promoting any approach into the course system still requires review.

## Verification and previews

Run the normal repository checks with `./scripts/check`.

With Logos or the frontend review server running:

```sh
node scripts/review-explanations.mjs http://127.0.0.1:43128/explanation-lab
```

This exercises all ten interactions, checks the incorrect-answer and degenerate-state branches, scans desktop and phone states with axe, and writes screenshots and a report under `outputs/explanation-lab/`. It also regenerates the gallery’s ten screenshots in `web/public/explanation-previews/`; rebuild the frontend to bundle changed previews. The screenshots come from working examples, rather than separately drawn mockups.
