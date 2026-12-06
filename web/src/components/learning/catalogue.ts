import { lazy } from 'react';
import type { ToolId } from './checkpoints';
export const tools = {
  secant: {
    title: 'Construct a slope',
    lead: 'Place two points and build a rise-over-run triangle.',
    component: lazy(() => import('./GuidedSecant')),
    prompt: 'As the gap between the points shrinks, what does their secant slope approach?',
    choices: [
      'The slope of the tangent at the first point.',
      'Always zero.',
      'The height at the second point.',
    ],
    correct: 0,
    explanation:
      'The secant uses two distinct inputs. Its limiting slope, when that limit exists, is the derivative at the fixed first input.',
  },
  derivation: {
    title: 'Derive the square rule',
    lead: 'Follow the areas through subtraction, division, and the limit.',
    component: lazy(() => import('./Derivation')),
    prompt:
      'After dividing the added area by h, what happens to the corner contribution as h tends to zero?',
    choices: ['It tends to zero.', 'It stays equal to x.', 'It doubles.'],
    correct: 0,
    explanation:
      'The corner has area h². Dividing by h leaves h, which tends to zero while the two x contributions remain.',
  },
  product: {
    title: 'How fast is this rectangle growing?',
    lead: 'The product rule answers a question about multiplication. If both factors change, how fast does their product change? Draw the factors as the width and height of a rectangle. Each patch swept out by a moving edge shows what one factor adds to their product.',
    component: lazy(() => import('./ProductArea')),
    prompt: 'For this example, what is the contribution of the corner to the average rate ΔA / Δt?',
    choices: ['2Δt', '2', '(Δt)²'],
    correct: 0,
    explanation:
      'The corner grows by Δt in width and 2Δt in height. Its area is 2(Δt)². Divide by Δt seconds to get 2Δt square units per second.',
  },
  cross: {
    title: 'Read a cross product in 3D',
    lead: 'Turn the plane, compare its projections, and follow each vector into the equation.',
    component: lazy(() => import('./CrossProduct')),
    prompt: 'What does the length of u × v measure?',
    choices: [
      'The sum of the vector lengths.',
      'The area of their parallelogram.',
      'The angle between the vectors.',
    ],
    correct: 1,
    explanation:
      'Its length is |u||v|sin θ, the area of the spanned parallelogram. Its direction is perpendicular to both vectors.',
  },
  inverse: {
    title: 'Construct a vector from its normal',
    lead: 'Move v until the rose normal matches the lavender target in direction and length.',
    component: lazy(() => import('./Inverse')),
    prompt: 'With u = (2,0,0), which component of v can change without changing u × v?',
    choices: ['The x component.', 'The y component.', 'The z component.'],
    correct: 0,
    explanation:
      'The part of v parallel to u contributes no cross product. In this setup u × v = (0, −2v𝓏, 2vᵧ).',
  },
  surface: {
    title: 'Read a surface through its cuts',
    lead: 'Move the cutting plane, then move the point along the resulting curve.',
    component: lazy(() => import('./Surface')),
    prompt: 'For f(x,y) = 0.28(x² − y²), what happens to the x slope at a fixed x when y changes?',
    choices: ['It changes sign.', 'It stays the same.', 'It becomes zero.'],
    correct: 1,
    explanation:
      'Holding y fixed while differentiating gives ∂f/∂x = 0.56x. For this particular surface the x slope is independent of y.',
  },
  sketch: {
    title: 'Sketch the derivative',
    lead: 'Read the original curve, draw its slopes, then compare. You can also place points with the keyboard.',
    component: lazy(() => import('./Sketch')),
    prompt:
      'The original curve is falling between x = −1 and x = 1. Where should its derivative lie there?',
    choices: ['Above zero.', 'On zero everywhere.', 'Below zero.'],
    correct: 2,
    explanation:
      'Falling output means negative local slope. The exact derivative 1.2x² − 1.2 is negative on that interval.',
  },
  microscope: {
    title: 'A mathematical microscope',
    lead: 'Rescale a shrinking patch. Compare a smooth curve with a corner that survives every zoom.',
    component: lazy(() => import('./Microscope')),
    prompt: 'What does the derivative predict for the rescaled smooth curve as the window shrinks?',
    choices: [
      'It approaches a line through the local origin.',
      'It always approaches a horizontal line.',
      'Its slope becomes infinite.',
    ],
    correct: 0,
    explanation:
      'The rescaled difference [f(a+ru)−f(a)]/r tends to f′(a)u. Its limiting slope need not be zero.',
  },
  counterexamples: {
    title: 'Continuity is not enough',
    lead: 'Compare left and right secants while preserving continuity at the point.',
    component: lazy(() => import('./Assumptions')),
    prompt: 'Why is |x| not differentiable at zero?',
    choices: [
      'It is discontinuous there.',
      'Its left and right slopes disagree.',
      'Its value at zero is undefined.',
    ],
    correct: 1,
    explanation:
      'Absolute value is continuous and equals zero at the origin, but its one-sided slopes are −1 and +1.',
  },
  pendulum: {
    title: 'Measure the pendulum',
    lead: 'Compare a nonlinear model with the small-angle approximation, then analyze angle observations.',
    component: lazy(() => import('./Pendulum')),
    prompt:
      'At a large release angle, how does the small-angle formula compare with this undamped model’s period?',
    choices: [
      'It predicts a shorter period.',
      'It predicts a longer period.',
      'The two periods are exactly equal.',
    ],
    correct: 0,
    explanation:
      'The nonlinear pendulum takes longer to complete a swing at large amplitude. The small-angle formula omits that amplitude dependence.',
  },
  harmonics: {
    title: 'One wave, three representations',
    lead: 'Follow the same amplitudes through a waveform, rotating vectors, and a spectrum.',
    component: lazy(() => import('./Lenses')),
    prompt: 'What equals the waveform value at the selected phase?',
    choices: [
      'The sum of all vector lengths.',
      'The final rotating-vector endpoint’s height.',
      'The largest harmonic amplitude.',
    ],
    correct: 1,
    explanation:
      'Each vector’s vertical component is aₖ sin(kt). Adding the vectors head to tail adds those components.',
  },
} as const;
export interface Experience {
  tools: ToolId[];
  first: ToolId | 'reading';
  readingLabel?: string;
}
export const experiences: Record<string, Experience> = {
  'geometric-derivatives': {
    tools: ['derivation', 'secant', 'sketch'],
    first: 'derivation',
    readingLabel: 'Five derivative rules',
  },
  'combining-functions': {
    tools: ['product'],
    first: 'product',
    readingLabel: 'Rule experiments and practice',
  },
  'la-cross-products': {
    tools: ['cross', 'inverse'],
    first: 'cross',
    readingLabel: 'Explanation and worked examples',
  },
  'la-cross-products-extended': {
    tools: ['cross', 'inverse'],
    first: 'cross',
    readingLabel: 'Explanation and worked examples',
  },
  limits: { tools: ['counterexamples'], first: 'reading', readingLabel: 'Approaches and limits' },
  'taylor-series': {
    tools: ['microscope'],
    first: 'reading',
    readingLabel: 'Taylor approximations',
  },
  'derivatives-and-transforms': {
    tools: ['microscope'],
    first: 'reading',
    readingLabel: 'Local transformations',
  },
  'local-linearity': { tools: ['microscope', 'counterexamples'], first: 'microscope' },
  'partial-derivatives': { tools: ['surface'], first: 'surface' },
  'pendulum-models': { tools: ['pendulum'], first: 'pendulum' },
  'harmonic-waves': { tools: ['harmonics'], first: 'harmonics' },
};
