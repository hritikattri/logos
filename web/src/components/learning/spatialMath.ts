export type V3 = [number, number, number];
export type Selection = 'u' | 'v' | 'normal' | null;
export const palette = { teal: '#48c0b4', amber: '#e5ae63', rose: '#ed91b0', ink: '#202f32' };
export const toWorld = ([x, y, z]: V3): V3 => [x, z, -y];
export const cross = (u: V3, v: V3): V3 => [
  u[1] * v[2] - u[2] * v[1],
  u[2] * v[0] - u[0] * v[2],
  u[0] * v[1] - u[1] * v[0],
];
export const dot = (a: V3, b: V3) => a.reduce((s, x, i) => s + x * b[i], 0);
export const surface = (x: number, y: number) => 0.28 * (x * x - y * y);
export const surfaceSlope = (x: number) => 0.56 * x;
export function areaModel(h: number, widthFixed = false) {
  const p = 3,
    q = 2,
    dp = widthFixed ? 0 : h,
    dq = 2 * h;
  return {
    p,
    q,
    dp,
    dq,
    width: q * dp,
    height: p * dq,
    corner: dp * dq,
    total: q * dp + p * dq + dp * dq,
  };
}
export const fmt = (n: number, digits = 3) => Number(n.toFixed(digits)).toString();
