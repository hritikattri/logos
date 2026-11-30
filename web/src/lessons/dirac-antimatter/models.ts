// Dimensionless teaching models. Units and the limits of each model are stated in the UI.
export type Complex = [number, number];
export type Matrix = Complex[][];
const z = (r = 0, i = 0): Complex => [r, i];
export const add = (a: Complex, b: Complex): Complex => [a[0] + b[0], a[1] + b[1]];
export const times = (a: Complex, b: Complex): Complex => [
  a[0] * b[0] - a[1] * b[1],
  a[0] * b[1] + a[1] * b[0],
];
export function multiply(a: Matrix, b: Matrix): Matrix {
  return a.map((row) =>
    b[0].map((_, j) =>
      row.reduce<Complex>((sum, value, k) => add(sum, times(value, b[k][j])), z()),
    ),
  );
}
export const identity = (n: number): Matrix =>
  Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => z(i === j ? 1 : 0)));
export const combine = (a: Matrix, b: Matrix): Matrix =>
  a.map((row, i) => row.map((v, j) => add(v, b[i][j])));
export const norm = (a: Matrix) => Math.max(...a.flat().map((v) => Math.hypot(...v)));
export const anti = (a: Matrix, b: Matrix) => combine(multiply(a, b), multiply(b, a));
const X: Matrix = [
  [z(), z(1)],
  [z(1), z()],
];
const Y: Matrix = [
  [z(), z(0, -1)],
  [z(0, 1), z()],
];
const Z: Matrix = [
  [z(1), z()],
  [z(), z(-1)],
];
export function matrices(dimension: number): Matrix[] {
  if (dimension === 2) return [X, Y, Z, identity(2)];
  const alphas = [X, Y, Z].map((s) =>
    Array.from({ length: 4 }, (_, i) =>
      Array.from({ length: 4 }, (_, j) => (i < 2 === j < 2 ? z() : s[i % 2][j % 2])),
    ),
  );
  return [
    ...alphas,
    Array.from({ length: 4 }, (_, i) =>
      Array.from({ length: 4 }, (_, j) => z(i === j ? (i < 2 ? 1 : -1) : 0)),
    ),
  ];
}
export function matrixTex(a: Matrix): string {
  const cell = ([r, i]: Complex) =>
    i === 0
      ? String(r)
      : r === 0
        ? i === 1
          ? 'i'
          : i === -1
            ? '-i'
            : `${i}i`
        : `${r}${i > 0 ? '+' : ''}${i}i`;
  return (
    String.raw`\begin{pmatrix}` +
    a.map((row) => row.map(cell).join('&')).join(String.raw`\\`) +
    String.raw`\end{pmatrix}`
  );
}
export function energy(p: number) {
  const total = Math.hypot(1, p),
    kinetic = (p * p) / (total + 1),
    classical = (p * p) / 2;
  return {
    total,
    kinetic,
    classical,
    speed: p / total,
    error: kinetic === 0 ? 0 : (classical - kinetic) / kinetic,
  };
}
export function wave(k: number, mass: number, x: number, t: number) {
  const omega = (k * k) / (2 * mass),
    phase = k * x - omega * t;
  return { omega, real: Math.cos(phase), imag: Math.sin(phase), energy: omega, momentum: k };
}
export const oscillator = (t: number, velocity: number) => Math.cos(t) + velocity * Math.sin(t);
export const kgMode = (mix: number, t: number) => ({
  density: 1 - mix * mix,
  modulus: 1 + mix * mix + 2 * mix * Math.cos(2 * t),
});
export function scalarSquare(a: number, b: number, p: number) {
  return { squared: (a * p + b) ** 2, target: p * p + 1, cross: 2 * a * b * p };
}
export function reflect(x: number, y: number, order: number) {
  // S swaps x/y; Z flips y. Matrix products act on the rightmost vector first.
  return order === 0 ? { first: [y, x], final: [y, -x] } : { first: [x, -y], final: [-y, x] };
}
export const gaussian = (x: number, sigma: number) =>
  Math.exp((-x * x) / (2 * sigma * sigma)) / (Math.sqrt(2 * Math.PI) * sigma);
export function spinor(p: number, spin: number, branch: number) {
  const E = Math.hypot(1, p),
    N = Math.sqrt((E + 1) / (2 * E)),
    k = p / (E + 1);
  const components =
    branch === 1
      ? spin === 1
        ? [N, 0, N * k, 0]
        : [0, N, 0, -N * k]
      : spin === 1
        ? [-N * k, 0, N, 0]
        : [0, N * k, 0, N];
  return { energy: branch * E, components, probabilities: components.map((c) => c * c) };
}
export function track(p: number, field: number, charge: number, direction: number, loss: number) {
  return {
    before: p / Math.abs(field),
    after: (p * (1 - loss)) / Math.abs(field),
    bend: charge * Math.sign(field) * direction,
  };
}
export function sea(hole: boolean) {
  // Differences relative to a filled negative-energy reference, not infinite absolute totals.
  return { charge: hole ? 1 : 0, energy: hole ? 1 : 0 };
}
export function annihilation(p: number) {
  const photon = Math.hypot(1, p);
  return { photon, total: 2 * photon, threshold: 2 };
}
export const leftovers = (pairs: number, excess: number, fraction: number) => ({
  matter: pairs * (1 - fraction) + excess,
  antimatter: pairs * (1 - fraction),
  difference: excess,
});
