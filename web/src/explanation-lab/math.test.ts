import { describe, expect, it } from 'vitest';
import {
  close,
  cross,
  describeNormal,
  dot,
  hill,
  hillSlope,
  numeric,
  product,
  rectangle,
  sources,
  u,
  vector,
  world,
} from './math';
describe('explanation geometry and measurement', () => {
  it('accounts for every new square centimetre, including a tiny corner', () => {
    for (const p of [3, 4])
      for (const q of [2, 3])
        for (const h of [0.02, 0.1, 0.5])
          for (const k of [0, 1, 2, 3]) {
            const a = rectangle(p, q, h, k * h);
            expect(a.base + a.width + a.height + a.corner).toBeCloseTo(a.total, 12);
            expect(a.added).toBeCloseTo(a.total - a.base, 12);
          }
    expect(product(0.02).corner).toBeCloseTo(0.0008, 12);
  });
  it('separates the constant strip quotient from the shrinking corner quotient', () => {
    for (const h of [0.5, 0.2, 0.1, 0.02]) {
      const a = product(h);
      expect(a.width / h).toBeCloseTo(2, 12);
      expect(a.height / h).toBeCloseTo(6, 12);
      expect(a.corner / h).toBeCloseTo(2 * h, 12);
      expect(a.added / h).toBeCloseTo(8 + 2 * h, 12);
    }
  });
  it('removes both height-dependent pieces when the height is held fixed', () => {
    for (const h of [0.02, 0.2, 0.5]) {
      const a = rectangle(3, 2, h, 0);
      expect(a.height).toBe(0);
      expect(a.corner).toBe(0);
      expect(a.added / h).toBe(2);
    }
  });
  it('traces computed nodes through an acyclic graph to actual inputs', () => {
    const nodes = sources(1.25, 0.02),
      visit = (id: keyof typeof nodes, path: string[] = []) => {
        expect(path).not.toContain(id);
        for (const parent of nodes[id].parents) visit(parent, [...path, id]);
      };
    for (const id of Object.keys(nodes) as (keyof typeof nodes)[]) visit(id);
    expect(nodes.height.parents).toEqual(['p', 'dq']);
    expect(nodes.p.value).toBe(3.25);
    expect(nodes.dq.value).toBe(0.04);
    expect(nodes.height.value).toBeCloseTo(0.13, 12);
    expect(nodes.added.value).toBeCloseTo(
      nodes.width.value + nodes.height.value + nodes.corner.value,
      12,
    );
    expect(nodes.rate.value).toBeCloseTo(nodes.added.value / nodes.h.value, 12);
    expect(sources(1, 0.02).added.operation).toContain('0.0008');
  });
  it('keeps cross-product area fixed under shear and rigid tilt', () => {
    for (const angle of [0, 0.3, 1])
      for (const shear of [-1.5, 0, 0.5, 2])
        for (const height of [0.6, 1.5, 2]) {
          const v = vector(angle, shear, height),
            normal = cross(u, v);
          expect(Math.hypot(...normal)).toBeCloseTo(2 * height, 12);
          expect(dot(u, normal)).toBeCloseTo(0, 12);
          expect(dot(v, normal)).toBeCloseTo(0, 12);
        }
  });
  it('preserves orientation in the mapping to the three-dimensional renderer', () => {
    const v: [number, number, number] = [0.5, 1.5, 0.7];
    expect(cross(world(u), world(v))).toEqual(world(cross(u, v)));
  });
  it('reverses the normal without changing area and treats collapsed inputs honestly', () => {
    const v: [number, number, number] = [0.5, -1.5, 0],
      a = describeNormal(v),
      b = describeNormal(v, true);
    expect(a.area).toBe(3);
    expect(b.area).toBe(3);
    expect(a.normal[2]).toBe(-3);
    expect(b.normal[2]).toBe(3);
    expect(a.orientation).toBe('below');
    expect(b.orientation).toBe('above');
    expect(describeNormal([0.5, 0, 0]).zero).toBe(true);
    expect(describeNormal([0.5, 0, 0]).area).toBe(0);
  });
  it('exposes why the fixed vertical candidate stops being perpendicular', () => {
    expect(dot([0, 0, 3], vector(0))).toBe(0);
    expect(dot([0, 0, 3], vector(Math.PI / 6))).toBeCloseTo(2.25, 12);
  });
  it('matches the displayed hillside slopes to numerical derivatives of the actual terrain', () => {
    const e = 1e-4;
    for (const [x, y] of [
      [0, 0],
      [4, 0],
      [0, 4],
      [2, 3],
    ]) {
      expect((hill(x + e, y) - hill(x - e, y)) / (2 * e)).toBeCloseTo(hillSlope(x, y, 'east'), 7);
      expect((hill(x, y + e) - hill(x, y - e)) / (2 * e)).toBeCloseTo(hillSlope(x, y, 'north'), 7);
    }
    expect(hill(4, 0)).toBeCloseTo(103.2, 10);
    expect(hill(0, 4)).toBeCloseTo(101.2, 10);
  });
  it('keeps the secant slope distinct from the tangent slope for a nonzero gap', () => {
    for (const a of [0.25, 1, 2])
      for (const h of [0.02, 0.6, 0.9]) {
        const secant = ((a + h) ** 2 - a * a) / 2 / h;
        expect(secant).toBeCloseTo(a + h / 2, 12);
        expect(secant).toBeGreaterThan(a);
      }
  });
  it('checks learner measurements without accepting blank or nonfinite answers', () => {
    expect(numeric('')).toBeNull();
    expect(numeric('  ')).toBeNull();
    expect(numeric('Infinity')).toBeNull();
    expect(close('', 0)).toBe(false);
    expect(close('0.0800', 0.08)).toBe(true);
    expect(close('.3', rectangle(4, 3, 0.1, 0.2).width)).toBe(true);
    expect(rectangle(4, 3, 0.1, 0.2).added).toBeCloseTo(1.12, 12);
  });
});
