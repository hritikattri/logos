import { expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { experiences, tools } from './catalogue';
it('every shipped activity is catalogued at a real lesson destination', () => {
  for (const [id, config] of Object.entries(experiences)) {
    const manifest = JSON.parse(
      readFileSync(new URL(`../../../../lessons/${id}/lesson.json`, import.meta.url), 'utf8'),
    );
    for (const tool of config.tools) {
      expect(
        [...manifest.outline, ...(manifest.activities ?? [])].some(
          (p: { id: string }) => p.id === tool,
        ),
      ).toBe(true);
      expect(tools[tool].correct).toBeLessThan(tools[tool].choices.length);
    }
    expect(config.first === 'reading' || config.tools.includes(config.first)).toBe(true);
  }
  for (const excluded of [
    'notebook',
    'studio',
    'director',
    'situation',
    'language',
    'contrast',
    'detours',
    'handover',
  ])
    expect(Object.keys(tools)).not.toContain(excluded);
});
