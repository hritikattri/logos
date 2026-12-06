import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect, repository } from './fixtures';
import type { Lesson } from '../src/lib/types';

const directory = join(repository, 'outputs/content-preview');
const escapeHtml = (s: string) =>
  s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

test('capture the first screen a reader sees for every catalog lesson', async ({ page }) => {
  test.setTimeout(900_000);
  mkdirSync(directory, { recursive: true });
  const response = await page.request.get('/api/catalog');
  expect(response.ok()).toBe(true);
  const { lessons }: { lessons: Lesson[] } = await response.json();
  expect(lessons.length).toBeGreaterThan(0);
  const cards: string[] = [];
  async function capture(id: string, title: string) {
    const pictures: string[] = [];
    for (const width of [390, 1280]) {
      await page.setViewportSize({ width, height: 844 });
      await page.evaluate(async () => {
        await document.fonts.ready;
        window.scrollTo(0, 0);
      });
      const file = id + '-' + width + '.jpg';
      await page.screenshot({
        path: join(directory, file),
        type: 'jpeg',
        quality: 78,
        animations: 'disabled',
      });
      pictures.push(
        '<a href="' +
          file +
          '"><img loading="lazy" src="' +
          file +
          '" alt="First screen at ' +
          width +
          ' pixels"></a>',
      );
    }
    const headings = await page.locator('main :is(h1,h2,h3):visible').allInnerTexts();
    const seen = new Set<string>();
    const repeated = new Set<string>();
    for (const heading of headings.map((value) => value.trim()).filter(Boolean)) {
      if (seen.has(heading)) repeated.add(heading);
      seen.add(heading);
    }
    const warning = repeated.size ? ' · repeated heading' : '';
    const evidence = [...repeated]
      .map((heading) => '<li>' + escapeHtml(heading) + '</li>')
      .join('');
    cards.push(
      '<details><summary>' +
        escapeHtml(title) +
        warning +
        '</summary>' +
        (evidence ? '<p>Repeated headings in this view</p><ul>' + evidence + '</ul>' : '') +
        '<div>' +
        pictures.join('') +
        '</div></details>',
    );
  }
  for (const lesson of lessons) {
    await test.step(lesson.id, async () => {
      await page.goto('/lesson/' + lesson.id);
      await expect(
        page.getByRole('heading', { name: lesson.title, level: 1, exact: true }),
      ).toBeVisible();
      await expect(page.locator('.lesson-dock')).toBeVisible();
      await capture(lesson.id, lesson.title);
    });
  }
  await page.goto('/workshop/dyson-spheres/review');
  for (const [id, label] of [
    ['shadows', 'Panel shadows'],
    ['sky', 'Candidate G'],
  ]) {
    await page.getByRole('button', { name: label, exact: true }).click();
    await expect(page.locator('.dr-review section:visible figure').first()).toBeVisible();
    await capture('dyson-review-' + id, label);
  }
  writeFileSync(
    join(directory, 'index.html'),
    `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Logos lesson openings</title><style>body{max-width:90rem;margin:auto;padding:1rem;font:1.1rem/1.5 system-ui}summary{cursor:pointer;padding:.5rem}details div{display:grid;grid-template-columns:390fr 1280fr;gap:.75rem}img{width:100%;border:1px solid silver}@media(max-width:650px){details div{display:block}}</style><h1>Lesson openings</h1><p>From the first screen, what problem is the reader trying to solve? What does the diagram represent? Open an image at full size to inspect it.</p><p>${lessons.length} catalog lessons and two Dyson review scenes · phone and desktop</p>${cards.join('\n')}`,
  );
});
