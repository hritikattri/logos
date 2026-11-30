import { expect, it } from 'vitest';
import { renderMathJax } from './mathjax';

it('wraps a display equation at a narrower width without downloading glyphs', () => {
  const tex = String.raw`S^2=Z^2=I,\qquad ZS+SZ=0`;
  const wide = renderMathJax(tex, 720, 23);
  const narrow = renderMathJax(tex, 240, 23);
  const dimensions = (html: string) => {
    const svg = html.match(/<svg[^>]+>/)![0];
    return {
      width: Number(svg.match(/width="([\d.]+)ex"/)![1]),
      height: Number(svg.match(/height="([\d.]+)ex"/)![1]),
    };
  };
  expect(dimensions(narrow).height).toBeGreaterThan(dimensions(wide).height);
  expect(dimensions(narrow).width).toBeLessThan(dimensions(wide).width);
  expect(narrow).toContain('mjx-assistive-mml');
  expect(narrow).not.toMatch(/(?:src|href)="https?:/);
});
