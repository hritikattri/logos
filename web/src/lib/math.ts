import katex from 'katex';
import 'katex/dist/katex.min.css';
const cache = new Map<string, string>();
export function math(source: string, display = false): string {
  const key = `${display}:${source}`;
  let rendered = cache.get(key);
  if (!rendered) {
    rendered = katex.renderToString(source, {
      displayMode: display,
      throwOnError: true,
      strict: 'error',
      trust: false,
      output: 'htmlAndMathml',
    });
    // Live substitutions change on every slider movement. Bound retained markup.
    if (cache.size >= 512) cache.delete(cache.keys().next().value!);
    cache.set(key, rendered);
  }
  return rendered;
}
export function inlineMath(copy: string): string {
  return copy.replace(/\$([^$\n]+)\$/g, (_, source: string) => math(source));
}
