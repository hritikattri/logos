# Authoring experiments

Open a registered experiment in isolation with `./logos preview --model algebra.signed-area.v1`. Change a control or reset the model. The preview keeps its state in memory. Add `--interactive` when editing React or TypeScript to use Vite's live preview.

## Use a model in a reading

Add a model to any section in a document lesson. This example opens the same signed-area experiment as the worked example in the determinant lesson.

```json
{
  "id": "area",
  "title": "Reverse the orientation",
  "paragraphs": ["Compare the covered squares before and after swapping the columns."],
  "model": "algebra.signed-area.v1"
}
```

The section ID identifies the checkpoint. Keep it stable across editorial changes. Use a new model ID and a checkpoint migration when the meaning of stored controls changes. Run `./logos check` to verify bindings. The pack builder automatically selects content API 3 when a document uses a model or comparison.

When the opening, experiment and interpretation all use the same tool, set `shared_activity` on the document to the ID of its experiment section. Sections with an activity of their own use that activity. Otherwise the shared activity stays beside the reading and retains its inputs across section changes. These documents require content API 4.

Begin with a question the model can answer. Introduce each quantity where the reader first needs it, give a specific change to make, and explain what observation answers the question. Keep related setup paragraphs together. Give each numerical result a general rule in `law`, explain why that relationship applies in `calculation`, and show the selected numbers in `tex`. Use names a reader can recognize or define the symbols. For a clock comparison, identify whose clock measures each time and explain the physical reason their readings differ. Every numerical result needs visible working with the selected inputs, units, conversions and any intermediate quantity needed to reproduce the value on a calculator. Mark measured or illustrative inputs as such. Store observations in their source units. When an equation needs another unit, show the input, conversion factor and arithmetic together. For instance, a reader starting from 4.2 light-years should be able to calculate the kilometre value before it appears in a denominator or numerator. Carry extra digits for calculation and describe the precision the observation supports.

For Space Exploration, the normal test run samples all numerical models and flags formula operands missing from the visible controls, working or earlier results. The workshop browser tests independently recompute the distance ladder for each reference and ruler. During editorial review, read each result from the top with a calculator, including after a preset change. A matching number alone cannot tell whether the reader knows what it represents.

For an interactive comparison, add a `comparison` property in place of `model`. This example needs only JSON.

```json
{
  "title": "Change one column",
  "choices": [
    {"label": "Double it", "steps": ["Stretch one side", "Double the area"], "explanation": "The perpendicular height stays fixed while the base doubles."},
    {"label": "Reverse it", "steps": ["Flip one side", "Reverse the sign"], "explanation": "The number of covered squares stays the same. The order of the two directions reverses."}
  ]
}
```

The selection is saved by index. Preserve choice order for existing checkpoints or supply a migration. Put an authored explanation, reading sequence and question alongside an experiment when they help a learner interpret what changes.

## Add a computational model

1. Define the bounded controls, calculation, assumptions and observation in a pure module. The common contract is in `web/src/science/model.ts`. The signed-area model and the central-field orbit both work outside React. Use explicit units at model boundaries. `convert` checks dimensional compatibility for the supported linear units.
2. Use `NumericExperiment` for sliders, reset, calculated outputs and observations. Its child function receives the restored inputs. Supply a diagram using the existing scene primitives. `WorldPath` projects data coordinates, `Labels` positions annotations, and `DiagramFocus` links the diagram to keyboard-selectable controls. Three.js scenes can use the shared orbit-control lifecycle.
3. Register the stable ID, family, model name, title and source locators in `web/src/experiments/catalog.json`. Rust and the browser read this same registry. A new family adds a lazy view in `RegisteredExperiment.tsx`. Existing space models share a family adapter. Another lesson using an existing ID requires only a document edit.
4. For sampled state, `trajectory` accepts an initial state, stepping function, projection, termination condition and sample budget. `integrate` performs composite Simpson quadrature. Choose the stepping method and a suitable accuracy check for each equation. Use `useWorkerOperation` when a computation should run off the UI thread. It reuses its worker and keeps only the latest pending input during a drag.
5. Run `validateModel` against each new model and supply an independent numerical reference or invariant. Cite measured inputs next to their values and identify assumptions in the model context. The references under the model provide background and locators. Lesson claims have their own evidence records.

## Verify changes

`./scripts/check` validates the catalogue, packs, TypeScript, Rust, and numerical fixtures. For the independent scientific checks, install `simulations/requirements.txt` in a local virtual environment and run `python simulations/reference.py --scientific`. NumPy checks signed area, SciPy integrates a circular orbit, and SymPy verifies the analytical solution. The default check uses the standard library and runs offline.

The normalized orbit has a bundled WebAssembly implementation and a TypeScript fallback. Rebuild it after editing the C kernel using `./scripts/build-orbit-kernel` with Clang and wasm-ld. Numerical tests compare both implementations at every sample, including early exits. Expensive kernels can be added individually.

The Playwright experiment journey opens the author preview, swaps columns, checks the diagram snapshots, confirms the browser used the WebAssembly worker and checks lesson persistence after reload. Use `npm --prefix web run test:e2e -- experiments.spec.ts` with the same Chromium configuration used by other Logos journeys. Inspect diagram changes before accepting new baselines.
