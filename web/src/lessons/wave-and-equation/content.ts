import { readings } from './readings';
import { scenes } from './scenes';
import type { StudyChapter, StudyControl, Values } from '../../components/research/types';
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
  options: labels.map((l, i) => ({ label: l, value: values[i] })),
});

/** Readout formatting. Small magnitudes go exponential so SI values stay readable. */
export const number = (v: number) =>
  !Number.isFinite(v)
    ? '—'
    : Math.abs(v) < 1e-12
      ? '0'
      : Math.abs(v) < 1e-3 || Math.abs(v) >= 1e5
        ? v.toExponential(3)
        : Number(v.toFixed(4)).toString();

const readout = (items: Record<string, string | number>) =>
  Object.entries(items).map(([label, value]) => ({
    label,
    value: typeof value === 'number' ? number(value) : value,
  }));

const LAW_KINDS: m.AngleLaw[] = ['linear', 'quadratic', 'offset'];

const experiments: Pick<
  StudyChapter,
  'id' | 'act' | 'seconds' | 'scene' | 'controls' | 'presets' | 'measurements'
>[] = [
  {
    id: 'circle',
    act: 'I · What a wave is',
    seconds: 0,
    scene: scenes.circle,
    controls: [
      slider('theta', 'Angle θ (radians)', 0, 2 * Math.PI, 0.9, 0.01),
      menu('show', 'Show', ['The across only', 'Across and height'], [0, 1], 0),
    ],
    presets: [
      { label: 'Start of the turn (θ = 0)', values: { theta: 0 } },
      { label: 'Quarter turn', values: { theta: Math.PI / 2 } },
      { label: 'Half turn', values: { theta: Math.PI } },
    ],
    measurements: (v: Values) => {
      const c = Math.cos(v.theta),
        s = Math.sin(v.theta);
      return readout({
        'cos θ — the across': c,
        'sin θ — the height': s,
        'cos²θ + sin²θ': c * c + s * s,
        'Turns completed': v.theta / (2 * Math.PI),
      });
    },
  },
  {
    id: 'rate',
    act: 'I · What a wave is',
    seconds: 0,
    scene: scenes.rate,
    controls: [
      menu('law', 'Rule for accumulating angle', ['k · x', 'x²', 'k · x + φ'], [0, 1, 2], 0),
      slider('k', 'k (radians per metre)', 0.5, 4, 2, 0.05),
      slider('phi', 'φ (starting angle, radians)', 0, 2 * Math.PI, 0, 0.05),
    ],
    presets: [
      { label: 'A constant rate', values: { law: 0 } },
      { label: 'A changing rate (a chirp)', values: { law: 1 } },
      { label: 'Constant rate, shifted start', values: { law: 2, phi: 2 } },
    ],
    measurements: (v: Values) => {
      const kind = LAW_KINDS[v.law];
      const gaps = m.crestGaps(kind, v.k, v.phi, 3).filter(Number.isFinite);
      const even = m.gapsAreEqual(gaps);
      return readout({
        'Gap 1 → 2': gaps[0] ?? NaN,
        'Gap 2 → 3': gaps[1] ?? NaN,
        'Gap 3 → 4': gaps[2] ?? NaN,
        'Every gap equal?': even ? 'yes' : 'no',
        Wavelength: even ? `${number(gaps[0])} m` : 'none — it changes as you walk',
      });
    },
  },
  {
    id: 'k-lambda',
    act: 'I · What a wave is',
    seconds: 0,
    scene: scenes['k-lambda'],
    controls: [
      slider('lambda', 'Wavelength λ (metres)', 0.5, 8, 2, 0.1),
      slider('walk', 'Distance walked (metres)', 0, 8, 1, 0.05),
    ],
    presets: [
      { label: 'λ = 2 m, walk one metre', values: { lambda: 2, walk: 1 } },
      { label: 'Halve the wavelength', values: { lambda: 1, walk: 1 } },
      { label: 'A long lazy wave', values: { lambda: 8, walk: 1 } },
    ],
    measurements: (v: Values) => {
      const k = m.waveNumber(v.lambda);
      const angle = m.angleLaw('linear', v.walk, k);
      return readout({
        'Wavelength λ': `${number(v.lambda)} m`,
        'k = 2π / λ': `${number(k)} rad/m`,
        'Angle after walking': `${number(angle)} rad`,
        'Cycles completed': angle / (2 * Math.PI),
        'Height there': Math.cos(angle),
      });
    },
  },
  {
    id: 'omega-f',
    act: 'I · What a wave is',
    seconds: 0,
    scene: scenes['omega-f'],
    controls: [
      slider('f', 'Frequency f (hertz)', 0.25, 4, 3, 0.05),
      slider('t', 'Time elapsed (seconds)', 0, 4, 1, 0.02),
    ],
    presets: [
      { label: '3 Hz, after one second', values: { f: 3, t: 1 } },
      { label: 'A slow wave', values: { f: 0.5, t: 1 } },
    ],
    measurements: (v: Values) => {
      const omega = m.angularFrequency(v.f);
      return readout({
        'Frequency f': `${number(v.f)} Hz`,
        'Period T = 1 / f': `${number(m.periodOf(v.f))} s`,
        'ω = 2π f': `${number(omega)} rad/s`,
        'Angle after elapsed time': `${number(omega * v.t)} rad`,
        'Turns completed': (omega * v.t) / (2 * Math.PI),
      });
    },
  },
];

export const chapters: StudyChapter[] = experiments.map((e) => ({ ...e, ...readings[e.id] }));

export const glossary = [
  {
    term: 'Radian',
    meaning:
      'A unit of angle, measured by how far you travel around the rim of a circle of radius 1. One full turn is 2π radians — the circumference — exactly as it is 360 degrees.',
  },
  {
    term: 'Wavelength λ',
    meaning: 'The distance you walk before the pattern repeats. Metres per cycle.',
  },
  {
    term: 'Wavenumber k',
    meaning:
      'Radians of angle per metre walked, equal to 2π/λ. Not chosen — it is whatever makes the wavelength come out right.',
  },
  {
    term: 'Period T',
    meaning: 'The time one complete cycle takes. Seconds per cycle.',
  },
  {
    term: 'Angular frequency ω',
    meaning: 'Radians of angle per second, equal to 2π/T = 2πf. The time-axis twin of k.',
  },
  {
    term: 'Phase φ',
    meaning:
      'A fixed angle added at the start. It slides the wave sideways without changing its wavelength.',
  },
  {
    term: 'Chirp',
    meaning:
      'A signal whose wavelength changes as it goes, such as cos(x²). Real and useful — radar and bat sonar use it — but it has no single wavelength.',
  },
];
