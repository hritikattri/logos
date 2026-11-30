export type Point = readonly [number, number];
export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}
export interface Camera {
  x: readonly [number, number];
  y: readonly [number, number];
  equal?: boolean;
  padding?: number;
}
export function viewport(width: number, height: number, camera: Camera) {
  const pad = Math.min(camera.padding ?? 30, width / 4, height / 4);
  const sx = (width - 2 * pad) / (camera.x[1] - camera.x[0]);
  const sy = (height - 2 * pad) / (camera.y[1] - camera.y[0]);
  const ax = camera.equal === false ? sx : Math.min(sx, sy);
  const ay = camera.equal === false ? sy : Math.min(sx, sy);
  const cx = (camera.x[0] + camera.x[1]) / 2;
  const cy = (camera.y[0] + camera.y[1]) / 2;
  return {
    width,
    height,
    unitX: ax,
    unitY: ay,
    project: ([x, y]: Point): Point => [width / 2 + (x - cx) * ax, height / 2 - (y - cy) * ay],
    unproject: ([x, y]: Point): Point => [cx + (x - width / 2) / ax, cy - (y - height / 2) / ay],
  };
}
export interface Label {
  id: string;
  anchor: Point;
  lines: string[];
  priority?: number;
  side?: 'left' | 'right';
  color?: string;
  onSelect?: () => void;
}
export interface PlacedLabel extends Label {
  box: Box;
}
export function overlap(a: Box, b: Box) {
  return (
    Math.max(0, Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x)) *
    Math.max(0, Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y))
  );
}
// Screen-space placement keeps text readable as the mathematical camera changes.
// Higher-priority labels reserve space first; crowded scenes choose the least overlap.
export function placeLabels(
  labels: Label[],
  width: number,
  height: number,
  measure: (text: string) => number,
): PlacedLabel[] {
  const placed: PlacedLabel[] = [];
  for (const label of [...labels].sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0))) {
    const w = Math.min(width - 16, Math.max(...label.lines.map(measure)) + 18);
    const h = label.lines.length * 20 + 12;
    const [x, y] = label.anchor;
    const directions = label.side === 'left' ? [-1, 1] : [1, -1];
    const candidates: Box[] = [];
    for (const gap of [14, 34, 62, 94])
      for (const dy of [-h - 10, 10, -h / 2])
        for (const direction of directions) {
          candidates.push({
            x: Math.max(8, Math.min(width - w - 8, direction === 1 ? x + gap : x - gap - w)),
            y: Math.max(8, Math.min(height - h - 8, y + dy)),
            width: w,
            height: h,
          });
        }
    const score = (box: Box) =>
      placed.reduce(
        (sum, other) =>
          sum +
          overlap(
            { x: box.x - 4, y: box.y - 4, width: box.width + 8, height: box.height + 8 },
            other.box,
          ) *
            100,
        0,
      ) +
      labels.reduce(
        (sum, other) =>
          sum +
          (other.id !== label.id &&
          other.anchor[0] > box.x - 8 &&
          other.anchor[0] < box.x + box.width + 8 &&
          other.anchor[1] > box.y - 8 &&
          other.anchor[1] < box.y + box.height + 8
            ? 3000
            : 0),
        0,
      ) +
      Math.hypot(box.x + w / 2 - x, box.y + h / 2 - y);
    candidates.sort((a, b) => score(a) - score(b));
    placed.push({ ...label, box: candidates[0] });
  }
  return placed;
}
