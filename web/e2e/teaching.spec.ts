import { test, expect } from './fixtures';
import { selectSection, selectFrame, openPractice } from './lesson-navigation';
import { accessibilityReport } from './accessibility';
import { standaloneNarratives } from '../src/components/learning/standaloneNarratives';
const saved = (page: import('@playwright/test').Page) =>
  expect(page.locator('.save-indicator')).toContainText('Saved on this device');

test('standalone arguments retain their step and model input together', async ({ page }, info) => {
  for (const [id, part, control, value] of [
    ['local-linearity', 'microscope', 'Microscope depth', '2'],
    ['partial-derivatives', 'surface', 'Move the point along it · x', '1'],
    ['pendulum-models', 'pendulum', 'Release angle · degrees', '100'],
    ['harmonic-waves', 'harmonics', 'Amplitude · 3×', '0.5'],
  ]) {
    await page.goto(`/lesson/${id}?part=${part}`);
    const steps = standaloneNarratives[part];
    await page.getByRole('slider', { name: control, exact: true }).fill(value);
    for (let i = 0; i < steps.length; i++) {
      await selectFrame(page, i);
      await expect(page.locator('.lesson-guided-reading h2')).toHaveText(steps[i].title);
      await expect(page.locator('.lesson-guided-reading p')).toHaveText(steps[i].paragraph);
    }
    await saved(page);
    await page.reload();
    await expect(page.getByRole('combobox', { name: 'Explanation', exact: true })).toHaveValue(
      String(steps.length - 1),
    );
    await expect(page.getByRole('slider', { name: control, exact: true })).toHaveValue(value);
    await page.screenshot({ path: info.outputPath(id + '-argument.png'), fullPage: true });
  }
});

test('every lesson uses one menu and the same fixed navigation positions', async ({ page }) => {
  const catalog = await page.request.get('/api/catalog').then((r) => r.json());
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  let reference: { x: number; y: number } | undefined;
  for (const lesson of catalog.lessons) {
    await page.goto('/lesson/' + lesson.id);
    await expect(page.getByRole('combobox', { name: 'Lesson section', exact: true })).toHaveCount(
      1,
    );
    await expect(page.locator('.lesson-dock')).toBeVisible();
    const back = await page.locator('.lesson-dock .lesson-back').boundingBox();
    expect(back).not.toBeNull();
    if (!reference) reference = { x: back!.x, y: back!.y };
    expect(back!.x, lesson.id).toBeCloseTo(reference.x, 0);
    expect(back!.y, lesson.id).toBeCloseTo(reference.y, 0);
    await expect(page.locator('.lesson-dock .lesson-next')).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),
      lesson.id,
    ).toBe(false);
  }
  expect(errors).toEqual([]);
});

test('guided context, live cross product, optional calculations and old work survive reload', async ({
  page,
}) => {
  await page.goto('/lesson/combining-functions');
  await expect(page.locator('.lesson-dock-position')).toContainText('1 / 8');
  await expect(page.locator('.lg-explanation')).toContainText('width');
  await expect(page.locator('.lg-area-object')).toHaveCount(1);
  await selectFrame(page, 1);
  await expect(page.locator('.lg-explanation')).toContainText('Δ means “change in.”');
  await page.getByRole('slider', { name: 'Input change h', exact: true }).fill('0.02');
  await selectFrame(page, 3);
  await expect(page.locator('.lg-area-object')).toHaveCount(4);
  await expect(page.locator('.lg-explanation')).toContainText('added width × added height');
  const corner = page.getByLabel('How is corner calculated?', { exact: true });
  await expect(corner).toContainText('0.0008');
  await corner.click();
  await expect(page.locator('.lesson-calculation[open]')).toContainText('0.02 × 0.04');
  await selectFrame(page, 6);
  await expect(page.locator('.lg-explanation')).toContainText('approaches 8');
  await page
    .getByRole('textbox', { name: 'Your reflection', exact: true })
    .fill('Keep the exact corner before the limit.');
  await saved(page);
  await selectSection(page, 'activity/reading');
  await page.locator('#cf-input').fill('1.25');
  await saved(page);
  await selectSection(page, 'activity/product');
  await expect(page.getByRole('combobox', { name: 'Explanation', exact: true })).toHaveValue('6');
  await saved(page);
  await page.reload();
  await expect(page.getByRole('slider', { name: 'Input change h', exact: true })).toHaveValue(
    '0.02',
  );
  await expect(page.getByRole('textbox', { name: 'Your reflection', exact: true })).toHaveValue(
    'Keep the exact corner before the limit.',
  );
  const product = await page.request.get('/api/progress/combining-functions').then((r) => r.json());
  expect(product.state.experiments.sum.x).toBe(1.25);
  expect(product.state.learning.frames.product).toBe(6);
  await selectFrame(page, 7);
  await expect(page.locator('.lg-explanation')).toContainText(
    'Multiplying the side rates alone would miss the original side lengths.',
  );
  await page.goto('/lesson/la-cross-products?part=cross');
  await page.waitForFunction(() => document.querySelector('canvas')?.dataset.rendered === 'true');
  await expect(page.locator('.lg-floating-labels button')).toHaveCount(1);
  for (let i = 0; i < 12; i++) {
    await selectFrame(page, i);
    await expect(page.locator('.lg-explanation h2')).toBeVisible();
  }
  await page.getByRole('slider', { name: 'Lift the second vector · t', exact: true }).fill('0');
  await page.getByRole('slider', { name: 'Perpendicular height', exact: true }).fill('0');
  await expect(page.locator('.lesson-live-explanation')).toContainText(
    'zero vector has no direction',
  );
  await page.getByRole('button', { name: 'Reset vector inputs', exact: true }).click();
  await page.getByRole('button', { name: 'Reverse the input order', exact: true }).click();
  await page.getByRole('button', { name: 'Top · xy', exact: true }).click();
  await saved(page);
  await page.reload();
  await expect(page.getByRole('combobox', { name: 'Explanation', exact: true })).toHaveValue('11');
  await expect(
    page.getByRole('button', { name: 'Reverse the input order', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('button', { name: 'Top · xy', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
});

test('construction is available as a selected exercise and persists its measurements', async ({
  page,
}) => {
  await page.goto('/lesson/geometric-derivatives?part=secant');
  await page.getByRole('button', { name: 'Place point A', exact: true }).click();
  await page.locator('.lesson-dock .lesson-next').click();
  await page.getByRole('slider', { name: 'Horizontal gap · h', exact: true }).fill('.6');
  await page.getByRole('button', { name: 'Place point B', exact: true }).click();
  await page.locator('.lesson-dock .lesson-next').click();
  await page.getByRole('button', { name: 'Connect A and B', exact: true }).click();
  await expect(page.locator('.lesson-triangle-key')).toContainText('Line slope: 1.3');
  await page.getByRole('button', { name: 'Run ÷ rise', exact: true }).click();
  await expect(page.locator('.lg-note')).toContainText('horizontal change per vertical change');
  await page.getByRole('button', { name: 'Rise ÷ run', exact: true }).click();
  await page.locator('.lesson-dock .lesson-next').click();
  await page.getByRole('slider', { name: 'Horizontal gap · h', exact: true }).fill('0.02');
  await expect(page.locator('.lesson-triangle-key')).toContainText('Line slope: 1.01');
  await saved(page);
  await page.reload();
  await expect(page.getByRole('combobox', { name: 'Explanation', exact: true })).toHaveValue('3');
  await expect(page.getByRole('slider', { name: 'Horizontal gap · h', exact: true })).toHaveValue(
    '0.02',
  );
});

test('calculus, document, construction and research share readable phone layouts', async ({
  page,
}, info) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  for (const [id, part] of [
    ['combining-functions', 'product'],
    ['la-cross-products', 'cross'],
    ['geometric-derivatives', 'secant'],
    ['limits', 'hole'],
    ['pr-bayes-theorem', 'explore'],
    ['de-heat-equation', 'explore'],
    ['dirac-antimatter', 'energy'],
  ]) {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/lesson/' + id + '?part=' + part);
    await expect(page.getByRole('combobox', { name: 'Lesson section', exact: true })).toHaveCount(
      1,
    );
    await expect(page.locator('.lesson-dock')).toBeVisible();
    const plot = page.locator('.lg-webgl canvas');
    if (await plot.count())
      await page.waitForFunction(
        () => document.querySelector('canvas')?.dataset.rendered === 'true',
      );
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      id,
    ).toBe(true);
    const pager = await page.locator('.lesson-dock').boundingBox();
    expect(pager!.y + pager!.height, id).toBeLessThanOrEqual(844);
    expect(
      (await accessibilityReport(page)).violations.map((v) => ({
        id: v.id,
        nodes: v.nodes.map((n) => ({ target: n.target, message: n.failureSummary })),
      })),
      id,
    ).toEqual([]);
    await page.screenshot({ path: info.outputPath(id + '-phone.png'), fullPage: true });
  }
  await page.goto('/lesson/pr-bayes-theorem?part=check');
  await openPractice(page);
  await expect(
    page.getByRole('region', { name: 'Check your understanding', exact: true }),
  ).toBeVisible();
  expect(errors).toEqual([]);
});

test('equations retain their own explanations and model definitions stay with the diagram', async ({
  page,
}) => {
  for (const id of [
    'la-vectors',
    'de-differential-equations',
    'pr-bayes-theorem',
    'many-worlds-measurement',
    'quantum-paths-action',
  ]) {
    const document = await page.request.get('/api/content/' + id).then((r) => r.json());
    const modelSection = document.sections.find((s: { lab?: unknown }) => s.lab);
    await page.goto(`/lesson/${id}?part=${modelSection.id}`);
    await expect(page.locator('.lesson-model-context')).toHaveText(modelSection.lab.context);
    const section = document.sections.find((s: { equations: string[] }) => s.equations.length);
    await selectSection(page, 'section/' + section.id);
    for (let i = 0; i < section.equations.length; i++) {
      const frameIndex = section.sequence.findIndex((f: { equations: number[] }) =>
        f.equations.includes(i),
      );
      const frame = section.sequence[frameIndex];
      await selectFrame(page, frameIndex);
      for (const paragraph of frame.paragraphs)
        await expect(page.locator('.lesson-reading-frame')).toContainText(
          section.paragraphs[paragraph],
        );
      await expect(page.locator('.lesson-reading-frame h3')).toHaveText(frame.title);
      await expect(
        page.locator('.lesson-reading-frame .research-equation').nth(frame.equations.indexOf(i)),
      ).toHaveAttribute('data-typesetter', 'mathjax');
    }
    await page.setViewportSize({ width: 390, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
      true,
    );
    await page.setViewportSize({ width: 1440, height: 1080 });
  }
});
