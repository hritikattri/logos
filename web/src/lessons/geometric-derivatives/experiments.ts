import type { Variant } from './model';
export interface ExperimentDefinition {
  title: string;
  kicker: string;
  note: string;
  label: string;
  min: number;
  max: number;
  x: number;
  h: number;
  scope: string;
  legend: [string, string][];
  question: string;
  answers: string[];
  correct: number;
  feedback: string;
}
export const experiments = {
  square: {
    title: 'A side grows. An area responds.',
    kicker: 'Input: side length · Output: area',
    note: 'The two strips and the corner are the entire added area. Change x and h to inspect them.',
    label: 'Starting side length x',
    min: 0.6,
    max: 3,
    x: 2,
    h: 0.65,
    scope:
      'The length picture uses x > 0 and h > 0. Algebra extends the formula to all real x; the same exact expansion also works for negative h.',
    legend: [
      ['old', 'Original area x²'],
      ['teal', 'Two strips xh each'],
      ['pink', 'Corner h²'],
    ],
    question: 'Which pieces account for the new area exactly?',
    answers: ['Two strips and a corner', 'Only the two strips', 'Four strips'],
    correct: 0,
    feedback:
      'Each old edge contributes one x-by-h strip. Their missing meeting point is an h-by-h corner.',
  },
  cube: {
    title: 'Three directions. Three face slabs.',
    kicker: 'Input: side length · Output: volume',
    note: 'The full growth has 3 face slabs, 3 edge prisms, and 1 corner cube. Separate the pieces to inspect them.',
    label: 'Starting side length x',
    min: 0.8,
    max: 2.8,
    x: 1.8,
    h: 0.65,
    scope:
      'The drawing is an axonometric projection of positive lengths. Shown face areas are not volume measurements. The algebraic expansion works for every real x and h.',
    legend: [
      ['old', 'Original volume x³'],
      ['teal', '3 face slabs x²h'],
      ['gold', '3 edge prisms xh²'],
      ['pink', 'Corner h³'],
    ],
    question: 'Which new pieces have volume proportional to h, rather than h² or h³?',
    answers: ['The three face slabs', 'The three edge prisms', 'The corner cube'],
    correct: 0,
    feedback:
      'Each face slab has a fixed x-by-x footprint and thickness h, giving x²h. The edge prisms have two small dimensions; the corner has three.',
  },
  root: {
    title: 'The same square, read backwards.',
    kicker: 'Input: area · Output: side length',
    note: 'This time h is extra AREA. The much thinner side increase is Δs, not h.',
    label: 'Starting area x',
    min: 0.4,
    max: 5,
    x: 2,
    h: 0.7,
    scope:
      'Here x > 0. The square-root derivative is 1/(2√x) there. At x = 0 there is no finite right derivative. Our positive-h illustration approaches the same two-sided derivative for x > 0.',
    legend: [
      ['old', 'Original area x'],
      ['teal', 'Two strips s·Δs'],
      ['pink', 'Corner (Δs)²'],
    ],
    question: 'For the same small added area h, a larger starting square needs…',
    answers: [
      'A smaller side increase',
      'A larger side increase',
      'Exactly the same side increase',
    ],
    correct: 0,
    feedback:
      'A larger square has more edge length. The same extra area can be spread along that longer edge using a thinner strip.',
  },
  reciprocal: {
    title: 'Widen the rectangle. Keep its area.',
    kicker: 'Input: width · Output: height',
    note: 'Both rectangles have area 1. The added strip on the right exactly matches the area removed at the top.',
    label: 'Starting width x',
    min: 0.65,
    max: 3.2,
    x: 1.4,
    h: 0.65,
    scope:
      'The area picture uses x > 0. The reciprocal derivative is −1/x² for every x ≠ 0; algebra supplies the negative-x extension. h must not cross the singularity at x = 0.',
    legend: [
      ['old', 'Area shared by both'],
      ['pink', 'Area removed at the top'],
      ['teal', 'Equal area added at the right'],
    ],
    question:
      'When width increases but area stays fixed, what sign should the height’s derivative have?',
    answers: ['Negative', 'Positive', 'Zero'],
    correct: 0,
    feedback:
      'The height must fall as the width grows. That decrease is the geometric reason for the minus sign.',
  },
  sine: {
    title: 'A small arc becomes a vertical change.',
    kicker: 'Input: angle in radians · Output: height',
    note: 'P moves to Q on a unit circle. The arc has length h. The blue vertical segment is the exact change in sin x.',
    label: 'Starting angle x (radians)',
    min: -2.7,
    max: 2.7,
    x: 0.65,
    h: 0.65,
    scope:
      'Angles are in radians: unit-circle arc length then equals the angle change h. The final formula holds for every real x. Near the top of the circle, the vertical change becomes small even while the point keeps moving.',
    legend: [
      ['gold', 'Arc: length h'],
      ['teal', 'Chord: exact displacement'],
      ['blue', 'Vertical change Δy'],
      ['pink', 'Tangent displacement: approximation'],
    ],
    question: 'Near the very top of the circle, a tiny movement around the arc creates…',
    answers: [
      'Very little vertical change',
      'A vertical change equal to the arc',
      'The largest vertical change',
    ],
    correct: 0,
    feedback:
      'At the top, the tangent is horizontal. Most of the small motion changes the horizontal coordinate, so the vertical rate is near zero.',
  },
} satisfies Record<Variant, ExperimentDefinition>;
