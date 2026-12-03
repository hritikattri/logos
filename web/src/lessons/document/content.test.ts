import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { math } from '../../lib/math';
import { renderMathJax } from '../../lib/typesetting/mathjax';
import { standaloneNarratives } from '../../components/learning/standaloneNarratives';
import type { ContentDocument } from '../../lib/types';

const root = new URL('../../../../lessons/', import.meta.url);
function manifests(dir: URL): URL[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory()
      ? manifests(new URL(e.name + '/', dir))
      : e.name === 'lesson.json'
        ? [new URL(e.name, dir)]
        : [],
  );
}
describe('published reading sequences', () => {
  for (const path of manifests(root)) {
    const manifest = JSON.parse(readFileSync(path, 'utf8'));
    if (!manifest.content_file) continue;
    const document: ContentDocument = JSON.parse(
      readFileSync(new URL('../' + manifest.content_file, root), 'utf8'),
    );
    it(`${manifest.id}: every paragraph and equation is reachable and every equation typesets`, () => {
      for (const section of document.sections) {
        expect(section.sequence?.length, section.id).toBeGreaterThan(0);
        const paragraphs = new Set(section.sequence!.flatMap((f) => f.paragraphs));
        const equations = new Set(section.sequence!.flatMap((f) => f.equations ?? []));
        expect([...paragraphs].sort((a, b) => a - b)).toEqual(section.paragraphs.map((_, i) => i));
        expect([...equations].sort((a, b) => a - b)).toEqual(section.equations.map((_, i) => i));
        for (const tex of section.equations) {
          expect(math(tex, true)).toContain('katex-mathml');
          expect(renderMathJax(tex, 320, 22)).toContain('<svg');
        }
      }
    });
  }
  it('typesets every new standalone explanation', () => {
    for (const steps of Object.values(standaloneNarratives))
      for (const step of steps) expect(math(step.tex, true)).toContain('katex-mathml');
  });
});
