import { expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { math } from '../../lib/math';
import { Reading } from '../../components/reading/Reading';
import { renderMathJax } from '../../lib/typesetting/mathjax';
import { definition } from './Lesson';
import { initialStudy, restoreStudy, studyComplete } from '../../components/research/state';
for (const chapter of definition.chapters)
  it(`${chapter.id}: all equations render and all control extremes produce finite models`, () => {
    const initial = initialStudy(definition).chapters[chapter.id].values;
    for (const part of ['introduction', 'before', 'after', 'conclusion'] as const) {
      const html = renderToStaticMarkup(
        createElement(Reading, { Document: chapter.Reading, part }),
      );
      expect(html.length).toBeGreaterThan(50);
      expect(html).not.toContain('undefined');
    }
    const source = readFileSync(new URL(`./chapters/${chapter.id}.mdx`, import.meta.url), 'utf8');
    const expressions = [...source.matchAll(/tex=\{('(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*")\}/g)];
    expect(expressions.length).toBeGreaterThan(0);
    for (const match of expressions) {
      const parsed = ts.createSourceFile(
        'tex.ts',
        `const tex = ${match[1]};`,
        ts.ScriptTarget.Latest,
      );
      const initializer = (parsed.statements[0] as ts.VariableStatement).declarationList
        .declarations[0].initializer!;
      if (!ts.isStringLiteral(initializer)) throw new Error('Expected an authored TeX string');
      const tex = initializer.text;
      expect(math(tex, true)).toContain('katex-mathml');
      const svg = renderMathJax(tex, 320, 22);
      expect(svg).toContain('<svg');
      expect(svg).toContain('mjx-assistive-mml');
    }
    const cases = [
      initial,
      ...chapter.controls.flatMap((c) =>
        (c.options?.map((o) => o.value) ?? [c.min, c.max]).map((value) => ({
          ...initial,
          [c.key]: value,
        })),
      ),
    ];
    for (const values of cases) {
      const rendered = renderToStaticMarkup(createElement(chapter.scene, { values }));
      expect(rendered).not.toMatch(/NaN|Infinity|undefined/);
      expect(rendered).toMatch(/role="img"|katex-mathml/);
      expect(
        chapter.measurements(values).every((r) => !r.value.match(/NaN|Infinity|undefined/)),
      ).toBe(true);
    }
    expect(chapter.challenge.correct).toBeGreaterThanOrEqual(0);
    expect(chapter.challenge.correct).toBeLessThan(chapter.challenge.choices.length);
  });
it('matches the catalog outline and distinguishes a video exploration from a paper', () => {
  const manifest = JSON.parse(
    readFileSync(
      new URL('../../../../lessons/dirac-antimatter/lesson.json', import.meta.url),
      'utf8',
    ),
  );
  expect(manifest.outline.map((c: { id: string }) => c.id)).toEqual(
    definition.chapters.map((c) => c.id),
  );
  expect(manifest.collection).toBe('research');
  expect(manifest.format).toBe('video');
});
it('preserves each chapter independently and requires a reasoning visit plus a correct check', () => {
  const state = initialStudy(definition);
  for (const c of definition.chapters) {
    state.chapters[c.id].visited = true;
    state.chapters[c.id].answer = c.challenge.correct;
  }
  expect(studyComplete(definition, state)).toBe(true);
  state.chapters.waves.answer = null;
  expect(studyComplete(definition, state)).toBe(false);
  state.chapters.energy.values.p = 2.1;
  state.active = 'tracks';
  expect(restoreStudy(definition, JSON.parse(JSON.stringify(state)))).toEqual(state);
});
it('bounds corrupted checkpoints and ignores impossible menu values and versions', () => {
  const state = initialStudy(definition);
  const raw = JSON.parse(JSON.stringify(state));
  raw.active = 'missing';
  raw.chapters.energy.values.p = Infinity;
  raw.chapters.matrices.values.dimension = 3;
  raw.chapters.waves.step = 99;
  raw.chapters.energy.answer = -1;
  const result = restoreStudy(definition, raw);
  expect(result.active).toBe('energy');
  expect(result.chapters.energy.values.p).toBe(0);
  expect(result.chapters.matrices.values.dimension).toBe(2);
  expect(result.chapters.waves.step).toBe(2);
  expect(result.chapters.energy.answer).toBeNull();
  expect(restoreStudy(definition, { version: 2 })).toEqual(state);
});
