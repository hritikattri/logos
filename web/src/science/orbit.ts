import { trajectory } from './trajectory';
import { convert } from './units';
export function orbitSamples(speed: number, angle: number) {
  const theta = convert(angle, 'deg', 'rad');
  const initial = { x: 1, y: 0, vx: -speed * Math.sin(theta), vy: speed * Math.cos(theta) };
  const dt = 0.008;
  return trajectory(
    initial,
    (s) => {
      const half = dt / (2 * Math.hypot(s.x, s.y) ** 3);
      const vx = s.vx - s.x * half,
        vy = s.vy - s.y * half;
      const x = s.x + vx * dt,
        y = s.y + vy * dt;
      const nextHalf = dt / (2 * Math.hypot(x, y) ** 3);
      return { x, y, vx: vx - x * nextHalf, vy: vy - y * nextHalf };
    },
    (s) => ({
      x: s.x,
      y: s.y,
      energy: (s.vx ** 2 + s.vy ** 2) / 2 - 1 / Math.hypot(s.x, s.y),
      momentum: s.x * s.vy - s.y * s.vx,
    }),
    {
      steps: 1800,
      stride: 3,
      within: (s) => {
        const r = Math.hypot(s.x, s.y);
        return r >= 0.08 && r <= 4;
      },
    },
  );
}
