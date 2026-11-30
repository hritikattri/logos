import { mathjax } from '@mathjax/src/js/mathjax.js';
import { TeX } from '@mathjax/src/js/input/tex.js';
import { SVG } from '@mathjax/src/js/output/svg.js';
import { liteAdaptor } from '@mathjax/src/js/adaptors/liteAdaptor.js';
import { RegisterHTMLHandler } from '@mathjax/src/js/handlers/html.js';
import { MathJaxTexFont } from '@mathjax/mathjax-tex-font/js/svg.js';
import '@mathjax/src/js/input/tex/base/BaseConfiguration.js';
import '@mathjax/src/js/input/tex/ams/AmsConfiguration.js';
import '@mathjax/src/js/input/tex/newcommand/NewcommandConfiguration.js';
import '@mathjax/src/js/input/tex/boldsymbol/BoldsymbolConfiguration.js';
import { AssistiveMmlHandler } from '@mathjax/src/js/a11y/assistive-mml.js';
// The complete, static TeX font has no CDN-loaded ranges. Each expression owns its glyph cache.
const adaptor = liteAdaptor();
AssistiveMmlHandler(RegisterHTMLHandler(adaptor));
const input = new TeX({
  packages: ['base', 'ams', 'newcommand', 'boldsymbol'],
  formatError: (_jax: unknown, error: unknown) => {
    throw error;
  },
});
const output = new SVG({
  fontData: MathJaxTexFont,
  fontCache: 'local',
  displayOverflow: 'linebreak',
  linebreaks: { inline: true, width: '100%', lineleading: 0.25 },
});
const document = mathjax.document('', {
  InputJax: input,
  OutputJax: output,
  enableAssistiveMml: true,
});
const cache = new Map<string, string>();
export function renderMathJax(tex: string, width = 720, em = 23, display = true): string {
  const key = JSON.stringify([tex, Math.round(width), em, display]);
  const saved = cache.get(key);
  if (saved) return saved;
  const node = document.convert(tex, {
      display,
      em,
      ex: em * 0.5,
      containerWidth: Math.max(140, width),
    }),
    markup = adaptor.outerHTML(node);
  if (cache.size >= 256) cache.delete(cache.keys().next().value!);
  cache.set(key, markup);
  return markup;
}
