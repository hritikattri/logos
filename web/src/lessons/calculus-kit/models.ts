// Independent numerical models used by the ten new explorations. No DOM or React.
export const sinc = (x: number) =>
  Math.abs(x) < 1e-4 ? 1 - (x * x) / 6 + x ** 4 / 120 : Math.sin(x) / x;
export function circle(angle: number, step: number) {
  const t = (angle * Math.PI) / 180,
    x = 2 * Math.cos(t),
    y = 2 * Math.sin(t);
  const dx = -4 * Math.sin(t + step / 2) * Math.sin(step / 2),
    dy = 4 * Math.cos(t + step / 2) * Math.sin(step / 2);
  return {
    x,
    y,
    dx,
    dy,
    slope: Math.abs(y) < 1e-10 ? null : -x / y,
    linearChange: 2 * x * dx + 2 * y * dy,
    remainder: dx * dx + dy * dy,
  };
}
export function ladder(x: number, speed: number) {
  const y = Math.sqrt(9 - x * x);
  return { x, y, vx: speed, vy: (-x * speed) / y };
}
export function hole(h: number, assigned: number) {
  return { left: 2 - h, right: 2 + h, limit: 2, assigned };
}
export function oscillation(n: number) {
  return {
    x: 1 / (Math.PI / 2 + 2 * Math.PI * n),
    z: 1 / ((3 * Math.PI) / 2 + 2 * Math.PI * n),
    fx: 1,
    fz: -1,
  };
}
export function epsilonSquare(epsilon: number, delta: number) {
  const bound = 4 * delta + delta * delta,
    largest = epsilon / (Math.sqrt(4 + epsilon) + 2);
  return { bound, largest, valid: delta <= largest, safe: epsilon / 5 };
}
export function jumpWitness(delta: number, target: number) {
  const x = target === 1 ? -delta / 2 : delta / 2,
    value = x < 0 ? -1 : 1;
  return { x, value, error: Math.abs(value - target) };
}
export function vanishing(h: number, example: number) {
  return example === 0
    ? {
        numerator: Math.sin(2 * h),
        denominator: h,
        ratio: 2 * sinc(2 * h),
        derivativeRatio: 2 * Math.cos(2 * h),
        limit: 2,
      }
    : {
        numerator: 2 * Math.sin(h / 2) ** 2,
        denominator: h * h,
        ratio: 0.5 * sinc(h / 2) ** 2,
        derivativeRatio: 0.5 * sinc(h),
        limit: 0.5,
      };
}
export function infinityTrap(n: number) {
  const x = 2 * Math.PI * n,
    z = x + Math.PI;
  return { x, z, originalX: 1, originalZ: 1, derivativeX: 2, derivativeZ: 0, bound: 1 / x };
}
export function quotientTrap(x: number) {
  return { original: x / (1 + x), derivativeRatio: 1, quotientDerivative: 1 / (1 + x) ** 2 };
}
export function velocity(t: number, mode: number) {
  return mode === 0 ? t - 1 : (t - 1) ** 2 - 0.25;
}
export function displacement(t: number, mode: number) {
  return mode === 0 ? (t * t) / 2 - t : t ** 3 / 3 - t * t + 0.75 * t;
}
export function totalDistance(t: number, mode: number) {
  const cuts = [0, ...(mode === 0 ? [1] : [0.5, 1.5]).filter((x) => x < t), t];
  return cuts
    .slice(1)
    .reduce(
      (sum, end, i) => sum + Math.abs(displacement(end, mode) - displacement(cuts[i], mode)),
      0,
    );
}
export function riemann(t: number, n: number, rule: number, mode: number) {
  const width = t / n,
    offset = rule === 0 ? 0 : rule === 1 ? 0.5 : 1;
  return Array.from({ length: n }, (_, i) => velocity((i + offset) * width, mode) * width).reduce(
    (a, b) => a + b,
    0,
  );
}
export function sliver(t: number, h: number) {
  const height = 1 + t * t,
    rectangle = height * h,
    correction = t * h * h + h ** 3 / 3;
  return {
    height,
    rectangle,
    correction,
    delta: rectangle + correction,
    rate: height + t * h + (h * h) / 3,
  };
}
export function average(a: number, width: number) {
  const b = a + width,
    area = (b ** 3 - a ** 3) / 3;
  return { a, b, area, mean: (a * a + a * b + b * b) / 3, secant: area / width };
}
export function signedAverage(center: number, width: number) {
  const a = center - width / 2,
    b = center + width / 2,
    signed = center * width;
  return {
    a,
    b,
    signed,
    mean: center,
    total: a < 0 && b > 0 ? (a * a + b * b) / 2 : Math.abs(signed),
  };
}
export function motion(t: number) {
  return {
    position: t ** 3 - 3 * t * t + 2 * t,
    velocity: 3 * t * t - 6 * t + 2,
    acceleration: 6 * t - 6,
    jerk: 6,
  };
}
export function secondDifference(x: number, h: number) {
  const first = -2 * Math.sin(x - h / 2) * Math.sin(h / 2),
    next = -2 * Math.sin(x + h / 2) * Math.sin(h / 2),
    change = -4 * Math.cos(x) * Math.sin(h / 2) ** 2;
  return { first, next, change, scaled: -Math.cos(x) * sinc(h / 2) ** 2, limit: -Math.cos(x) };
}
export function factorial(n: number) {
  let value = 1;
  for (let i = 2; i <= n; i++) value *= i;
  return value;
}
export function cosineTaylor(x: number, a: number, degree: number) {
  let value = 0;
  for (let n = 0; n <= degree; n++)
    value += (Math.cos(a + (n * Math.PI) / 2) * (x - a) ** n) / factorial(n);
  return {
    value,
    error: Math.abs(Math.cos(x) - value),
    bound: Math.abs(x - a) ** (degree + 1) / factorial(degree + 1),
  };
}
export function geometric(x: number, degree: number) {
  let value = 0,
    term = 1;
  for (let n = 0; n <= degree; n++) {
    value += term;
    term *= x;
  }
  return {
    value,
    target: x === 1 ? null : 1 / (1 - x),
    remainder: x === 1 ? null : x ** (degree + 1) / (1 - x),
    converges: Math.abs(x) < 1,
  };
}
export function geometricArea(a: number, h: number) {
  const rectangle = (1 + a + a * a) * h,
    triangle = ((1 + 2 * a) * h * h) / 2,
    remainder = h ** 3 / 3;
  return { rectangle, triangle, remainder, delta: rectangle + triangle + remainder };
}
export function integratedPower(h: number, order: number) {
  return {
    value: h ** order / factorial(order),
    rectangle: h ** order / factorial(order - 1),
    ratio: 1 / order,
  };
}
export function localMap(a: number, h: number, u: number) {
  return { exact: 2 * a * u + h * u * u, linear: 2 * a * u, derivative: 2 * a, error: h * u * u };
}
export function logistic(r: number, start: number, n: number) {
  const fixed = 1 - 1 / r,
    multiplier = 2 - r,
    values = [start];
  for (let i = 0; i < n; i++) {
    const previous = values.at(-1)!;
    values.push(previous === fixed ? fixed : r * previous * (1 - previous));
  }
  return {
    fixed,
    multiplier,
    values,
    error: Math.abs(values.at(-1)! - fixed),
    stability:
      Math.abs(multiplier) < 1
        ? 'attracting'
        : Math.abs(multiplier) > 1
          ? 'repelling'
          : 'linear test inconclusive',
  };
}
