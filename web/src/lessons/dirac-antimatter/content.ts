import { readings as chapterReadings } from './readings';
import { chapterContext } from './context';
import type { StudyChapter, StudyControl } from '../../components/research/types';
import { scenes } from './scenes';
import ReflectionLab from './reflections/Lab';
import * as m from './models';
const slider = (
  key: string,
  label: string,
  min: number,
  max: number,
  initial: number,
  step?: number,
): StudyControl => ({ key, label, min, max, initial, step });
const menu = (
  key: string,
  label: string,
  labels: string[],
  values: number[],
  initial = values[0],
): StudyControl => ({
  key,
  label,
  min: Math.min(...values),
  max: Math.max(...values),
  initial,
  options: labels.map((label, i) => ({ label, value: values[i] })),
});
export const number = (v: number) =>
  Math.abs(v) < 1e-10
    ? '0'
    : Math.abs(v) < 1e-4
      ? v.toExponential(2)
      : Number(v.toFixed(4)).toString();
const readings = (items: Record<string, string | number>) =>
  Object.entries(items).map(([label, value]) => ({
    label,
    value: typeof value === 'number' ? number(value) : value,
  }));
const experiments: Pick<
  StudyChapter,
  'id' | 'act' | 'seconds' | 'scene' | 'controls' | 'presets' | 'measurements' | 'Experiment'
>[] = [
  {
    id: 'energy',
    act: 'I · The problem',
    seconds: 0,
    scene: scenes.energy,
    controls: [slider('p', 'Momentum (in units of mc)', 0, 4, 0)],
    presets: [
      { label: 'Particle at rest', values: { p: 0 } },
      { label: 'Everyday-speed approximation', values: { p: 0.1 } },
      { label: 'Momentum comparable to mc', values: { p: 1 } },
      { label: 'Deep into the relativistic regime', values: { p: 3 } },
    ],
    measurements: (v) => {
      const e = m.energy(v.p);
      return readings({
        'Total energy / mc²': e.total,
        'Exact kinetic energy / mc²': e.kinetic,
        'Classical kinetic energy / mc²': e.classical,
        'Speed / c': e.speed,
      });
    },
  },
  {
    id: 'waves',
    act: 'I · The problem',
    seconds: 207,
    scene: scenes.waves,
    controls: [
      slider('k', 'Spatial frequency k', 0.4, 3, 1.3),
      slider('mass', 'Mass m (ℏ = 1)', 0.5, 3, 1),
      slider('time', 'Time t', 0, 8, 0),
    ],
    presets: [
      { label: 'Shorter wavelength', values: { k: 2.5 } },
      { label: 'Twice the mass', values: { mass: 2 } },
    ],
    measurements: (v) =>
      readings({
        'Momentum ℏk': v.k,
        'Angular frequency ω': (v.k * v.k) / (2 * v.mass),
        'Energy ℏω': (v.k * v.k) / (2 * v.mass),
        'Plane-wave |ψ|²': 1,
      }),
  },
  {
    id: 'initial-data',
    act: 'I · The problem',
    seconds: 661,
    scene: scenes['initial-data'],
    controls: [
      slider('velocity', 'Second oscillator’s initial velocity', -2, 2, 1),
      slider('mix', 'Negative-frequency amplitude b', 0, 1.8, 0.5),
      slider('time', 'Inspect the mixed mode at t', 0, 6, 0),
    ],
    measurements: (v) => {
      const k = m.kgMode(v.mix, v.time);
      return readings({
        'Both initial positions': 1,
        'Second initial velocity': v.velocity,
        'Mixed-mode |ψ(t)|²': k.modulus,
        'Conserved signed density (scaled)': k.density,
      });
    },
  },
  {
    id: 'linearize',
    act: 'II · A different kind of number',
    seconds: 661,
    scene: scenes.linearize,
    controls: [
      menu('a', 'Coefficient α', ['+1', '−1'], [1, -1]),
      menu('b', 'Coefficient β', ['+1', '−1'], [1, -1]),
      slider('p', 'Probe momentum p', -3, 3, 1),
    ],
    measurements: (v) => {
      const s = m.scalarSquare(v.a, v.b, v.p);
      return readings({
        '(αp + β)²': s.squared,
        'Required p² + 1': s.target,
        'Unwanted cross term': s.cross,
        'αβ + βα': 2 * v.a * v.b,
      });
    },
  },
  {
    id: 'reflections',
    act: 'II · A different kind of number',
    seconds: 661,
    scene: scenes.reflections,
    Experiment: ReflectionLab,
    controls: [
      slider('x', 'Arrow’s horizontal component', -2, 2, 1),
      slider('y', 'Arrow’s vertical component', -2, 2, 2),
      menu(
        'order',
        'Order of operations',
        ['Diagonal, then horizontal', 'Horizontal, then diagonal'],
        [0, 1],
      ),
      slider('step', 'Reveal the transformations', 0, 2, 0),
    ],
    measurements: (v) => {
      const r = m.reflect(v.x, v.y, v.order);
      return readings({
        'After the first action': `(${r.first.join(', ')})`,
        'Final vector': `(${r.final.join(', ')})`,
        'Reversing the order': 'negates the final vector',
      });
    },
  },
  {
    id: 'uncertainty',
    act: 'II · A different kind of number',
    seconds: 1047,
    scene: scenes.uncertainty,
    controls: [slider('sigma', 'Position spread Δx', 0.25, 2, 1)],
    presets: [
      { label: 'Localize the particle', values: { sigma: 0.3 } },
      { label: 'Sharpen the momentum', values: { sigma: 1.8 } },
    ],
    measurements: (v) =>
      readings({
        'Position standard deviation Δx': v.sigma,
        'Momentum standard deviation Δp': 1 / (2 * v.sigma),
        'Product Δx Δp': 0.5,
        'Lower bound ℏ / 2': 0.5,
      }),
  },
  {
    id: 'matrices',
    act: 'II · A different kind of number',
    seconds: 1047,
    scene: scenes.matrices,
    controls: [
      menu('dimension', 'Matrix size', ['2 × 2 attempt', '4 × 4 Dirac set'], [2, 4], 2),
      menu(
        'pair',
        'Inspect an anticommutator',
        ['αx with αy', 'αx with αz', 'αx with β', 'αy with αz', 'αy with β', 'αz with β'],
        [0, 1, 2, 3, 4, 5],
        2,
      ),
    ],
    measurements: (v) => {
      const a = m.matrices(v.dimension),
        pairs = [
          [0, 1],
          [0, 2],
          [0, 3],
          [1, 2],
          [1, 3],
          [2, 3],
        ],
        [i, j] = pairs[v.pair];
      return readings({
        'Largest entry of selected AB + BA': m.norm(m.anti(a[i], a[j])),
        'Passing distinct pairs': `${pairs.filter(([i, j]) => m.norm(m.anti(a[i], a[j])) < 1e-10).length} / 6`,
        'Squares equal identity': '4 / 4',
      });
    },
  },
  {
    id: 'spin',
    act: 'III · Meaning and evidence',
    seconds: 1254,
    scene: scenes.spin,
    controls: [
      slider('p', 'Momentum along z', 0, 3, 0),
      menu(
        'branch',
        'Energy branch',
        ['Positive-frequency electron mode', 'Negative-frequency mode'],
        [1, -1],
      ),
      menu('spin', 'Spin projection along z', ['Up (+ℏ/2)', 'Down (−ℏ/2)'], [1, -1]),
    ],
    presets: [
      { label: 'Inspect the rest basis', values: { p: 0 } },
      { label: 'Mix components by moving', values: { p: 2 } },
    ],
    measurements: (v) => {
      const s = m.spinor(v.p, v.spin, v.branch);
      return readings({
        'Mode energy E / mc²': s.energy,
        'Spin projection / ℏ': v.spin / 2,
        'Sum of component weights': s.probabilities.reduce((a, b) => a + b, 0),
        'Flip spin, same free energy': 'yes',
      });
    },
  },
  {
    id: 'sea',
    act: 'III · Meaning and evidence',
    seconds: 1461,
    scene: scenes.sea,
    controls: [
      menu(
        'hole',
        'Prepare the historical reference',
        ['Every shown negative state occupied', 'Remove one electron: make a hole'],
        [0, 1],
      ),
    ],
    measurements: (v) => {
      const s = m.sea(!!v.hole);
      return readings({
        'Charge change relative to filled reference': `${s.charge > 0 ? '+' : ''}${s.charge}e`,
        'Energy change in this toy level': s.energy,
        'Can another electron fill this vacancy?': v.hole ? 'yes' : 'no vacancy',
      });
    },
  },
  {
    id: 'tracks',
    act: 'III · Meaning and evidence',
    seconds: 1595,
    scene: scenes.tracks,
    controls: [
      menu('charge', 'Particle charge', ['Positive (+e)', 'Negative (−e)'], [1, -1]),
      menu('direction', 'Travel direction', ['Upward', 'Downward'], [1, -1]),
      slider('field', 'Magnetic-field magnitude', 0.7, 2, 1),
      slider('loss', 'Fractional momentum loss in plate', 0.2, 0.65, 0.4),
    ],
    measurements: (v) => {
      const t = m.track(2, v.field, v.charge, v.direction, v.loss);
      return readings({
        'Radius before plate (scaled)': t.before,
        'Radius after plate (scaled)': t.after,
        'Tighter-curving half': v.direction === 1 ? 'upper' : 'lower',
        'Charge × direction sign': v.charge * v.direction,
      });
    },
  },
  {
    id: 'time',
    act: 'IV · Interpretation and an open question',
    seconds: 1797,
    scene: scenes.time,
    controls: [
      menu(
        'reading',
        'Read the same oriented line as…',
        ['Forward-time positron', 'Reverse-oriented electron line'],
        [0, 1],
      ),
      slider('time', 'Scrub coordinate time', -2, 2, 0.8),
    ],
    measurements: (v) =>
      readings({
        'Detected positron energy': 'positive',
        'Time-axis direction': 'upward',
        'Arrow convention':
          v.reading === 0 ? 'opposite to positron motion' : 'electron line orientation',
        'Time phase (ε = ℏ = 1)': number(v.time),
      }),
  },
  {
    id: 'universe',
    act: 'IV · Interpretation and an open question',
    seconds: 1884,
    scene: scenes.universe,
    controls: [
      slider('p', 'Opposite incoming momenta ±p / mc', 0, 3, 0),
      slider('excess', 'Initial excess matter (per 100 pairs)', 0, 8, 1, 1),
      slider('fraction', 'Fraction of pairs annihilated', 0, 1, 1),
    ],
    presets: [
      { label: 'Perfectly balanced population', values: { excess: 0, fraction: 1 } },
      { label: 'A small excess survives', values: { excess: 1, fraction: 1 } },
    ],
    measurements: (v) => {
      const a = m.annihilation(v.p),
        l = m.leftovers(100, v.excess, v.fraction);
      return readings({
        'Energy per outgoing photon / mc²': a.photon,
        'Total energy / mc²': a.total,
        'Matter left (count model)': l.matter,
        'Antimatter left (count model)': l.antimatter,
        'Matter minus antimatter': l.difference,
      });
    },
  },
];
export const chapters: StudyChapter[] = experiments.map((experiment) => ({
  ...experiment,
  ...chapterReadings[experiment.id],
  context: chapterContext[experiment.id],
}));
export const glossary = [
  {
    term: 'Antiparticle',
    meaning:
      'A corresponding excitation with the same mass and reversed additive charges. Neutral antiparticles need not differ by electric charge; some particles, such as photons, are their own antiparticles.',
  },
  {
    term: 'Amplitude ψ',
    meaning:
      'A complex quantity used to calculate probabilities. Its real part can be negative; its squared magnitude cannot.',
  },
  {
    term: 'Operator',
    meaning:
      'A rule acting on a function or state, such as differentiating it or multiplying it by position.',
  },
  {
    term: 'Eigenstate',
    meaning: 'A state an operator returns multiplied by a number. That number is its eigenvalue.',
  },
  {
    term: 'Identity I',
    meaning:
      'The transformation that leaves every vector unchanged; the matrix counterpart of multiplying by 1.',
  },
  {
    term: 'Commutator [A,B]',
    meaning: 'AB − BA. A zero result means the order of these two operations does not matter.',
  },
  {
    term: 'Anticommutator {A,B}',
    meaning: 'AB + BA. A zero result means reversing the order changes the sign.',
  },
  {
    term: 'Spinor Ψ',
    meaning:
      'A multi-component amplitude with a particular transformation law under rotations and Lorentz transformations.',
  },
  {
    term: 'Frequency branch',
    meaning:
      'A sign choice in the time dependence of a mode. Its interpretation is not the same as the measured energy of an antiparticle.',
  },
  {
    term: 'Positron',
    meaning:
      'The electron’s antiparticle: the same mass, positive charge, and positive measured energy.',
  },
  {
    term: 'Model',
    meaning:
      'A deliberately limited representation. Its controls can test consequences within its assumptions; they do not establish those assumptions.',
  },
];
