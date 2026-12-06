# Lesson design · Where the Wave Comes From

Status: design, not yet built. Target renderer id `wave-and-equation`.

## Why this lesson exists

Two explainer pages were written outside Logos covering (a) how Schrödinger assembled his
equation and (b) where the plane wave `ψ = e^{i(kx−ωt)}` comes from. They work as prose, but
every point a reader actually got stuck on turned out to be a point where a *number table* was
standing in for something that should have been a control you can drag:

| Reader's question | What the page gave them | What it should be |
|---|---|---|
| "Why is the coefficient a *multiplication*?" | a printed list of crest positions for `cos(x²)` | a control that morphs the angle law, with crest gaps measured live |
| "Why `2π/λ` specifically?" | three worked values of k | a λ slider with metre and radian rulers side by side |
| "Why can't the wave be a plain cosine?" | an assertion about zeros | `|ψ|²` plotted underneath, watch it touch zero |
| "Why does only the exponential survive differentiating?" | two lines of algebra | the function and its derivative overlaid, with the ratio measured |

The through-line of this lesson is therefore: **every claim that is currently asserted gets a
control that lets the reader falsify it.**

## Non-negotiables

Carried over from the reading-surface work and from direct reader feedback:

1. **No equation without its three annotations** — every symbol defined with units, the equation
   read aloud in plain English, and what it is for. Enforced by the `Symbols` component (which
   now takes `units`) and the Reading MDX structure.
2. **No collapsed derivations.** `MoreMath` defaults to open. A derivation folded away reads as
   optional and puts the result before the argument.
3. **No measurement that is secretly a hard-coded string.** Every readout in `measurements()`
   must be computed from the model, or be visibly marked as an assumption. The dirac lesson has
   `'Squares equal identity': '4 / 4'` hard-coded next to a genuinely computed sibling; a reader
   cannot tell which is which. Do not repeat that.
4. **Every chapter ends with a generation step** — a blank-page re-derivation or an extension to
   a case the simulation deliberately does not cover. Recognition is not capability.
5. **Nothing assumed.** The reader has rebuilt neither calculus nor trigonometry. Derivatives,
   radians, and complex numbers are all introduced here, not borrowed.

## Shape

Twelve chapters in four acts, matching the `dirac-antimatter` structure so the workbench,
progress schema and checkpointing all work unchanged.

### Act I · What a wave is (no physics at all)

**1 · `circle` — Cosine is the across, not the height**
- Controls: `theta` (0–2π, drag), `show` menu {cos only, cos and sin}
- Scene: unit circle with the right triangle drawn in; hypotenuse labelled 1; the adjacent side
  thickened; a tracer plotting cos θ to the right as θ advances
- Measurements: `cos θ`, `sin θ`, `cos²θ + sin²θ` (always 1 — a live Pythagoras check)
- Fixes the single worst error in the prose version, where "height" was used for cosine
- Generation step: predict cos(3π/2) before dragging there

**2 · `rate` — Why the converter must be a multiplication**
- Controls: `law` menu {k·x, x², k·x + φ}, `k` slider, `phi` slider
- Scene: the wave drawn under the chosen law, crests marked, plus a small bar chart of the gaps
  between successive crests
- Measurements: gap 1, gap 2, gap 3, `gaps equal?` (computed boolean), wavelength or "none"
- This is the chapter that answers the hardest question asked so far. Under `x²` the gaps visibly
  shrink (2.507, 1.038, 0.797 m) and the "wavelength" readout reports *none* — the reader sees a
  chirp and sees why it is disqualified. Under `k·x + φ` the gaps stay equal and only the start
  point moves, which separates the job of multiplying from the job of adding
- Generation step: predict what `√x` would do before the slider offers it (it does not)

**3 · `k-lambda` — Where 2π/λ comes from**
- Controls: `lambda` slider (0.5–8 m), `walk` slider (how far you have walked)
- Scene: one wave with two rulers beneath it — metres, and radians — plus a bracket over exactly
  one cycle
- Measurements: λ, `k = 2π/λ`, angle after walking `walk` metres, `cycles completed`
- Generation step: set λ so that k = 1 rad/m, then say what λ must be without computing

**4 · `omega-f` — The same thing on the time axis**
- Controls: `f` slider, `t` (play)
- Scene: a single point bobbing, with an angle dial beside it
- Measurements: f, `T = 1/f`, `ω = 2πf`, angle after `t` seconds
- Generation step: derive ω = 2π/T from the k argument without being shown it

### Act II · Making it travel

**5 · `minus` — The sign is the direction**
- Controls: `t` (play), `sign` menu {kx − ωt, kx + ωt}, `k`, `omega`
- Scene: the live wave with one crest tracked, and a ghost outline of its t = 0 position
- Measurements: crest position, `ω/k` (the speed), direction, `kx − ωt` at the tracked crest
  (stays 0 — which is the whole argument, made visible)
- Replaces the three static snapshots with something you can scrub
- Generation step: predict the crest position at t = 3 before scrubbing there

### Act III · Why it has to be complex

**6 · `nodes` — The banned stripes**
- Controls: `form` menu {real cosine, complex exponential}, `x` probe
- Scene: the wave on top, `|ψ|²` plotted underneath
- Measurements: `|ψ|²` at the probe, minimum of `|ψ|²`, `positions where the particle cannot be`
  (a count — 0 for the exponential, infinite for the cosine)
- Generation step: explain why a *standing* wave in a box is allowed to have zeros but a free
  particle is not

**7 · `rotating` — The wave as a turning arrow**
- Controls: `x`, `t` (play), `k`, `omega`
- Scene: arrow on the complex plane, with the real and imaginary parts traced out separately
- Measurements: `Re ψ`, `Im ψ`, `|ψ|`, the phase angle
- Generation step: at what x do Re and Im swap values?

**8 · `derivative` — Only the exponential comes back to itself**
- Controls: `fn` menu {cos(ωt), e^{iωt}}, `t`
- Scene: function and its derivative overlaid; a second panel showing derivative ÷ original
- Measurements: value, derivative, `derivative ÷ original` (a clean constant `iω` for the
  exponential; a wandering mess for the cosine), `is it a multiple of itself?`
- This is the decisive property and currently the most asserted thing on the page
- Generation step: differentiate `e^{ikx}` by hand twice and predict the readout

### Act IV · Attaching the wave to a particle

**9 · `debroglie` — λ = h/p, and why you do not diffract**
- Controls: `object` menu {electron, dust grain, cricket ball}, `speed` slider
- Scene: a log-scale ruler from 10⁻³⁵ m to 1 m, with the object's wavelength marked against
  atomic spacing and a doorway
- Measurements: mass, momentum, λ, `λ ÷ atomic spacing`, `diffracts?`
- Generation step: what speed would a cricket ball need for λ to reach atomic scale? (The answer
  is absurd, and working out *why* it is absurd is the point)

**10 · `operators` — Differentiating extracts the energy**
- Controls: `k`, `omega`, `m`
- Scene: ψ, ∂ψ/∂t, and the result of multiplying by iℏ, shown as three stacked traces
- Measurements: `∂ψ/∂t = −iω ψ`, `iℏ ∂ψ/∂t`, `−i² = +1` shown as a live cancellation, `ℏω`, `E`
- The i² step is the one the reader explicitly got lost on; here it is a visible multiplication
- Generation step: do the same for `−ℏ²∇²` and predict `p²`

**11 · `assemble` — Both sides of the equation, computed**
- Controls: `k`, `m`
- Scene: left-hand side and right-hand side drawn as separate traces that lie exactly on top of
  each other when `ω = ℏk²/2m`, and visibly separate when the reader detunes ω
- Measurements: LHS, RHS, difference, `satisfied?`
- Detuning is the point: the equation is a *condition*, not a tautology
- Generation step: solve `ω = ℏk²/2m` for the wavelength of a 1 eV electron

**12 · `two-answers` — The relativistic version, and the crack**
- Controls: `p`
- Scene: the `E² = (pc)² + (mc²)²` hyperbola, both branches, with the 2mc² gap shaded
- Measurements: `E₊`, `E₋`, gap, `classical approximation error`
- Hands off to the existing `dirac-antimatter` lesson, which starts exactly here
- Generation step: why can relativity discard the lower branch when quantum mechanics cannot?

## Model layer

All physics in `web/src/lessons/wave-and-equation/models.ts`, pure functions, unit-tested in
`models.test.ts`, following the `dirac-antimatter` precedent — whose models are genuinely correct
(the rationalised `p²/(E+1)` kinetic energy and the normalised spinors both check out).

Required functions, each with a test asserting a known value:

- `angleLaw(kind, x, k, phi)` → the accumulated angle, for the three laws in chapter 2
- `crestGaps(kind, k, phi, count)` → successive crest spacings; the `x²` case must reproduce
  `√(2πn)` spacing
- `waveNumber(lambda)` → `2π/λ`; `angularFrequency(f)` → `2πf`
- `plane(k, omega, x, t)` → `{re, im, mod2}`; `mod2` must be exactly 1 for every input
- `derivativeRatio(kind, omega, t)` → for the exponential this is `iω` independent of `t`; the
  test should assert that invariance rather than a single sample
- `deBroglie(mass, speed)` → `{p, lambda}`; test against the known electron value at 10⁶ m/s
- `schrodingerResidual(k, m, omega)` → zero exactly when `ω = ℏk²/2m`
- `relativisticEnergy(p)` → the two branches and the gap

Units are SI throughout, with a documented scaling applied only at the drawing layer. The
dimensionless-model shortcut used in `dirac-antimatter` is deliberately *not* used here, because
chapter 9 depends on real magnitudes to make its point.

## What to reuse rather than rebuild

- `components/research/Workbench.tsx` — the whole chapter shell, progress, checkpointing
- `components/research/Plot.tsx` and `ink` — axes, curves, the palette
- `components/diagram/useSvgTypography.ts` — label scaling. The dirac scenes escaped this and
  drew labels at 24.8 px beside 14 px plot labels; `Frame`-style wrappers must call the hook
- `components/reading/Reading.tsx` — `Section` / `Explanation` / `Equation` / `Symbols` /
  `MoreMath` / `WorkedExample`
- `lib/math.ts` — KaTeX, now the only typesetter

## Build order

1. Manifest, renderer stub, and `models.ts` + tests — nothing visible, everything verifiable
2. Act I, because chapters 2 and 3 answer the questions actually being asked right now
3. Act II and III
4. Act IV, which needs the real-units work in chapter 9
5. A verify pass: `./scripts/check --browser`, then read every chapter cold looking for
   assertions that should be controls

## Known risk

`dirac-antimatter` is 12 chapters and roughly 70 KB of source across scenes, readings and models.
This lesson is the same scale. The honest failure mode is building eleven chapters of scaffolding
and no working physics, so the model layer and its tests come first and each chapter ships
complete — scene, readings, measurements, generation step — before the next one starts.
