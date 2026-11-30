# Visualization and lesson authoring

Keep the Rust CLI, React, TypeScript, and Vite foundation. The upgrade adds specialist tools behind shared interfaces, beginning with chapter 5 of **Dirac and the discovery of antimatter**. This provides a concrete lesson to review before changing every existing simulation.

## Current choices

| Need | Choice | Role |
| --- | --- | --- |
| Authored diagrams with linked explanations | Logos SVG scene framework | Default reflection and product-rule scenes; attached labels, screen-sized text, keyboard dragging, linked object selection |
| Interactive Cartesian geometry | Mafs 0.21 | Lazy comparison adapter; available when its plotting primitives suit a lesson |
| Construction geometry | JSXGraph 1.14 | Working alternative adapter for comparison; available to later lessons when its construction tools are useful |
| Playback and transitions | Motion 14 | One scrub-able timeline drives the diagram and calculations; reduced motion advances between complete states |
| Display equations | MathJax 4.1 SVG | Responsive typesetting and assistive MathML in the MDX readings; local, static TeX font |
| Inline maths and existing lessons | KaTeX 0.19 | Immediate, lightweight typesetting; also the display fallback while MathJax loads |
| Authored prose with embedded components | MDX 3 | All twelve research readings are ordinary Markdown with explicit equation and explanation components |
| Optional spatial diagrams | Three 0.187 / React Three Fiber 9.8 | Loaded only when the learner opens the spatial view; the full lesson remains usable without WebGL |

These are tools for specific jobs. Handwritten SVG remains useful for carefully authored diagrams; Canvas or WebGL is appropriate when scene complexity warrants it. Do not add a large runtime to every lesson or force every subject into the same staged template.

## Reference interaction

Run `./logos open dirac-antimatter` and choose chapter 5. Two diagrams compare both orders using one draggable starting point and timeline. Attached labels follow the geometry; the active mirror is emphasized. Select a matrix row to see its coordinate projection. At the final stop, place the two resulting arrows head to tail to see them cancel. The [diagram framework guide](diagram-framework.md) explains this sequence and its second application to the product rule.

Between complete states the matrix is interpolated as `I + t(R − I)`. These intermediate maps are deformations, not reflections or rotations. In particular, halfway through a reflection the map projects onto the mirror line. The interface explains that distinction. Only the stop positions represent the reflection itself.

The optional 3D view places the same two-dimensional vectors in the x–y plane. Transparent sheets extend the mirror lines into planes; orbiting changes the camera only. It adds no new physical claim. Missing WebGL produces an explanatory fallback. Do not make a learning objective depend on that view.

## Compare the tools

Use these query parameters on the local lesson URL:

```text
/lesson/dirac-antimatter?part=reflections
/lesson/dirac-antimatter?part=reflections&graphics=mafs
/lesson/dirac-antimatter?part=reflections&graphics=jsxgraph
/lesson/dirac-antimatter?part=reflections&typesetter=katex
```

All three views consume the same mathematical reflection model. Compare dragging, keyboard controls, changing order, selected rows, playback, and narrow layouts. The default SVG scenes let the lesson control the composition, label placement, and staged explanation directly. Mafs and JSXGraph remain isolated comparison adapters behind lazy imports. This is an authoring and interaction choice, not a claim of universal rendering superiority.

MathJax has a larger payload than KaTeX. Keep it in a lazy module and use the static TeX SVG font so no dynamic font ranges or CDN calls are necessary. It rerenders when its container width changes. Wide indivisible expressions can still scroll with a visible hint; ordinary expressions should wrap at valid mathematical breakpoints rather than shrink to unreadable type. Each mounted equation prefixes cached SVG glyph IDs to avoid duplicate identifiers. Accessible MathML accompanies the visible SVG; this is not a claim of human screen-reader validation.

The browser journey writes `outputs/toolkit-comparison.json` and desktop/mobile screenshots. The JSON records actual resource bytes, equation dimensions, interaction-check duration, and whether WebGL rendered or fell back. Test duration includes automation, screenshots, persistence, and reloads; it is not a frame-rate benchmark. Do not present it as one.

The initial Chromium comparison at a 320px viewport gave the same 276px equation container to both engines. The sample `S² = Z² = I, ZS + SZ = 0` occupied 346px with KaTeX and wrapped to 276px with MathJax. Both supplied MathML. The default path did not request the approximately 997KB JSXGraph adapter or 953KB spatial module; the lazy MathJax module was approximately 1.81MB before compression. WebGL rendered in this browser; performance and driver compatibility still depend on the device.

Mafs declares React 18 or later. Its nested resize observer currently has an older React peer declaration; the actual React 19 path is exercised by browser tests. Keep the lockfile and rerun those tests when upgrading. Do not suppress compatibility failures on the basis of a package version alone.

## Author a reading

Use `web/src/lessons/dirac-antimatter/chapters/reflections.mdx` as an example. The four named `Section`s position the introduction, before-experiment explanation, after-experiment explanation, and conclusion. Within them, write normal paragraphs and headings. Use `Explanation`, `WorkedExample`, `Equation`, `Symbols`, and `MoreMath` when those structures help the reader.

MDX is trusted repository source compiled at build time. It is not a runtime editor for untrusted content. Keep controls and numerical models in TypeScript. A chapter’s `Experiment` slot gives a custom interaction access to validated values and save patches without replacing the reading host. Existing lesson renderers and saved IDs remain compatible.

## Validation

`./scripts/check` verifies types, formatting, model invariants, authored equations through both engines, catalog consistency, and Rust storage/API behaviour. `./scripts/check --browser` adds all existing lesson journeys plus reference-adapter interaction, drag and keyboard input, continuous playback, paused-state restoration, reduced motion, small screens, equation comparison, and the spatial view or its fallback. It also checks for runtime errors and external requests.

All runtime assets are bundled locally. `web/scripts/licenses.mjs` preserves production dependency notices, including the font OFL and separately stored upstream license text where an npm tarball omitted it. The Apache font notice is the unmodified standard text from MathJax. The React Three Fiber notice is from its exact version tag. No original teaching video assets or transcript are bundled.

Implementation references: [MDX Vite integration](https://mdxjs.com/packages/rollup/), [Mafs movable points](https://mafs.dev/guides/interaction/movable-points), [MathJax direct modules](https://docs.mathjax.org/en/v4.0/server/direct.html), [MathJax line breaking](https://docs.mathjax.org/en/v4.0/output/linebreaks.html), and [Motion animation frames](https://motion.dev/docs/react-use-animation-frame).
