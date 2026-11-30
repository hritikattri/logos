export type Vec2 = [number, number];
export type Matrix2 = [Vec2, Vec2];
export const IDENTITY: Matrix2 = [
  [1, 0],
  [0, 1],
];
export const DIAGONAL: Matrix2 = [
  [0, 1],
  [1, 0],
];
export const HORIZONTAL: Matrix2 = [
  [1, 0],
  [0, -1],
];
export function apply(matrix: Matrix2, v: Vec2): Vec2 {
  return [matrix[0][0] * v[0] + matrix[0][1] * v[1], matrix[1][0] * v[0] + matrix[1][1] * v[1]];
}
export function product(a: Matrix2, b: Matrix2): Matrix2 {
  return a.map((row) => [
    row[0] * b[0][0] + row[1] * b[1][0],
    row[0] * b[0][1] + row[1] * b[1][1],
  ]) as Matrix2;
}
const mix = (target: Matrix2, t: number): Matrix2 =>
  IDENTITY.map((row, i) => row.map((value, j) => value + (target[i][j] - value) * t)) as Matrix2;
export function reflectionFrame(input: Vec2, order: number, progress: number) {
  const t = Math.max(0, Math.min(2, Number.isFinite(progress) ? progress : 0)),
    first = order === 0 ? DIAGONAL : HORIZONTAL,
    second = order === 0 ? HORIZONTAL : DIAGONAL;
  const firstOutput = apply(first, input),
    phase = t <= 1 ? 0 : 1,
    amount = phase === 0 ? t : t - 1,
    operator = mix(phase === 0 ? first : second, amount),
    operand = phase === 0 ? input : firstOutput;
  return {
    t,
    phase,
    amount,
    operator,
    operand,
    tip: apply(operator, operand),
    firstOutput,
    final: apply(second, firstOutput),
    reverse: apply(first, apply(second, input)),
    cumulative: phase === 0 ? operator : product(operator, first),
    first,
    second,
  };
}
export type ReflectionFrame = ReturnType<typeof reflectionFrame>;
export const clampPoint = ([x, y]: Vec2): Vec2 => [
  Math.max(-2, Math.min(2, x)),
  Math.max(-2, Math.min(2, y)),
];
export const showNumber = (n: number) =>
  Math.abs(n) < 0.00005 ? '0' : Number(n.toFixed(2)).toString();
export const showVector = (v: Vec2) => `(${showNumber(v[0])}, ${showNumber(v[1])})`;
