// Physics for "Where the Wave Comes From". SI units throughout; any scaling for drawing
// happens in the scenes, never here. Every exported function is covered by models.test.ts.
export const PLANCK = 6.62607015e-34; // J·s, exact by SI definition
export const HBAR = PLANCK / (2 * Math.PI);
export const ELECTRON_MASS = 9.1093837015e-31; // kg
export const LIGHT = 299792458; // m/s, exact by SI definition
export const ATOMIC_SPACING = 2.5e-10; // m, a representative crystal lattice spacing

export type AngleLaw = 'linear' | 'quadratic' | 'offset';

/** The angle handed to the cosine after walking `x` metres, under each candidate rule. */
export function angleLaw(kind: AngleLaw, x: number, k: number, phi = 0): number {
  if (kind === 'quadratic') return x * x;
  return k * x + (kind === 'offset' ? phi : 0);
}

/**
 * Positions of successive crests. A crest is where the accumulated angle reaches 2πn, because
 * that is where the cosine returns to its maximum. Only `linear` and `offset` give evenly
 * spaced crests; `quadratic` is a chirp and has no single wavelength.
 */
export function crestPositions(kind: AngleLaw, k: number, phi: number, count: number): number[] {
  const out: number[] = [];
  for (let n = 0; out.length < count && n < count + 4; n++) {
    const target = 2 * Math.PI * n;
    let x: number;
    if (kind === 'quadratic') x = Math.sqrt(target);
    else x = (target - (kind === 'offset' ? phi : 0)) / k;
    if (x >= 0) out.push(x);
  }
  return out;
}

export function crestGaps(kind: AngleLaw, k: number, phi: number, count: number): number[] {
  const p = crestPositions(kind, k, phi, count + 1);
  return p.slice(1).map((x, i) => x - p[i]);
}

/** True when every crest gap matches the first to within a relative tolerance. */
export function gapsAreEqual(gaps: number[], tolerance = 1e-9): boolean {
  if (gaps.length < 2) return true;
  return gaps.every((g) => Math.abs(g - gaps[0]) <= tolerance * Math.abs(gaps[0]));
}

/** Radians of angle per metre walked. Forced, not chosen: one cycle is 2π and spans λ. */
export const waveNumber = (lambda: number) => (2 * Math.PI) / lambda;
/** Radians of angle per second. The identical statement on the time axis. */
export const angularFrequency = (f: number) => 2 * Math.PI * f;
export const periodOf = (f: number) => 1 / f;

/** The complex plane wave. Its squared magnitude is 1 everywhere — that is the whole point. */
export function plane(k: number, omega: number, x: number, t: number) {
  const phase = k * x - omega * t;
  const re = Math.cos(phase),
    im = Math.sin(phase);
  return { phase, re, im, mod2: re * re + im * im };
}

/** A real cosine wave, for the comparison in the "banned stripes" chapter. */
export function realWave(k: number, omega: number, x: number, t: number) {
  const value = Math.cos(k * x - omega * t);
  return { value, mod2: value * value };
}

/**
 * Differentiate by time and divide by the original. For the exponential this is the constant
 * iω regardless of t — which is the property the whole derivation runs on. For the cosine it
 * is −ω·tan(ωt), which wanders, and is undefined wherever the cosine crosses zero.
 */
export function derivativeRatio(kind: 'exponential' | 'cosine', omega: number, t: number) {
  if (kind === 'exponential') return { re: 0, im: omega, defined: true, constant: true };
  const c = Math.cos(omega * t);
  if (Math.abs(c) < 1e-12) return { re: NaN, im: 0, defined: false, constant: false };
  return { re: (-omega * Math.sin(omega * t)) / c, im: 0, defined: true, constant: false };
}

/**
 * The energy-extraction step, with the i² cancellation kept visible rather than silent:
 * iℏ · (−iω) = −i²ℏω = +ℏω.
 */
export function energyFromTimeDerivative(omega: number) {
  const dPsiCoefficient = { re: 0, im: -omega }; // ∂ψ/∂t = −iω ψ
  const iTimesMinusI = 1; // i × (−i) = −i² = +1
  return {
    dPsiCoefficient,
    iTimesMinusI,
    hbarOmega: HBAR * omega,
    energy: HBAR * omega,
  };
}

/** −ℏ²∇² applied to the plane wave returns p² times it, with p = ℏk. */
export function momentumSquaredFromCurvature(k: number) {
  return { secondDerivativeCoefficient: -k * k, p: HBAR * k, pSquared: (HBAR * k) ** 2 };
}

export function deBroglie(mass: number, speed: number) {
  const p = mass * speed;
  return { p, lambda: PLANCK / p, relativeToAtom: PLANCK / p / ATOMIC_SPACING };
}

/**
 * How far the free-particle Schrödinger equation is from being satisfied. Zero exactly when
 * ω = ℏk²/2m. Detuning ω is what shows the equation is a condition, not a tautology.
 */
export function schrodingerResidual(k: number, mass: number, omega: number) {
  const required = (HBAR * k * k) / (2 * mass);
  return { required, residual: omega - required, satisfied: Math.abs(omega - required) < 1e-30 };
}

/** The relativistic relation both branches, and the forbidden gap between them. */
export function relativisticEnergy(p: number, mass = ELECTRON_MASS) {
  const rest = mass * LIGHT * LIGHT;
  const e = Math.hypot(p * LIGHT, rest);
  return { rest, plus: e, minus: -e, gap: 2 * rest, classical: rest + (p * p) / (2 * mass) };
}
