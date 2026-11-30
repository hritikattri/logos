import { expect, it } from 'vitest';
import { overlap, placeLabels, viewport } from './geometry';
import type { Label, Point } from './geometry';
it('keeps geometry at equal scale and inverts pointer coordinates across screen sizes', () => {
  for (const width of [240, 320, 500, 1000]) {
    const v = viewport(width, 370, { x: [-3, 3], y: [-3, 3] });
    expect(v.unitX).toBe(v.unitY);
    for (const point of [
      [0, 0],
      [2, -2],
      [-1.2, 0.7],
    ] as Point[]) {
      const restored = v.unproject(v.project(point));
      expect(restored[0]).toBeCloseTo(point[0], 12);
      expect(restored[1]).toBeCloseTo(point[1], 12);
    }
  }
});
it('places common attached labels without overlap or crossing the scene edges', () => {
  const labels: Label[] = [
    { id: 'a', anchor: [140, 120], lines: ['Start (1, 2)'], priority: 10 },
    { id: 'b', anchor: [142, 122], lines: ['Now (2, 1)'], priority: 9 },
    { id: 'mirror', anchor: [20, 210], lines: ['Mirror: y = x'] },
  ];
  const placed = placeLabels(labels, 276, 330, (text) => text.length * 8);
  for (const p of placed) {
    expect(p.box.x).toBeGreaterThanOrEqual(0);
    expect(p.box.y).toBeGreaterThanOrEqual(0);
    expect(p.box.x + p.box.width).toBeLessThanOrEqual(276);
    expect(p.box.y + p.box.height).toBeLessThanOrEqual(330);
  }
  for (let i = 0; i < placed.length; i++)
    for (let j = i + 1; j < placed.length; j++)
      expect(overlap(placed[i].box, placed[j].box)).toBe(0);
});
it('reserves space in priority order without mutating authored object identities', () => {
  const labels: Label[] = [
    { id: 'first', anchor: [100, 100], lines: ['A'] },
    { id: 'important', anchor: [100, 100], lines: ['B'], priority: 10 },
  ];
  expect(placeLabels(labels, 300, 300, () => 20).map((l) => l.id)).toEqual(['important', 'first']);
  expect(labels.map((l) => l.id)).toEqual(['first', 'important']);
});
