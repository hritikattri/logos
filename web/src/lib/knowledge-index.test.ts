import { expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
it('indexes authored explanations and TeX with usable section destinations', () => {
  const entries = JSON.parse(
    readFileSync(new URL('../../public/knowledge-index.json', import.meta.url), 'utf8'),
  ) as { lesson_id: string; part: string; text: string }[];
  const reflection = entries.find(
    (e) => e.lesson_id === 'dirac-antimatter' && e.part === 'reflections',
  )!;
  expect(reflection.text).toContain('anticommute');
  expect(reflection.text).toContain('\\binom');
  expect(
    entries.some((e) => e.lesson_id === 'limits' && e.part === 'hole' && e.text.includes('limit')),
  ).toBe(true);
});
