import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import type { Catalog } from '../src/lib/types';
import { accessibilityReport } from './accessibility';
const ids = [
  'energy',
  'waves',
  'initial-data',
  'linearize',
  'reflections',
  'uncertainty',
  'matrices',
  'spin',
  'sea',
  'tracks',
  'time',
  'universe',
];
const correct = [1, 2, 0, 2, 1, 0, 2, 0, 2, 1, 0, 2];
export async function checkResearch(page: Page) {
  await page.goto('/');
  const catalog = (await (await page.request.get('/api/catalog')).json()) as Catalog;
  await page.getByLabel('Filter by topic').selectOption('Calculus');
  await expect(page.locator('.lesson-card')).toHaveCount(
    catalog.lessons.filter(
      (lesson) => lesson.topic === 'Calculus' && lesson.collection !== 'research',
    ).length,
  );
  await page.reload();
  await expect(page.getByLabel('Filter by topic')).toHaveValue('Calculus');
  await page
    .getByRole('navigation', { name: 'Main navigation' })
    .getByRole('link', { name: 'Research', exact: true })
    .click();
  await expect(page.getByRole('heading', { name: 'Research', exact: true })).toBeVisible();
  await page.reload();
  await expect(page.locator('.lesson-card')).toHaveCount(
    catalog.lessons.filter((lesson) => lesson.collection === 'research').length,
  );
  const dirac = page
    .locator('.lesson-card')
    .filter({ has: page.locator('a[href="/lesson/dirac-antimatter"]') });
  await expect(dirac.locator('.art-label')).toHaveText('VIDEO EXPLORATION');
  await page.screenshot({
    path: '../outputs/research-library.png',
    fullPage: true,
    animations: 'disabled',
  });
  await dirac.getByRole('link', { name: 'Open the exploration', exact: true }).click();
  await expect(page.getByRole('region', { name: 'Primary source' })).toContainText('Veritasium');
  const reading = (name: string) =>
    page
      .locator('.research-readings>div')
      .filter({ has: page.getByText(name, { exact: true }) })
      .locator('strong');
  const range = async (key: string, value: string) => {
    await page.locator(`#research-${key}`).fill(value);
    await page.locator(`#research-${key}`).dispatchEvent('input');
  };
  for (let i = 0; i < ids.length; i++)
    await test.step(`Research: ${ids[i]}`, async () => {
      await page.getByRole('button', { name: /Chapters ·/ }).click();
      await page
        .getByRole('navigation', { name: 'Exploration chapters' })
        .getByRole('button')
        .nth(i)
        .click();
      await expect(page.locator('.research-chapter')).toHaveAttribute('data-chapter', ids[i]);
      const source = page.locator('.research-timestamp');
      expect(await source.getAttribute('href')).toContain('Y-W-w8yNiKU&t=');
      if (i === 0) {
        await range('p', '3');
        await expect(reading('Total energy / mc²')).toHaveText('3.1623');
      }
      if (i === 1) {
        await range('k', '2');
        await expect(reading('Energy ℏω')).toHaveText('2');
      }
      if (i === 2) {
        await range('mix', '1.5');
        await expect(reading('Conserved signed density (scaled)')).toHaveText('-1.25');
      }
      if (i === 3) {
        await page.locator('#research-b').selectOption('-1');
        await expect(reading('(αp + β)²')).toHaveText('0');
        await expect(reading('Required p² + 1')).toHaveText('2');
      }
      if (i === 4) {
        await page.locator('.rs-calculation > summary').click();
        await page.locator('#research-order').selectOption('1');
        await expect(page.getByTestId('final-vector')).toHaveText('(-2, 1)');
      }
      if (i === 5) {
        await range('sigma', '.5');
        await expect(reading('Momentum standard deviation Δp')).toHaveText('1');
        await expect(reading('Product Δx Δp')).toHaveText('0.5');
      }
      if (i === 6) {
        await page.locator('#research-dimension').selectOption('2');
        await page.locator('#research-pair').selectOption('2');
        await expect(reading('Passing distinct pairs')).toHaveText('3 / 6');
        await expect(reading('Largest entry of selected AB + BA')).toHaveText('2');
        await page.locator('#research-dimension').selectOption('4');
        await expect(reading('Passing distinct pairs')).toHaveText('6 / 6');
        await expect(reading('Largest entry of selected AB + BA')).toHaveText('0');
      }
      if (i === 7) {
        await range('p', '2');
        await expect(reading('Mode energy E / mc²')).toHaveText('2.2361');
        await page.locator('#research-spin').selectOption('-1');
        await expect(reading('Mode energy E / mc²')).toHaveText('2.2361');
        await expect(reading('Sum of component weights')).toHaveText('1');
      }
      if (i === 8) {
        await page.locator('#research-hole').selectOption('1');
        await expect(reading('Charge change relative to filled reference')).toHaveText('+1e');
        await expect(reading('Energy change in this toy level')).toHaveText('1');
      }
      if (i === 9) {
        await page.locator('#research-direction').selectOption('-1');
        await expect(reading('Tighter-curving half')).toHaveText('lower');
        await range('field', '2');
        await expect(reading('Radius after plate (scaled)')).toHaveText('0.6');
      }
      if (i === 10) {
        await page.locator('#research-reading').selectOption('1');
        await range('time', '1');
        await expect(reading('Detected positron energy')).toHaveText('positive');
      }
      if (i === 11) {
        await page.getByRole('button', { name: 'Perfectly balanced population' }).click();
        await expect(reading('Matter left (count model)')).toHaveText('0');
        await expect(reading('Antimatter left (count model)')).toHaveText('0');
        await range('p', '3');
        await expect(reading('Energy per outgoing photon / mc²')).toHaveText('3.1623');
      }
      await expect(page.locator('.research-explanation')).toHaveCount(3);
      expect(await page.locator('.research-equation:visible').count()).toBeGreaterThanOrEqual(2);
      await expect(page.locator('.research-equation:visible').first()).toHaveAttribute(
        'data-typesetter',
        'mathjax',
      );
      const prose = await page
        .locator('.research-explanation>p')
        .first()
        .evaluate((el) => ({
          size: parseFloat(getComputedStyle(el).fontSize),
          width: el.getBoundingClientRect().width,
        }));
      expect(prose.size).toBeGreaterThanOrEqual(18);
      expect(prose.width).toBeLessThanOrEqual(800);
      const choices = page
        .getByRole('region', { name: 'Check your understanding' })
        .getByRole('button');
      if (i === 0) {
        await choices.nth(0).click();
        await expect(page.locator('.research-feedback')).toContainText('rest energy');
      }
      await choices.nth(correct[i]).click();
      await expect(choices.nth(correct[i])).toHaveClass('correct');
      await expect(
        page.getByRole('status').filter({ hasText: 'Saved on this device' }),
      ).toBeVisible();
      const access = await accessibilityReport(page);
      expect(
        access.violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.failureSummary) })),
      ).toEqual([]);
      for (const width of [320, 390, 768, 1024]) {
        await page.setViewportSize({ width, height: 900 });
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
        ).toBe(true);
      }
      if ([0, 4, 6, 9, 11].includes(i)) {
        await page.setViewportSize({ width: 390, height: 900 });
        await page.evaluate(() => {
          if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
          window.scrollTo(0, 0);
        });
        await page.screenshot({
          path: `../outputs/research-${ids[i]}-mobile.png`,
          fullPage: true,
          animations: 'disabled',
        });
      }
      await page.setViewportSize({ width: 1440, height: 1080 });
    });
  await expect(page.getByRole('heading', { name: 'All 12 chapters checked' })).toBeVisible();
  await page
    .getByRole('textbox', { name: 'Your reflection', exact: true })
    .fill(
      'The matrix cancellations are exact; the track adds evidence; the cosmic excess remains a separate question.',
    );
  await expect(page.getByRole('status').filter({ hasText: 'Saved on this device' })).toBeVisible();
  const record = await (await page.request.get('/api/progress/dirac-antimatter')).json();
  expect(record.status).toBe('explored');
  expect(record.state.chapters.energy.values.p).toBe(3);
  expect(record.state.chapters.matrices.values.dimension).toBe(4);
  await page.reload();
  await expect(page.locator('.research-chapter')).toHaveAttribute('data-chapter', 'universe');
  await expect(page.getByRole('heading', { name: 'All 12 chapters checked' })).toBeVisible();
  await page.getByRole('button', { name: /Chapters ·/ }).click();
  await page
    .getByRole('navigation', { name: 'Exploration chapters' })
    .getByRole('button')
    .nth(6)
    .click();
  await expect(page.locator('#research-pair')).toHaveValue('2');
  await expect(page.getByRole('status').filter({ hasText: 'Saved on this device' })).toBeVisible();
  await page.evaluate(() => {
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    window.scrollTo(0, 0);
  });
  await page.screenshot({
    path: '../outputs/research-matrices-desktop.png',
    fullPage: true,
    animations: 'disabled',
  });
  await page.getByRole('link', { name: 'Research library', exact: true }).click();
  await expect(page.locator('.lesson-card')).toHaveCount(
    catalog.lessons.filter((lesson) => lesson.collection === 'research').length,
  );
  await page.getByRole('button', { name: 'Physics', exact: true }).click();
  await page.getByLabel('Filter by topic').selectOption('Quantum physics');
  await expect(page.locator('.lesson-card')).toHaveCount(
    catalog.lessons.filter(
      (lesson) =>
        lesson.collection === 'research' &&
        lesson.subject === 'Physics' &&
        lesson.topic === 'Quantum physics',
    ).length,
  );
  await page.setViewportSize({ width: 390, height: 900 });
  await page.screenshot({
    path: '../outputs/research-library-mobile.png',
    fullPage: true,
    animations: 'disabled',
  });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
    true,
  );
  await page.getByRole('link', { name: 'Continue exploring', exact: true }).click();
  const route = page.getByRole('button', { name: /Chapters ·/ });
  await expect(route).toHaveAttribute('aria-expanded', 'false');
  await route.click();
  await expect(route).toHaveAttribute('aria-expanded', 'true');
  await page
    .getByRole('navigation', { name: 'Exploration chapters' })
    .getByRole('button')
    .first()
    .click();
  await expect(route).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('#research-p')).toHaveValue('3');
  await page.setViewportSize({ width: 1440, height: 1080 });
}
