import { determinant } from '../../science/algebra';
export { determinant } from '../../science/algebra';
import { trajectory } from '../../science/trajectory';
import { integrate } from '../../science/quadrature';
export { integrate } from '../../science/quadrature';
import type { LabSpec, LabValues, LabResult, Point } from './types';
export const teal = '#146d6b',
  plum = '#92436b',
  gold = '#916019',
  blue = '#345f91';
const fmt = (n: number, digits = 3) =>
  Number.isFinite(n)
    ? n !== 0 && Math.abs(n) < 0.5 * 10 ** -digits
      ? n.toExponential(2)
      : Number(n.toFixed(digits)).toString()
    : 'undefined';
const samples = (f: (x: number) => number, a: number, b: number, n = 200): Point[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const x = a + ((b - a) * i) / n;
    return [x, f(x)];
  });
export function binomial(n: number, k: number, p: number) {
  if (k < 0 || k > n) return 0;
  let choose = 1;
  for (let j = 1; j <= k; j++) choose *= (n - j + 1) / j;
  return choose * p ** k * (1 - p) ** (n - k);
}
export function posterior(prior: number, sensitivity: number, falsePositive: number) {
  const evidence = prior * sensitivity + (1 - prior) * falsePositive;
  return evidence > 0 ? (prior * sensitivity) / evidence : null;
}
export function markovStep(p: number, a: number, b: number) {
  return p * (1 - a) + (1 - p) * b;
}
export function heatValue(x: number, t: number, k: number, harmonic: number) {
  return (
    Math.sin(Math.PI * x) * Math.exp(-k * Math.PI ** 2 * t) +
    0.4 * Math.sin(harmonic * Math.PI * x) * Math.exp(-k * (harmonic * Math.PI) ** 2 * t)
  );
}
export function phaseSum(phases: number[]) {
  const x = phases.reduce((s, p) => s + Math.cos(p), 0),
    y = phases.reduce((s, p) => s + Math.sin(p), 0);
  return { x, y, intensity: (x * x + y * y) / phases.length ** 2 };
}
export function buildModel(spec: LabSpec, raw: LabValues): LabResult {
  const v = raw,
    n = (key: string, fallback: number) => v[key] ?? fallback;
  const result: LabResult = {
    x: [-4, 4],
    y: [-3, 3],
    xLabel: 'x',
    yLabel: 'y',
    curves: [],
    readouts: [],
    explanation: '',
  };
  const read = (
    label: string,
    value: number | string,
    calculation?: { formula: string; explanation: string },
  ) =>
    result.readouts.push({
      label,
      value: typeof value === 'number' ? fmt(value) : value,
      ...(calculation ? { calculation } : {}),
    });
  const curve = (label: string, points: Point[], color = teal, dash = false) =>
    result.curves.push({ label, points, color, dash });
  const arrow = (label: string, to: Point, color = teal, from: Point = [0, 0]) =>
    (result.arrows ??= []).push({ label, to, color, from });
  if (spec.kind === 'linear') {
    const a = n('a', 1),
      b = n('b', 1),
      c = n('c', 0),
      d = n('d', 1),
      t = n('blend', 1),
      x = n('x', 1),
      y = n('y', 1);
    const apply = ([u, w]: Point): Point => [
      (1 - t) * u + t * (a * u + b * w),
      (1 - t) * w + t * (c * u + d * w),
    ];
    result.x = [-6, 6];
    result.y = [-5, 5];
    for (let i = -3; i <= 3; i++) {
      curve(
        'Original grid',
        [
          [i, -3],
          [i, 3],
        ],
        '#cdd4d0',
        true,
      );
      curve(
        'Original grid',
        [
          [-3, i],
          [3, i],
        ],
        '#cdd4d0',
        true,
      );
      if (spec.mode !== 'vectors') {
        curve('Transformed grid', [apply([i, -3]), apply([i, 3])], '#809c9c');
        curve('Transformed grid', [apply([-3, i]), apply([3, i])], '#809c9c');
      }
    }
    const det = determinant(a, b, c, d),
      p = apply([x, y]);
    result.polygons = [
      {
        label: 'Image of the unit square',
        points: [[0, 0], apply([1, 0]), apply([1, 1]), apply([0, 1])],
        color: teal,
      },
    ];
    arrow('First column', apply([1, 0]), teal);
    arrow('Second column', apply([0, 1]), plum);
    if (spec.mode === 'basis') arrow('Fixed vector (old coordinates)', [x, y], blue);
    else {
      arrow('Input vector', [x, y], gold);
      arrow('Mapped vector', p, blue);
    }
    read('A · (x, y)', `(${fmt(a * x + b * y)}, ${fmt(c * x + d * y)})`);
    read('det A', det, {
      formula: `${fmt(a)} × ${fmt(d)} − ${fmt(b)} × ${fmt(c)} ≈ ${fmt(det)}`,
      explanation:
        'For the complete 2 × 2 matrix, ad − bc is the signed area multiplier. Zero means the two column directions fail to span a unit area.',
    });
    if (spec.mode === 'composition') {
      const ab: Point = [a * x + b * y, c * x + d * y];
      const ba: Point = [a * x + b * (x + y), c * x + d * (x + y)];
      // Compare A after the fixed shear B(x,y)=(x,x+y), and B after A.
      arrow('A after B', ba, gold);
      arrow('B after A', [ab[0], ab[0] + ab[1]], plum);
      read('AB · v', `(${fmt(ba[0])}, ${fmt(ba[1])})`);
      read('BA · v', `(${fmt(ab[0])}, ${fmt(ab[0] + ab[1])})`);
      result.explanation =
        'Gold applies the fixed vertical shear B first, then your matrix A. Plum reverses that order. The teal grid shows A alone; interpolation is a visual transition, not matrix exponentiation.';
    } else if (spec.mode === 'basis') {
      read(
        'Coordinates in this basis',
        Math.abs(det) < 1e-8
          ? 'No unique coordinates'
          : `(${fmt((d * x - b * y) / det)}, ${fmt((-c * x + a * y) / det)})`,
      );
      result.explanation =
        'The two columns are the proposed basis arrows. Coordinates tell how much of each arrow makes the fixed vector (x,y). When the arrows align, they cannot describe the whole plane.';
    } else if (spec.mode === 'eigen') {
      const disc = (a + d) ** 2 - 4 * det;
      read('Trace', a + d);
      read(
        'Eigenvalues',
        disc >= 0
          ? `${fmt((a + d + Math.sqrt(disc)) / 2)}, ${fmt((a + d - Math.sqrt(disc)) / 2)}`
          : `${fmt((a + d) / 2)} ± ${fmt(Math.sqrt(-disc) / 2)}i`,
      );
      read('Direction test: det(v,Av)', determinant(x, p[0], y, p[1]));
      result.explanation =
        'Adjust the test vector until its original and transformed directions align. A zero direction test identifies a candidate eigenvector only when the input vector is nonzero. Complex eigenvalues give no real eigendirection.';
    } else {
      read('Original vector', `(${fmt(x)}, ${fmt(y)})`);
      result.explanation =
        Math.abs(det) < 1e-8
          ? 'The full matrix collapses area to zero. Different input vectors can land at the same output; a two-sided inverse does not exist.'
          : 'The columns show where the original coordinate arrows land. The parallelogram records signed area; a negative determinant reverses orientation.';
    }
    if (spec.controls.some((c) => c.key === 'blend'))
      read('Displayed transition', `${fmt(100 * t, 0)}%`);
    if (spec.mode === 'vectors') {
      result.arrows = [];
      result.polygons = [];
      result.readouts = [];
      const first: Point = [a * x, c * x];
      arrow('First scaled direction', first, teal);
      arrow('Second scaled direction', p, plum, first);
      arrow('Combined displacement', p, blue);
      read('First piece', `(${fmt(first[0])}, ${fmt(first[1])})`);
      read('Second piece', `(${fmt(b * y)}, ${fmt(d * y)})`);
      read('Combined displacement', `(${fmt(p[0])}, ${fmt(p[1])})`);
      result.explanation =
        'Teal is x copies of the first direction. Plum adds y copies of the second direction, starting at the teal tip. Blue joins the origin to the final destination. Negative coefficients reverse a piece.';
    }
  } else if (spec.kind === 'space') {
    const theta = (n('angle', 30) * Math.PI) / 180,
      z = n('z', 1),
      x = n('x', 1),
      y = n('y', 1);
    const project = ([a, b, c]: number[]): Point => [a - 0.55 * b, 0.3 * b + c];
    result.x = [-4, 4];
    result.y = [-4, 4];
    result.xLabel = 'oblique view';
    result.yLabel = '';
    const axes = [
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, 1],
    ];
    const transform = ([a, b, c]: number[]) =>
      spec.mode === 'embedding'
        ? [a, b, a + b]
        : [
            a * Math.cos(theta) - b * Math.sin(theta),
            a * Math.sin(theta) + b * Math.cos(theta),
            z * c,
          ];
    for (const [i, e] of axes.entries()) {
      arrow(['x axis', 'y axis', 'z axis'][i], project(e), [teal, plum, blue][i]);
      arrow(['Mapped x', 'Mapped y', 'Mapped z'][i], project(transform(e)), gold);
    }
    const p = spec.mode === 'embedding' ? [x, y, x + y] : transform([1, 1, 1]);
    arrow('Output', project(p), blue);
    read('Output coordinates', `(${p.map((a) => fmt(a)).join(', ')})`);
    read(
      spec.mode === 'embedding' ? 'Input dimension' : 'Volume multiplier',
      spec.mode === 'embedding' ? '2 → 3' : z,
    );
    result.explanation =
      'This is a fixed oblique projection of a three-dimensional coordinate model. Apparent screen angles and lengths are distorted; the numerical coordinates give the actual result.';
  } else if (spec.kind === 'dot') {
    const angle = (n('angle', 45) * Math.PI) / 180,
      length = n('length', 2),
      x = n('x', 1.5),
      y = n('y', 1);
    const w: Point = [length * Math.cos(angle), length * Math.sin(angle)],
      dot = w[0] * x + w[1] * y;
    result.x = [-5, 5];
    result.y = [-5, 5];
    arrow('Input v', [x, y], blue);
    arrow('Measuring vector w', w, teal);
    const projection: Point = [(dot / length) * Math.cos(angle), (dot / length) * Math.sin(angle)];
    arrow('Projection', projection, plum);
    curve('Projection guide', [[x, y], projection], plum, true);
    read('w · v', dot, {
      formula: `${fmt(w[0])} × ${fmt(x)} + ${fmt(w[1])} × ${fmt(y)} ≈ ${fmt(dot)}`,
      explanation:
        'Multiply matching coordinates and add. This is the measuring vector’s length times the signed projection of the input.',
    });
    read('Signed projection length', dot / length);
    read('Row map', `(${fmt(w[0])}, ${fmt(w[1])}) · (${fmt(x)}, ${fmt(y)})`);
    result.explanation =
      'The plum arrow is the signed projection onto w. The dot product multiplies that projection length by the length of w. A negative value means opposite alignment.';
  } else if (spec.kind === 'cross') {
    const angle = (n('angle', 60) * Math.PI) / 180,
      u = n('u', 2),
      w = n('v', 1.5),
      z = n('z', 0);
    const a = [u, 0, z],
      b = [w * Math.cos(angle), w * Math.sin(angle), 0],
      cross = [-z * b[1], z * b[0], u * b[1]];
    const proj = ([x, y, z]: number[]): Point => [x - 0.45 * y, 0.3 * y + z];
    result.x = [-5, 5];
    result.y = [-4, 4];
    result.xLabel = 'oblique x/y';
    result.yLabel = 'height';
    arrow('u', proj(a), teal);
    arrow('v', proj(b), plum);
    arrow('u × v', proj(cross), blue);
    result.polygons = [
      {
        label: 'Spanned parallelogram',
        points: [[0, 0], proj(a), proj(a.map((x, i) => x + b[i])), proj(b)],
        color: teal,
      },
    ];
    read('u × v', `(${cross.map((x) => fmt(x)).join(', ')})`);
    read('Area', Math.hypot(...cross), {
      formula: `√(${cross.map((x) => `(${fmt(x)})²`).join(' + ')}) ≈ ${fmt(Math.hypot(...cross))}`,
      explanation:
        'The length of the cross-product vector equals the parallelogram’s area. The square root gives a nonnegative length.',
    });
    read(
      'Dot with u',
      cross.reduce((s, x, i) => s + x * a[i], 0),
    );
    read(
      'Dot with v',
      cross.reduce((s, x, i) => s + x * b[i], 0),
    );
    result.explanation =
      'The blue vector is perpendicular to both input vectors in 3D; the two dot checks verify it even when the oblique drawing is deceptive. Its length is area, and swapping the inputs reverses its direction.';
  } else if (spec.kind === 'polynomial') {
    const a = n('a', 1),
      b = n('b', -1),
      c = n('c', 0.5);
    curve(
      'p(x)',
      samples((x) => a + b * x + c * x * x, -2, 2),
      teal,
    );
    curve(
      'Derivative',
      samples((x) => b + 2 * c * x, -2, 2),
      plum,
    );
    result.x = [-2, 2];
    result.y = [-5, 5];
    read('Polynomial coefficients', `(${fmt(a)}, ${fmt(b)}, ${fmt(c)})`);
    read('Derivative coefficients', `(${fmt(b)}, ${fmt(2 * c)}, 0)`);
    result.explanation =
      'Coefficients are coordinates in the basis 1,x,x². Differentiation maps one coefficient vector to another linearly; constant polynomials lie in its null space.';
  } else if (spec.kind === 'flow') {
    const time = n('time', 3),
      rate = n('rate', 0.3),
      omega = n('omega', 1),
      start = n('start', 1);
    if (spec.mode === 'growth') {
      result.x = [0, 12];
      result.y = [0, Math.max(5, start, start * Math.exp(rate * 12)) * 1.1];
      curve(
        'Population',
        samples((t) => start * Math.exp(rate * t), 0, 12),
      );
      read('Population at t', start * Math.exp(rate * time));
      read(
        'Doubling time',
        rate > 0 ? fmt(Math.log(2) / rate) : 'No doubling for nonpositive rate',
      );
      result.explanation =
        'A constant proportional growth rate produces a curve whose absolute slope grows with its height. This is an illustrative population model with a fixed rate, not a forecast of any outbreak.';
    } else if (spec.mode === 'pendulum') {
      const dt = 0.01;
      const points = trajectory(
        { angle: start, speed: 0 },
        (s) => {
          const speed = s.speed + (-Math.sin(s.angle) - rate * s.speed) * dt;
          return { angle: s.angle + speed * dt, speed };
        },
        (s) => [s.angle, s.speed] as Point,
        { steps: 1201 },
      );
      result.x = [-3.5, 3.5];
      result.y = [-2.5, 2.5];
      result.xLabel = 'angle θ (rad)';
      result.yLabel = 'angular velocity';
      curve('Phase trajectory', points);
      read('Damping', rate);
      read('Initial angle', start);
      result.explanation =
        'Each point specifies both angle and angular velocity. This is a time-stepped approximation of θ″ + damping·θ′ + sin θ = 0, using nondimensional time and a small semi-implicit Euler step.';
    } else {
      result.x = [-4, 4];
      result.y = [-4, 4];
      curve(
        'Trajectory',
        Array.from({ length: 241 }, (_, i) => {
          const t = (time * i) / 240;
          return [
            start * Math.exp(rate * t) * Math.cos(omega * t),
            start * Math.exp(rate * t) * Math.sin(omega * t),
          ] as Point;
        }),
      );
      const r = start * Math.exp(rate * time);
      arrow('Current state', [r * Math.cos(omega * time), r * Math.sin(omega * time)]);
      read('Radius', r);
      read('Phase (radians)', omega * time);
      read('Time', time);
      result.explanation =
        'The real part of the exponent controls radial growth; its imaginary part controls rotation. The same motion solves a real two-component linear differential equation.';
    }
    if (spec.mode === 'growth') {
      result.xLabel = 'time';
      result.yLabel = 'population';
    }
  } else if (spec.kind === 'heat') {
    const time = n('time', 0.1),
      k = n('diffusivity', 0.3),
      h = Math.round(n('harmonic', 3));
    result.x = [0, 1];
    result.y = [-1.5, 1.5];
    result.xLabel = 'position along rod';
    result.yLabel = 'temperature above bath';
    curve(
      'Initial profile',
      samples((x) => heatValue(x, 0, k, h), 0, 1),
      plum,
      true,
    );
    curve(
      'Current profile',
      samples((x) => heatValue(x, time, k, h), 0, 1),
      teal,
    );
    read('Fundamental amplitude', Math.exp(-k * Math.PI ** 2 * time), {
      formula: `exp(−${fmt(k)} × π² × ${fmt(time)}) ≈ ${fmt(Math.exp(-k * Math.PI ** 2 * time))}`,
      explanation:
        'The fundamental sine mode starts with amplitude one. Diffusivity and elapsed time determine its exponential decay.',
    });
    read(`Mode ${h} amplitude`, 0.4 * Math.exp(-k * (h * Math.PI) ** 2 * time));
    result.explanation =
      'Both rod ends are held at the bath temperature. Each sine mode is an exact solution for this boundary condition; fine-scale modes decay faster because their curvature is greater. Heat can leave through the ends.';
  } else if (spec.kind === 'fourier') {
    const terms = Math.round(n('terms', 5)),
      time = n('time', 0),
      rate = n('rate', 0.03);
    result.x = [-Math.PI, Math.PI];
    result.y = [-1.5, 1.5];
    result.xLabel = 'position x (rad)';
    result.yLabel = 'height';
    curve(
      'Square-wave target',
      samples((x) => (x < 0 ? -1 : 1), -Math.PI, Math.PI),
      plum,
      true,
    );
    curve(
      'Finite sine sum',
      samples(
        (x) =>
          Array.from({ length: terms }, (_, i) => 2 * i + 1).reduce(
            (s, k) => s + (((4 / Math.PI) * Math.sin(k * x)) / k) * Math.exp(-rate * k * k * time),
            0,
          ),
        -Math.PI,
        Math.PI,
      ),
    );
    read('Odd harmonics included', terms);
    read('Highest frequency', 2 * terms - 1);
    read('Heat evolution time', time);
    result.explanation =
      'At time zero this is a finite Fourier approximation to a periodic square wave. At jumps it approaches the midpoint; adding harmonics narrows the overshoot region. Positive heat time damps each frequency separately.';
  } else if (spec.kind === 'laplace') {
    const sigma = n('sigma', 0.8),
      omega = n('omega', 1),
      freq = n('frequency', 1),
      damping = n('damping', 0.3);
    result.x = [0, 12];
    result.y = [-1.6, 1.6];
    result.xLabel = 'time t';
    result.yLabel = 'signal / weighted signal';
    curve(
      'Signal',
      samples((t) => Math.cos(freq * t) * Math.exp(-damping * t), 0, 12),
      plum,
      true,
    );
    curve(
      'Weighted real integrand',
      samples(
        (t) => Math.exp(-(sigma + damping) * t) * Math.cos(freq * t) * Math.cos(omega * t),
        0,
        12,
      ),
    );
    const real = integrate(
        (t) => Math.exp(-(sigma + damping) * t) * Math.cos(freq * t) * Math.cos(omega * t),
        0,
        12,
      ),
      imag = integrate(
        (t) => -Math.exp(-(sigma + damping) * t) * Math.cos(freq * t) * Math.sin(omega * t),
        0,
        12,
      );
    read(
      'Finite-window transform',
      `${fmt(real)} ${imag >= 0 ? '+' : '−'} ${fmt(Math.abs(imag))}i`,
    );
    read('Exponential weight σ', sigma);
    read('Analyzing angular frequency ω', omega);
    result.explanation =
      'The readout integrates only 0 ≤ t ≤ 12, using Simpson quadrature. The infinite Laplace integral requires convergence; finite values from this window do not certify it. For this decaying cosine, convergence requires σ + damping > 0.';
  } else if (spec.kind === 'bayes') {
    const p = n('prior', 0.01),
      s = n('sensitivity', 0.99),
      f = n('false-positive', 0.05),
      post = posterior(p, s, f);
    result.x = [0, 1];
    result.y = [0, 1];
    result.xLabel = 'population fraction';
    result.yLabel = 'test-positive fraction within group';
    result.polygons = [
      {
        label: 'True positives',
        points: [
          [0, 0],
          [p, 0],
          [p, s],
          [0, s],
        ],
        color: teal,
      },
      {
        label: 'False positives',
        points: [
          [p, 0],
          [1, 0],
          [1, f],
          [p, f],
        ],
        color: plum,
      },
    ];
    read('True positives per 10,000', 10000 * p * s, {
      formula: `10,000 × ${fmt(p)} × ${fmt(s)} ≈ ${fmt(10000 * p * s)}`,
      explanation:
        'Start with the population, keep the fraction with the condition, then keep the fraction of that group that tests positive.',
    });
    read('False positives per 10,000', 10000 * (1 - p) * f, {
      formula: `10,000 × (1 − ${fmt(p)}) × ${fmt(f)} ≈ ${fmt(10000 * (1 - p) * f)}`,
      explanation:
        'Start with those without the condition, then apply the false-positive rate to that group.',
    });
    read(
      'P(condition | positive)',
      post === null ? 'Undefined: no positive results' : `${fmt(100 * post)}%`,
      {
        formula:
          post === null
            ? 'No positive results to condition on'
            : `${fmt(p * s)} ÷ (${fmt(p * s)} + ${fmt((1 - p) * f)}) ≈ ${fmt(post)}`,
        explanation:
          'Divide true positives by all positives. The result is undefined when both positive groups have zero probability. The formula shows a fraction; the readout expresses it as a percentage.',
      },
    );
    read('Bayes factor', f > 0 ? fmt(s / f) : 'Infinite if sensitivity > 0');
    result.explanation =
      'Teal and plum areas both belong in the positive-result population. Compare their areas, not just their heights. These are hypothetical test rates for studying probability, not clinical advice.';
  } else if (spec.kind === 'distribution') {
    const mode = spec.mode;
    if (mode === 'binomial' || mode === 'clt') {
      const count = Math.round(n('trials', 12)),
        p = n('probability', 0.4),
        mu = count * p,
        sd = Math.sqrt(count * p * (1 - p)),
        standard = mode === 'clt';
      result.x = standard ? [-4, 4] : [-0.5, count + 0.5];
      result.y = [0, standard ? 0.55 : 0.55];
      result.xLabel = standard ? 'standardized sum (K−np)/√np(1−p)' : 'successes K';
      result.yLabel = standard ? 'probability per standardized unit' : 'probability mass';
      const bars: Point[] = Array.from({ length: count + 1 }, (_, k) => [
        standard ? (k - mu) / sd : k,
        binomial(count, k, p) * (standard ? sd : 1),
      ]);
      result.y = [0, Math.max(standard ? 0.45 : 0.1, ...bars.map((p) => p[1])) * 1.15];
      for (const [x, y] of bars)
        curve(
          'Binomial mass',
          [
            [x, 0],
            [x, y],
          ],
          teal,
        );
      if (standard)
        curve(
          'Standard normal density',
          samples((x) => Math.exp((-x * x) / 2) / Math.sqrt(2 * Math.PI), -4, 4),
          plum,
        );
      read('Mean of K', mu, {
        formula: `${count} × ${fmt(p)} = ${fmt(mu)}`,
        explanation:
          'Each independent Bernoulli trial contributes its success probability to the expected total count.',
      });
      read('Standard deviation of K', sd, {
        formula: `√(${count} × ${fmt(p)} × (1 − ${fmt(p)})) ≈ ${fmt(sd)}`,
        explanation:
          'Independent Bernoulli variances add. Taking their square root converts the total variance to a standard deviation.',
      });
      read(
        'Total probability',
        bars.reduce((s, [, y]) => s + y / (standard ? sd : 1), 0),
      );
      const k = Math.round(n('successes', Math.round(mu)));
      if (!standard) read(`P(K = ${k})`, binomial(count, k, p));
      result.explanation = standard
        ? 'Vertical masses are scaled by the standardized spacing so their total area is one. The normal curve approximates an increasing number of independent, identically distributed Bernoulli terms; it is not an exact finite-n equality.'
        : 'Each bar is one exact binomial probability. The model assumes independent trials with an unchanging success probability. More than n successes has probability zero.';
    } else if (mode === 'density') {
      const successes = Math.round(n('successes', 7)),
        failures = Math.round(n('failures', 3)),
        a = successes + 1,
        b = failures + 1;
      const unnormalized = (x: number) => x ** (a - 1) * (1 - x) ** (b - 1),
        normalizer = integrate(unnormalized, 0, 1),
        pdf = (x: number) => unnormalized(x) / normalizer;
      const lo = n('lower', 0.6),
        hi = n('upper', 0.8),
        left = Math.min(lo, hi),
        right = Math.max(lo, hi);
      result.x = [0, 1];
      result.y = [0, Math.max(...samples(pdf, 0, 1).map((p) => p[1])) * 1.15];
      result.xLabel = 'unknown success probability p';
      result.yLabel = 'posterior density';
      curve('Posterior density', samples(pdf, 0, 1));
      result.polygons = [
        {
          label: 'Probability in selected interval',
          points: [[left, 0], ...samples(pdf, left, right), [right, 0]],
          color: teal,
        },
      ];
      read('Posterior parameters', `Beta(${a}, ${b})`);
      read('Posterior mean', a / (a + b));
      read('Selected interval probability', integrate(pdf, left, right));
      result.explanation =
        'A uniform prior and independent Bernoulli observations give this beta posterior. The shaded area is a probability; the curve height alone is a density. Endpoints are ordered automatically.';
    } else {
      const radius = n('radius', 2);
      result.x = [-4, 4];
      result.y = [0, 1.2];
      result.xLabel = 'x';
      result.yLabel = 'exp(−x²)';
      curve(
        'Gaussian shape',
        samples((x) => Math.exp(-x * x), -4, 4),
      );
      result.polygons = [
        {
          label: 'Finite interval area',
          points: [[-radius, 0], ...samples((x) => Math.exp(-x * x), -radius, radius), [radius, 0]],
          color: teal,
        },
      ];
      read(
        'Area from −R to R',
        integrate((x) => Math.exp(-x * x), -radius, radius),
      );
      read('Whole-line area √π', Math.sqrt(Math.PI));
      read('2D disk integral', Math.PI * (1 - Math.exp(-radius * radius)));
      result.explanation =
        'The shaded one-dimensional area is truncated at ±R. Squaring the whole-line integral gives a rotationally symmetric 2D surface; its radial slices yield π. The disk and square cutoffs describe different finite regions.';
    }
  } else if (spec.kind === 'convolution') {
    if (spec.mode === 'gaussian') {
      const s1 = n('sigma-one', 1),
        s2 = n('sigma-two', 1),
        mu = n('mean', 1),
        sigma = Math.hypot(s1, s2);
      result.x = [-8, 8];
      result.y = [0, 0.9];
      result.xLabel = 'value';
      result.yLabel = 'density';
      const density = (x: number, m: number, s: number) =>
        Math.exp(-0.5 * ((x - m) / s) ** 2) / (s * Math.sqrt(2 * Math.PI));
      curve(
        'X',
        samples((x) => density(x, 0, s1), -8, 8),
        teal,
      );
      curve(
        'Y',
        samples((x) => density(x, mu, s2), -8, 8),
        plum,
      );
      curve(
        'X+Y',
        samples((x) => density(x, mu, sigma), -8, 8),
        blue,
      );
      read('Sum mean', mu);
      read('Sum variance', s1 * s1 + s2 * s2, {
        formula: `${fmt(s1)}² + ${fmt(s2)}² ≈ ${fmt(s1 * s1 + s2 * s2)}`,
        explanation:
          'The two input distributions are independent. Their variances add; squaring converts each input standard deviation to a variance.',
      });
      read('Sum standard deviation', sigma);
      result.explanation =
        'These curves are analytic whole-line Gaussian densities, shown in a finite window. The sum formula assumes independence. Standard deviations combine in quadrature; variances add.';
    } else {
      const total = Math.round(n('sum', 7)),
        sides = Math.round(n('sides', 6));
      result.x = [0.5, 2 * sides + 0.5];
      result.y = [0, 1];
      result.xLabel = 'sum of two independent dice';
      result.yLabel = 'probability mass';
      const counts = Array.from({ length: 2 * sides + 1 }, (_, s) =>
        Math.max(0, Math.min(sides, s - 1) - Math.max(1, s - sides) + 1),
      );
      for (let s = 2; s <= 2 * sides; s++)
        curve(
          s === total ? 'Selected sum' : 'Other sums',
          [
            [s, 0],
            [s, counts[s] / sides ** 2],
          ],
          s === total ? plum : teal,
        );
      const valid = Array.from({ length: sides }, (_, i) => [i + 1, total - i - 1]).filter(
        ([, b]) => b >= 1 && b <= sides,
      );
      read('Selected sum', total);
      read(
        'Contributing pairs',
        valid.length ? valid.map((p) => `(${p.join(',')})`).join(' ') : 'None',
      );
      read('Selected probability', valid.length / sides ** 2);
      result.explanation =
        'Each pair of die faces has equal probability. A convolution groups the product probabilities along one constant-sum diagonal. Change the target sum to see which pairs contribute.';
    }
  } else if (spec.kind === 'markov') {
    const a = n('a', 0.2),
      b = n('b', 0.3),
      p0 = n('initial', 1),
      steps = Math.round(n('steps', 20));
    result.x = [0, 40];
    result.y = [0, 1];
    result.xLabel = 'transition step';
    result.yLabel = 'probability of state A';
    let p = p0;
    const points: Point[] = [[0, p]];
    for (let i = 1; i <= 40; i++) {
      p = markovStep(p, a, b);
      points.push([i, p]);
    }
    curve('Probability of A', points);
    read('P(A) at selected step', points[steps][1]);
    read('Stationary P(A)', a + b > 0 ? fmt(b / (a + b)) : 'Any initial distribution');
    read('Transition row A', `A: ${fmt(1 - a)} · B: ${fmt(a)}`);
    read('Transition row B', `A: ${fmt(b)} · B: ${fmt(1 - b)}`);
    result.explanation =
      'a is P(B next | A now); b is P(A next | B now). A stationary distribution need not be approached: setting a=b=1 makes the chain alternate forever. Both zero leaves the initial distribution unchanged.';
  } else if (spec.kind === 'entropy') {
    const count = Math.round(n('particles', 20)),
      hot = n('hot', 600),
      cold = n('cold', 300);
    result.x = [-0.5, count + 0.5];
    result.y = [0, 0.3];
    result.xLabel = 'particles in left half';
    result.yLabel = 'fraction of arrangements';
    result.y = [0, binomial(count, Math.floor(count / 2), 0.5) * 1.15];
    for (let k = 0; k <= count; k++)
      curve('Multiplicity / total', [
        [k, 0],
        [k, binomial(count, k, 0.5)],
      ]);
    read('Ways to split equally', fmt(binomial(count, Math.floor(count / 2), 0.5) * 2 ** count, 0));
    read('Probability all left', 2 ** -count);
    read(
      'Carnot efficiency',
      hot > cold ? `${fmt(100 * (1 - cold / hot))}%` : 'A heat engine needs a hotter source',
    );
    read(
      'Total entropy for 1 J hot → cold',
      hot > cold ? `${fmt(1 / cold - 1 / hot, 6)} J/K` : 'Use hot > cold',
    );
    result.explanation =
      'The particle-count model counts independent left/right arrangements, not a simulation of molecular dynamics. The separate heat-engine readout uses ideal reservoirs at absolute temperatures in kelvin.';
  } else if (spec.kind === 'horizon') {
    const r = n('radius', 2),
      mass = n('mass', 1);
    result.x = [0, 6];
    result.y = [-2, 2];
    result.xLabel = 'r / Schwarzschild radius';
    result.yLabel = 'outgoing radial speed / c';
    curve(
      'Outgoing light in river coordinates',
      samples((x) => 1 - 1 / Math.sqrt(x), 0.15, 6),
    );
    curve(
      'Horizon',
      [
        [1, -2],
        [1, 2],
      ],
      plum,
      true,
    );
    result.dots = [{ label: 'Selected radius', point: [r, 1 - 1 / Math.sqrt(r)], color: blue }];
    read('Outgoing dr/dt ÷ c', 1 - 1 / Math.sqrt(r));
    read('Schwarzschild radius', `${fmt(2.95325 * mass)} km`);
    read(
      'Static clock rate / far-away clock',
      r > 1 ? fmt(Math.sqrt(1 - 1 / r)) : 'No static observer at or inside horizon',
    );
    result.explanation =
      'Ingoing Painlevé–Gullstrand coordinates give outgoing radial null speed c(1−√(rₛ/r)). Local light still travels at c. The horizontal axis is scaled by rₛ; mass changes kilometers, not the normalized curve. This model does not demonstrate a wormhole.';
  } else if (spec.kind === 'electricity') {
    const voltage = n('voltage', 12),
      resistance = n('resistance', 6),
      distance = n('distance', 1),
      wire = n('wire-length', 300000000);
    const current = voltage / resistance;
    result.x = [0, 10];
    result.y = [-1.5, 1.5];
    result.xLabel = 'position along a matched ideal line (schematic)';
    result.yLabel = 'field direction';
    for (let x = 1; x <= 9; x += 2) {
      arrow('E', [x, -0.7], teal, [x, 0.7]);
      arrow('Energy flow', [x + 1.2, 0], plum, [x, 0]);
    }
    curve(
      'Top conductor',
      [
        [0, 1],
        [10, 1],
      ],
      blue,
    );
    curve(
      'Bottom conductor',
      [
        [0, -1],
        [10, -1],
      ],
      blue,
    );
    read('Steady power V²/R', `${fmt(voltage * current)} W`);
    read('Current V/R', `${fmt(current)} A`);
    read('Earliest direct vacuum influence', `${fmt((distance / 299792458) * 1e9)} ns`);
    read('One wire-length vacuum travel time', `${fmt(wire / 299792458)} s`);
    result.explanation =
      'The field arrows show energy direction in an ideal matched two-conductor line, not a numerical Maxwell solution of the giant-wire puzzle. Direct coupling onset, perceptible bulb brightness, and settled power are different questions.';
  } else if (spec.kind === 'synchronization') {
    const coupling = n('coupling', 1.5),
      spread = n('spread', 0.5),
      time = n('time', 15),
      count = 16;
    let phases = Array.from(
      { length: count },
      (_, i) => (i * 2 * Math.PI) / count + 0.2 * Math.sin(i),
    );
    const dt = 0.025;
    for (let k = 0; k < Math.round(time / dt); k++) {
      const sum = phaseSum(phases);
      phases = phases.map(
        (p, i) =>
          p +
          dt *
            (1 +
              spread * ((2 * i) / (count - 1) - 1) +
              (coupling / count) * (sum.y * Math.cos(p) - sum.x * Math.sin(p))),
      );
    }
    result.x = [-1.5, 1.5];
    result.y = [-1.5, 1.5];
    result.xLabel = 'cos phase';
    result.yLabel = 'sin phase';
    curve(
      'Unit circle',
      samples((x) => Math.sqrt(Math.max(0, 1 - x * x)), -1, 1),
      '#9ba9a1',
    );
    curve(
      'Unit circle',
      samples((x) => -Math.sqrt(Math.max(0, 1 - x * x)), -1, 1),
      '#9ba9a1',
    );
    result.dots = phases.map((p, i) => ({
      point: [Math.cos(p), Math.sin(p)],
      label: `Oscillator ${i + 1}`,
      color: teal,
    }));
    const sum = phaseSum(phases);
    arrow('Mean phase', [sum.x / count, sum.y / count], plum);
    read('Coherence r', Math.sqrt(sum.intensity));
    read('Coupling K', coupling);
    read('Frequency spread', spread);
    result.explanation =
      'A deterministic 16-oscillator all-to-all Kuramoto model is integrated with a 0.025 step. Coherence measures phase alignment, not entropy. This finite model illustrates locking; it does not prove an infinite-population phase transition.';
  } else if (spec.kind === 'quantum') {
    const phase = n('phase', 0),
      visibility = n('visibility', 1),
      count = Math.round(n('paths', 12));
    result.x = [-Math.PI, Math.PI];
    result.y = [0, 1.1];
    result.xLabel = 'relative phase (radians)';
    result.yLabel = 'normalized detection probability';
    curve(
      'Interference',
      samples((x) => (1 + visibility * Math.cos(x + phase)) / 2, -Math.PI, Math.PI),
    );
    read('Probability at central phase', (1 + visibility * Math.cos(phase)) / 2);
    read('Coherence / environment overlap', visibility);
    if (spec.mode !== 'many-worlds') {
      const phases = Array.from(
        { length: count },
        (_, i) => (phase * (i - (count - 1) / 2) ** 2) / count,
      );
      read('Equal-weight path-sum intensity', phaseSum(phases).intensity);
    }
    result.explanation =
      spec.mode === 'many-worlds'
        ? 'Visibility represents the magnitude of overlap between two environment states. Losing interference is compatible with several interpretations; this diagram cannot distinguish many-worlds from collapse.'
        : 'The curve is a two-alternative interference model. The separate equal-weight path sum is a finite phasor illustration, not a complete propagator or a measurement of literal particle trajectories.';
  } else if (spec.kind === 'clocks') {
    const epsilon = n('epsilon', 0.5),
      distance = n('distance', 1),
      roundtrip = 2 * distance;
    result.x = [0, 2 * distance + 0.2];
    result.y = [0, distance * 1.3];
    result.xLabel = 'clock coordinate time (L/c units)';
    result.yLabel = 'position (L units)';
    curve(
      'Outward light',
      [
        [0, 0],
        [2 * epsilon * distance, distance],
      ],
      teal,
    );
    curve(
      'Return light',
      [
        [2 * epsilon * distance, distance],
        [roundtrip, 0],
      ],
      plum,
    );
    read('Assigned outward speed / c', 1 / (2 * epsilon));
    read('Assigned return speed / c', 1 / (2 * (1 - epsilon)));
    read('Measured round-trip time', `${fmt(roundtrip)} L/c`);
    read('Assigned remote reflection time', `${fmt(2 * epsilon * distance)} L/c`);
    result.explanation =
      'ε assigns a fraction of the locally measured round-trip time to the outward leg. Changing it changes the distant clock convention and one-way coordinate speeds together; the same return event remains unchanged.';
  } else if (spec.kind === 'action') {
    const bend = n('bend', 1),
      paths = Math.round(n('paths', 31)),
      scale = n('scale', 10);
    result.x = [0, 1];
    result.y = [-1.5, 1.5];
    result.xLabel = 'time';
    result.yLabel = 'position deviation';
    curve(
      'Trial path',
      samples((t) => bend * Math.sin(Math.PI * t), 0, 1),
    );
    curve(
      'Stationary path',
      [
        [0, 0],
        [1, 0],
      ],
      plum,
      true,
    );
    const extra = (bend * bend * Math.PI ** 2) / 4;
    read('Excess free-particle action (m=T=1)', extra);
    read('Phase change ΔS/ℏ', extra * scale);
    const phases = Array.from({ length: paths }, (_, i) => {
      const a = -2 + (4 * i) / (paths - 1);
      return (scale * a * a * Math.PI ** 2) / 4;
    });
    read('Finite phasor intensity', phaseSum(phases).intensity);
    result.explanation =
      'The trial family is x(t)=a sin(πt), with fixed endpoints at x=0 and duration 1. The exact excess action is a²π²/4 for unit mass. The finite phasor sum is illustrative and omits the normalization and full path measure of a quantum propagator.';
  }
  return result;
}
