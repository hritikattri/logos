import { describe, expect, it } from 'vitest';
import { restore } from '../../science/model';
import { models, targets } from './models';

// Catch a substituted operand that has no trail in the interface. Check each
// row before adding its answer: a result cannot serve as its own explanation.
const numbers = (text: string) =>
  (text.replace(/(?<=\d),(?=\d{3}(?:\D|$))/g, '').match(/\d+(?:\.\d+)?(?:e[+-]?\d+)?/gi) ?? []).map(
    Number,
  );
const matches = (a: number, b: number) => Math.abs(a - b) <= Math.max(1e-12, Math.abs(a) * 1e-6);

describe('space calculation operands', () => {
  for (const [id, model] of Object.entries(models)) {
    it(id + ' introduces its numerical substitutions', () => {
      const start = restore(model, null);
      const scenarios = [start];
      for (const c of model.controls) {
        const samples =
          c.step === 1 && c.max - c.min <= 15
            ? Array.from({ length: c.max - c.min + 1 }, (_, i) => c.min + i)
            : [c.min, c.max, c.min + Math.floor((c.max - c.min) / (3 * c.step)) * c.step];
        for (const n of samples) scenarios.push({ ...start, [c.key]: n });
      }
      for (const v of scenarios) {
        const known = [...Object.values(v), ...numbers(model.context)];
        for (const row of model.calculate(v)) {
          const words = numbers(row.calculation);
          const candidates = [...known, ...words];
          // Small literal factors, percentages, and powers of ten are ordinary
          // arithmetic. Other operands need a control, a prior result, or working.
          for (const n of numbers(
            row.tex.replace(/\\times\s*10\^\{(-?\d+)\}/g, 'e$1').replace(/10\^\d+/g, ''),
          )) {
            if ([0, 1, 2, 3, 10, 100].includes(n)) continue;
            expect(
              candidates.some((k) => matches(Math.abs(k), n)),
              row.label + ': ' + n + ' in ' + row.tex,
            ).toBe(true);
          }
          known.push(row.value, ...words);
        }
      }
    });
  }
  it('builds every distance from its native source units', () => {
    for (const t of targets) {
      const factors: Record<string, number> = {
        km: 1,
        'million km': 1e6,
        'billion km': 1e9,
        AU: 149597870.7,
        ly: 299792.458 * 365.25 * 86400,
      };
      expect(t.km).toBeCloseTo(t.value * factors[t.unit], 1);
      expect(numbers(t.working)).toContain(t.value);
      if (t.factor !== 1) expect(numbers(t.working).some((n) => matches(n, t.factor))).toBe(true);
    }
  });
});
