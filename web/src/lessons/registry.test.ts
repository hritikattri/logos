import { expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { renderers } from './registry';
it('the embedded renderer inventory agrees with the actual lazy registry', () => {
  const builtIds = JSON.parse(
    readFileSync(new URL('../../public/renderer-ids.json', import.meta.url), 'utf8'),
  );
  expect(Object.keys(renderers).sort()).toEqual(builtIds.sort());
});
