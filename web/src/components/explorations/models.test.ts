import { currentObservation } from './observations';
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  buildModel,
  determinant,
  binomial,
  integrate,
  posterior,
  markovStep,
  heatValue,
  phaseSum,
} from './models';
import { restoreLab } from './types';
import type { ContentDocument, Lesson } from '../../lib/types';
import katex from 'katex';
const root = new URL('../../../../', import.meta.url);
const audit = JSON.parse(
  readFileSync(new URL('docs/sources/learning-library.json', root), 'utf8'),
) as {
  lessons: { id: string; slug: string; topic: string; video_id: string }[];
  articles: { id: string; video_id: string }[];
};
const ids = [...audit.lessons, ...audit.articles].map((x) => x.id);
const content = (id: string): ContentDocument =>
  JSON.parse(readFileSync(new URL(`lessons/${id}/content.json`, root), 'utf8'));
describe('the requested source inventory', () => {
  it('maps all three topic snapshots and every requested video exactly once', () => {
    expect(audit.lessons.filter((x) => x.topic === 'linear-algebra')).toHaveLength(16);
    expect(audit.lessons.filter((x) => x.topic === 'differential-equations')).toHaveLength(10);
    expect(audit.lessons.filter((x) => x.topic === 'probability')).toHaveLength(9);
    expect(new Set(ids).size).toBe(43);
    for (const topic of ['linear-algebra', 'differential-equations', 'probability']) {
      const entries = audit.lessons.filter((x) => x.topic === topic);
      const manifests = entries.map(
        (x) =>
          JSON.parse(readFileSync(new URL(`lessons/${x.id}/lesson.json`, root), 'utf8')) as Lesson,
      );
      expect(manifests.map((m) => m.series!.position).sort((a, b) => a - b)).toEqual(
        Array.from({ length: entries.length }, (_, i) => i + 1),
      );
      expect(manifests.every((m) => m.series!.total === entries.length)).toBe(true);
    }
    expect(audit.articles.map((x) => x.video_id).sort()).toEqual(
      [
        '6akmv1bsz1M',
        'KZeIEiBrT_w',
        'DxL2HoqLbyA',
        'bHIhgxav9LY',
        't-_VPRCtiUg',
        'kTXTPe3wahc',
        'pTn6Ewhb27k',
        'qJZ1Ez28C-A',
      ].sort(),
    );
  });
  for (const id of ids)
    it(`${id}: real content, navigable sections, valid mathematics, finite experiment`, () => {
      const doc = content(id),
        manifest = JSON.parse(
          readFileSync(new URL(`lessons/${id}/lesson.json`, root), 'utf8'),
        ) as Lesson;
      expect(doc.sections.map((s) => s.id)).toEqual(manifest.outline.map((s) => s.id));
      expect(doc.sections.length).toBeGreaterThanOrEqual(6);
      const words = doc.sections
        .flatMap((s) => s.paragraphs)
        .join(' ')
        .split(/\s+/).length;
      expect(words).toBeGreaterThan(manifest.collection === 'research' ? 600 : 200);
      expect(doc.sections.some((s) => s.question)).toBe(true);
      for (const section of doc.sections) {
        if (section.equations.length) {
          expect(section.equation_explanations, `${id}/${section.id}`).toHaveLength(
            section.equations.length,
          );
          expect(section.equation_explanations!.every((p) => p.trim().length > 0)).toBe(true);
        }
      }
      const labs = doc.sections.flatMap((s) => (s.lab ? [s.lab] : []));
      expect(labs.length).toBeGreaterThan(0);
      for (const s of doc.sections)
        for (const tex of s.equations)
          expect(() =>
            katex.renderToString(tex, { throwOnError: true, strict: 'error' }),
          ).not.toThrow();
      for (const spec of labs) {
        const initial = restoreLab(undefined, spec),
          cases = [initial];
        for (const c of spec.controls)
          for (const edge of [c.min, c.max]) cases.push({ ...initial, [c.key]: edge });
        for (const values of cases) {
          const model = buildModel(spec, values);
          expect(model.explanation.length).toBeGreaterThan(20);
          const observation = currentObservation(spec, values, model);
          expect(observation.length).toBeGreaterThan(30);
          expect(observation, `${id}: ${spec.kind}/${spec.mode}`).not.toMatch(
            /\[missing:|NaN|undefined/,
          );
          for (const r of model.readouts)
            if (r.calculation) {
              expect(r.calculation.formula).not.toMatch(/NaN|undefined/);
              expect(r.calculation.explanation.length).toBeGreaterThan(20);
            }
          expect(model.x[1]).toBeGreaterThan(model.x[0]);
          expect(model.y[1]).toBeGreaterThan(model.y[0]);
          const points = [
            ...model.curves.flatMap((c) => c.points),
            ...(model.polygons?.flatMap((p) => p.points) ?? []),
            ...(model.arrows?.flatMap((a) => [a.from, a.to]) ?? []),
            ...(model.dots?.map((d) => d.point) ?? []),
          ];
          expect(points.every((p) => p.every(Number.isFinite))).toBe(true);
          expect(model.readouts.some((r) => /NaN|Infinity/.test(r.value))).toBe(false);
        }
      }
    });
});
describe('independent mathematical checks', () => {
  it('a shear preserves area and reversing orientation changes its sign', () => {
    expect(determinant(1, 2, 0, 1)).toBe(1);
    expect(determinant(0, 1, 1, 0)).toBe(-1);
  });
  it('binomial masses normalize and reproduce a directly enumerated count', () => {
    expect(binomial(4, 3, 0.5)).toBe(0.25);
    for (const p of [0.05, 0.4, 0.95])
      expect(
        Array.from({ length: 41 }, (_, k) => binomial(40, k, p)).reduce((a, b) => a + b, 0),
      ).toBeCloseTo(1, 12);
    expect(binomial(4, 5, 0.5)).toBe(0);
  });
  it('Bayes agrees with natural frequencies and handles impossible evidence', () => {
    expect(posterior(0.01, 0.9, 0.05)).toBeCloseTo(90 / (90 + 495), 12);
    expect(posterior(0, 0.9, 0)).toBeNull();
  });
  it('stationary balance and periodic counterexample both hold', () => {
    expect(markovStep(0.6, 0.2, 0.3)).toBeCloseTo(0.6, 12);
    expect(markovStep(1, 1, 1)).toBe(0);
    expect(markovStep(0, 1, 1)).toBe(1);
  });
  it('heat mode satisfies the PDE and fixed endpoints', () => {
    const x = 0.37,
      t = 0.2,
      k = 0.3,
      harmonic = 3,
      h = 1e-4;
    const dt = (heatValue(x, t + h, k, harmonic) - heatValue(x, t - h, k, harmonic)) / (2 * h);
    const dxx =
      (heatValue(x + h, t, k, harmonic) -
        2 * heatValue(x, t, k, harmonic) +
        heatValue(x - h, t, k, harmonic)) /
      (h * h);
    expect(dt).toBeCloseTo(k * dxx, 5);
    expect(heatValue(0, t, k, harmonic)).toBe(0);
    expect(heatValue(1, t, k, harmonic)).toBeCloseTo(0, 12);
  });
  it('quadrature reproduces a polynomial integral and Gaussian normalization', () => {
    expect(integrate((x) => x * x, 0, 1)).toBeCloseTo(1 / 3, 12);
    expect(integrate((x) => Math.exp(-x * x), -6, 6)).toBeCloseTo(Math.sqrt(Math.PI), 10);
  });
  it('coherent amplitudes cancel or reinforce before squaring', () => {
    expect(phaseSum([0, Math.PI]).intensity).toBeCloseTo(0, 12);
    expect(phaseSum([0.3, 0.3, 0.3]).intensity).toBeCloseTo(1, 12);
  });
  it('clock resynchronization preserves round-trip time', () => {
    for (const e of [0.1, 0.25, 0.5, 0.9]) {
      const cOut = 1 / (2 * e),
        cBack = 1 / (2 * (1 - e));
      expect(1 / cOut + 1 / cBack).toBeCloseTo(2, 12);
    }
  });
  it('restored values reject malformed state and clamp to the authored domain', () => {
    const spec = content('pr-bayes-theorem').sections.find((s) => s.lab)!.lab!;
    expect(restoreLab({ prior: Infinity, sensitivity: 'bad', 'false-positive': 10 }, spec)).toEqual(
      { prior: 0.01, sensitivity: 0.99, 'false-positive': 0.3 },
    );
  });
});
