import { selectSection, selectFrame } from './lesson-navigation';
import { test, expect } from './fixtures';
import { accessibilityReport } from './accessibility';
import type { Page } from '@playwright/test';
const slider = (page: Page, name: string, value: number) =>
  page.getByRole('slider', { name, exact: true }).fill(String(value));
const saved = (page: Page) =>
  expect(page.locator('.save-indicator')).toContainText('Saved on this device');
const open = async (page: Page, id: string, part?: string) => {
  await page.goto(`/lesson/${id}${part ? '?part=' + part : ''}`);
  await expect(page.locator('h1')).toBeVisible();
  await page
    .locator('#lesson-content svg, #lesson-content canvas, #lesson-content .document-section')
    .first()
    .waitFor();
};
test('shipped geometry and sketch activities preserve checkpoints and earlier work', async ({
  page,
}) => {
  await open(page, 'geometric-derivatives');
  await expect(page.locator('[data-activity=derivation]')).toBeVisible();
  await slider(page, 'Starting side · x', 2.3);
  await slider(page, 'Explanation timeline', 1);
  await page
    .getByRole('textbox', { name: 'Your reflection', exact: true })
    .fill('The shrinking corner survives as h until the limit.');
  await saved(page);
  await page.reload();
  await expect(page.getByRole('slider', { name: 'Starting side · x' })).toHaveValue('2.3');
  await expect(page.getByRole('slider', { name: 'Explanation timeline' })).toHaveValue('1');
  await selectSection(page, 'activity/sketch');
  await page.getByRole('button', { name: 'Try an example sketch' }).click();
  await page.getByRole('button', { name: 'Compare with derivative' }).click();
  await saved(page);
  await page.reload();
  await expect(page.locator('.lg-metric').first()).toContainText('100%');
  await selectSection(page, 'activity/reading');
  await page.locator('#starting-input').fill('2.5');
  await saved(page);
  await selectSection(page, 'activity/derivation');
  await expect(page.getByRole('slider', { name: 'Starting side · x' })).toHaveValue('2.3');
  await saved(page);
  const record = await page.request
    .get('/api/progress/geometric-derivatives')
    .then((r) => r.json());
  expect(record.state.parts.square.x).toBe(2.5);
  expect(record.state.learning.tools.sketch.sketch).toHaveLength(81);
  expect(record.notes).toContain('shrinking corner');
  await open(page, 'geometric-derivatives', 'square');
  await expect(page.locator('#starting-input')).toHaveValue('2.5');
  await saved(page);
  await open(page, 'geometric-derivatives');
  await expect(page.locator('#starting-input')).toHaveValue('2.5');
  await open(page, 'combining-functions', 'product');
  await selectFrame(page, 3);
  await page.getByLabel('How is width strip calculated?', { exact: true }).click();
  await expect(page.locator('[data-piece=width]')).toHaveAttribute('data-selected', 'true');
  await slider(page, 'Observation time Δt (seconds)', 0.2);
  await expect(page.getByTestId('added-area')).toHaveText('1.68');
  await saved(page);
  await page.reload();
  await expect(page.getByRole('slider', { name: 'Observation time Δt (seconds)' })).toHaveValue(
    '0.2',
  );
  await page.screenshot({ path: '../outputs/rollout/product-rule.png', fullPage: true });
});
test('3D diagrams, inverse construction, camera preferences and linked surface cuts are shipped', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await open(page, 'la-cross-products', 'cross');
  await page.waitForFunction(() => document.querySelector('canvas')?.dataset.rendered === 'true');
  expect(
    await page.locator('canvas').evaluate((c) => !!(c as HTMLCanvasElement).getContext('webgl2')),
  ).toBe(true);
  await selectFrame(page, 11);
  await slider(page, 'Lift the second vector · t', 1.3);
  await page.getByRole('button', { name: 'Top · xy', exact: true }).click();
  await page.getByRole('button', { name: 'Select u × v', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Select u × v', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await saved(page);
  await page.reload();
  await expect(page.getByRole('button', { name: 'Top · xy', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(page.getByRole('slider', { name: 'Lift the second vector · t' })).toHaveValue('1.3');
  await selectSection(page, 'activity/inverse');
  await slider(page, 'Vector component · y', 1.5);
  await slider(page, 'Vector component · z', 1);
  await slider(page, 'Vector component · x', 1.2);
  await expect(page.locator('.lg-metric').first()).toHaveText('Distance to target0');
  await saved(page);
  await page.screenshot({ path: '../outputs/rollout/vector-construction.png', fullPage: true });
  await open(page, 'partial-derivatives');
  await slider(page, 'Move the cutting plane · y', 1);
  await slider(page, 'Move the point along it · x', 1.5);
  await expect(page.locator('.lg-slice-metrics strong').nth(0)).toHaveText('0.35');
  await expect(page.locator('.lg-slice-metrics strong').nth(1)).toHaveText('0.84');
  await saved(page);
  await page.reload();
  await expect(page.getByRole('slider', { name: 'Move the point along it · x' })).toHaveValue(
    '1.5',
  );
  await page.screenshot({ path: '../outputs/rollout/surface-reading.png', fullPage: true });
  expect(errors).toEqual([]);
});
test('microscope, counterexamples, physics, harmonics and ordinary readings work on phones', async ({
  page,
}) => {
  await open(page, 'local-linearity');
  await slider(page, 'Microscope depth', 4);
  await expect(page.locator('.lg-metric strong').nth(0)).toHaveText('0.0001');
  await page.getByRole('button', { name: 'Absolute value: the corner persists' }).click();
  await expect(page.locator('.lg-metric strong').nth(1)).toHaveText('1');
  await saved(page);
  await page.reload();
  await expect(page.getByRole('slider', { name: 'Microscope depth' })).toHaveValue('4');
  await selectSection(page, 'activity/counterexamples');
  await expect(page.locator('.lg-explain h2').first()).toContainText('never meet');
  await open(page, 'pendulum-models');
  await slider(page, 'Release angle · degrees', 100);
  await page.getByRole('button', { name: 'Use simulated example CSV' }).click();
  await saved(page);
  await page.reload();
  await expect(page.locator('.lg-explain h2').last()).toHaveText(
    'A period measured from your data.',
  );
  await page.screenshot({ path: '../outputs/rollout/pendulum.png', fullPage: true });
  await open(page, 'harmonic-waves');
  await slider(page, 'Common phase', 0.125);
  await slider(page, 'Amplitude · 3×', 0.5);
  const metric = page.locator('.lg-metric strong');
  await expect(metric.first()).toHaveText(await metric.nth(1).innerText());
  await saved(page);
  await page.reload();
  await expect(page.getByRole('slider', { name: 'Amplitude · 3×' })).toHaveValue('0.5');
  for (const [id, part] of [
    ['geometric-derivatives', 'derivation'],
    ['geometric-derivatives', 'sketch'],
    ['combining-functions', 'product'],
    ['la-cross-products', 'cross'],
    ['partial-derivatives', 'surface'],
    ['local-linearity', 'microscope'],
    ['local-linearity', 'counterexamples'],
    ['pendulum-models', 'pendulum'],
    ['harmonic-waves', 'harmonics'],
    ['pr-bayes-theorem-quick', 'explore'],
  ]) {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page, id, part);
    if (['cross', 'surface'].includes(part))
      await page.waitForFunction(
        () => document.querySelector('canvas')?.dataset.rendered === 'true',
      );
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
      true,
    );
    expect(
      (await accessibilityReport(page)).violations.map((v) => ({
        id: v.id,
        nodes: v.nodes.map((n) => ({ target: n.target, summary: n.failureSummary })),
      })),
    ).toEqual([]);
    if (await page.locator('.responsive-plot text').count())
      expect(
        await page
          .locator('.responsive-plot text')
          .first()
          .evaluate(
            (n) =>
              parseFloat(getComputedStyle(n).fontSize) *
              Math.abs((n as SVGTextElement).getScreenCTM()!.a),
          ),
      ).toBeGreaterThanOrEqual(13);
    await page.screenshot({ path: `../outputs/rollout/${id}-${part}-mobile.png`, fullPage: true });
  }
  await page.goto('/design-lab?collection=next&study=microscope');
  await expect(page).toHaveURL(/\/lesson\/local-linearity\?part=microscope/);
});
