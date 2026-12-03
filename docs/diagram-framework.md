# Diagrams that explain a relationship

The shared framework lives in `web/src/components/diagram/`. Its first two uses are the two-order reflection exploration and the product-rule area construction. Each lesson still owns its mathematical model and teaching sequence.

## Scene composition

`Scene` measures its actual container with `ResizeObserver`. Its SVG viewBox uses that size in screen pixels. The camera converts mathematical coordinates into pixels; it does not shrink the text along with the geometry. `viewport()` supplies projection and inverse projection, with equal coordinate scales by default. Use unequal scales only when the lesson explicitly explains them.

`Arrow`, `Segment`, `Axes`, and `DragPoint` operate in mathematical coordinates. Arrowheads and handles keep their screen sizes. Zero-length arrows become points. Drag handles use pointer capture, support touch and arrow keys, and accept an authored constraint function. Their coordinate description updates for assistive technology.

`Labels` accepts stable IDs, mathematical anchors, text lines, priorities, colors, and optional selection actions. Text is measured locally. The layout searches for placements inside the scene, reserving space for higher-priority labels and avoiding other labels and anchor points. Leader lines connect labels to their objects. This is a small, deterministic placement heuristic: dense scenes can still require editorial layout changes. Review the result rather than assuming automatic placement can solve arbitrary crowding.

`DiagramFocus`, `DiagramObject`, and `ObjectToken` link shapes and equation terms through a shared object ID. A learner can select either representation with a pointer or keyboard. Unrelated geometry fades; text stays readable. Selections are explanatory UI state and do not affect the underlying calculation.

## Author a scene

```tsx
<Scene
  title="A vector and its reflection"
  description="Both axes use equal scales."
  camera={{ x: [-3, 3], y: [-3, 3] }}
>
  <Axes />
  <Arrow to={result} color="#167b79" />
  <Labels items={[
    { id: 'result', anchor: result, lines: ['Result', coordinates] },
  ]} />
</Scene>
```

Keep the camera stable during dragging. When a scene has a different explanatory purpose, choose a separate camera before its animation begins. Do not enlarge a small mathematical contribution without saying so: the product-rule corner inset is explicitly magnified, while the main scene keeps the actual relative areas.

## Reflection sequence

The default chapter shows both operation orders with the same starting point and timeline. Only the active mirror is emphasized. Starting and intermediate arrows become faint references; attached labels identify the current result. Completed coordinates accumulate beneath each picture. Selecting a matrix row adds the corresponding coordinate projection to both scenes.

At the final stop, a separate scene slides the second result head to tail with the first. The pink arrow keeps its length and direction; its endpoint returns to the origin. The zero starting vector has its own explanation. The intermediate reflection animation remains an explicitly labelled deformation, not a family of reflections.

The optional spatial view loads on opening its disclosure. The original Mafs and JSXGraph implementations remain lazy comparison views through `?graphics=mafs` and `?graphics=jsxgraph`; the default experience does not load them.

## Product-rule sequence

Open `combining-functions`, choose Multiplying, and reveal the original rectangle, right strip, top strip, and corner in order. Select shapes, attached labels, or equation terms to trace each contribution. Separation moves the same pieces without changing their dimensions. The partial construction is labelled “Added so far”; the complete expression states the exact finite change. The corner inset uses its own scale and lists its exact dimensions. Freezing the height removes both the top strip and corner.

Diagram selections and construction previews are local. Existing saved experiment values, lesson IDs, checks, and reflection notes retain their meaning. Mathematical models remain independent of the renderer.

## Verification

Unit checks cover projection round trips, equal scales, label bounds and common collision cases, plus the existing area identities and reflection invariants. The browser journey checks shared input, drag and keyboard controls, progressive revelation, row-to-coordinate selection, head-to-tail cancellation, zero vectors, reduced motion, saved resume, shape-to-term selection, magnification, fixed-height behavior, and screen widths from 320 to 1440px. Screenshots are written under `outputs/diagram-*.png`.

The responsive checks verify the SVG’s screen transform as well as page overflow: a diagram that fits by shrinking its text does not pass. Automated accessibility checks supplement keyboard testing; they do not replace human assistive-technology testing.

## Promoted workbenches

The approved visual studies now live in `web/src/components/learning/` and run as regular lesson activities. `Spatial` supplies the demand-rendered Three.js/Fiber scene, lighting, anchored HTML labels, orbit controls, camera presets, and perspective/parallel projection. Cross-product selection shares object identity with equation terms and all three planar projections. The inverse exercise uses the same spatial scene. The surface article connects its moving cut to an analytic slice and tangent.

`ProductArea` uses the existing screen-coordinate `Scene`; its finite areas and equation terms share selection. `Derivation` moves the same pieces through subtraction, division, and a limit without making animation progress a prerequisite. The separate corner view states its scale. `Microscope` changes mathematical coordinates, not just pixel magnification. `Sketch` supports pointer drawing and keyboard sample placement, with deterministic slope feedback.

The catalogue also includes complete pendulum and harmonic-wave lessons. Pendulum observations are bounded so their CSV and analysis state fit ordinary checkpoints. The model is an undamped point mass constrained by a rigid, massless rod. The harmonic spectrum displays constructed amplitudes, not estimated power.

`useSvgTypography` preserves screen-size labels on fixed-coordinate graphs in the calculus and research readers. Layout checks should inspect computed screen sizes and page overflow, as well as the geometry.
