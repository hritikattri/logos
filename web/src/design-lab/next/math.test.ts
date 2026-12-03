import { expect, it } from 'vitest';
import {
  defaultLesson,
  derivative,
  initialExperiment,
  localValue,
  measuredPeriod,
  parseLesson,
  parseNotebook,
  parseObservations,
  pendulum,
  sketchFeedback,
  TAU,
} from './math';
import { lessonHtml } from './portable';
import { experimentBounds } from './math';
it('the experiment camera keeps both measured points visible at control extremes', () => {
  for (const a of [0.1, 1.5])
    for (const x of [-1.5, 1.5])
      for (const h of [0.03, 1.2])
        for (const zoom of [0.8, 2.5]) {
          const b = experimentBounds({ a, x, h, zoom });
          for (const t of [x, x + h]) {
            expect(t).toBeGreaterThan(b.x[0]);
            expect(t).toBeLessThan(b.x[1]);
            expect(a * t * t).toBeGreaterThan(b.y[0]);
            expect(a * t * t).toBeLessThan(b.y[1]);
          }
        }
});
it('the rescaled smooth curves approach their analytic tangent while a corner stays a corner', () => {
  for (const a of [-0.8, 0, 0.8, 1.2])
    for (const r of [1, 0.1, 0.001, 0.0001])
      for (const u of [-1, -0.2, 0.4, 1]) {
        expect(Math.abs(localValue('sin', a, r, u) - Math.cos(a) * u)).toBeLessThanOrEqual(
          (r * u * u) / 2 + 1e-12,
        );
        expect(localValue('square', a, r, u)).toBeCloseTo(2 * a * u + r * u * u, 12);
        expect(localValue('corner', a, r, u)).toBe(Math.abs(u));
      }
});
it('pendulum integration conserves energy and recovers the small-angle period', () => {
  const l = 1.2,
    rows = pendulum(l, 5, 20),
    e = (q: (typeof rows)[number]) =>
      0.5 * l * l * q.omega * q.omega + 9.81 * l * (1 - Math.cos(q.theta));
  expect(measuredPeriod(rows)).toBeCloseTo(TAU * Math.sqrt(l / 9.81), 2);
  for (const row of rows.filter((_, i) => i % 100 === 0)) expect(e(row)).toBeCloseTo(e(rows[0]), 7);
  const large = pendulum(l, 110, 24);
  expect(measuredPeriod(large)!).toBeGreaterThan(measuredPeriod(rows)! * 1.25);
});
it('CSV measurements produce a period independently of the simulation and reject malformed data', () => {
  const text =
    't,theta_degrees\n' +
    Array.from({ length: 101 }, (_, i) => `${i / 10},${20 * Math.cos((TAU * i) / 20)}`).join('\n');
  expect(measuredPeriod(parseObservations(text))).toBeCloseTo(2, 10);
  for (const value of [
    'wrong\n0,1\n1,0\n2,-1\n3,0',
    't,theta_degrees\n0,1\n0,2\n1,1\n2,0',
    't,theta_degrees\n0,1\n1,\n2,0\n3,-1',
  ])
    expect(() => parseObservations(value)).toThrow();
});
it('sketch feedback compares only supplied points and detects sign mistakes', () => {
  expect(sketchFeedback(Array(81).fill(null)).rmse).toBeNull();
  const exact = Array.from({ length: 81 }, (_, i) => derivative(-2 + (4 * i) / 80));
  expect(sketchFeedback(exact).rmse).toBe(0);
  expect(sketchFeedback(exact.map((v) => -v)).message).toContain('opposite sign');
});
it('notebook import preserves states and rejects corrupt, duplicate, or unordered recordings', () => {
  const good = {
    version: 1,
    records: [
      {
        id: 'a',
        title: 'A',
        question: 'Why?',
        frames: [
          { at: 0, state: initialExperiment },
          { at: 1, state: { ...initialExperiment, h: 0.03 } },
        ],
      },
    ],
  };
  expect(parseNotebook(JSON.stringify(good))).toEqual(good.records);
  expect(() =>
    parseNotebook(JSON.stringify({ ...good, records: [...good.records, ...good.records] })),
  ).toThrow();
  expect(() =>
    parseNotebook(
      JSON.stringify({
        ...good,
        records: [
          {
            ...good.records[0],
            frames: [
              { at: 1, state: initialExperiment },
              { at: 0, state: initialExperiment },
            ],
          },
        ],
      }),
    ),
  ).toThrow();
  expect(() =>
    parseNotebook(
      JSON.stringify({
        ...good,
        records: [
          { ...good.records[0], frames: [{ at: 0, state: { ...initialExperiment, h: 0 } }] },
        ],
      }),
    ),
  ).toThrow();
});
it('portable lesson data round-trips markup as text and escapes the script boundary', () => {
  const spec = {
      ...defaultLesson,
      title: '<script>alert(1)</script>',
      steps: ['A </script> title', 'B < C', 'D & E'] as [string, string, string],
    },
    html = lessonHtml(spec),
    json = html.match(/id="lesson-spec">([\s\S]*?)<\/script>/)![1];
  expect(JSON.parse(json)).toEqual(spec);
  expect(json).not.toContain('<');
  expect(html).toContain('&lt;script&gt;');
  expect(parseLesson(JSON.stringify(spec))).toEqual(spec);
  expect(() => parseLesson(JSON.stringify({ ...spec, a: 0 }))).toThrow();
});
