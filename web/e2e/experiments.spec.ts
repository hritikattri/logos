import { expectControlsFit } from './control-layout';
import { test, expect } from './fixtures';
test('an author can compare diagrams in isolation and open the same experiment in a lesson', async ({
  page,
}) => {
  await page.goto('/author/experiments');
  await page.getByRole('button', { name: 'Swap columns' }).click();
  await expect(page.locator('.numeric-experiment')).toContainText('-5');
  await expect(page.locator('.diagram-scene [data-label-id="first-label"]')).toHaveText(
    'First (1, 3)',
  );
  await expect(page.locator('.diagram-scene')).toHaveScreenshot('signed-area-reversed.png', {
    animations: 'disabled',
    maxDiffPixelRatio: 0.003,
  });
  await page.getByRole('combobox', { name: 'Experiment' }).selectOption('space.orbit.v1');
  await expect(page.locator('[data-compute-backend="wasm"]')).toBeVisible();
  const orbit = page.getByRole('img', { name: 'Idealized central-body path' });
  await expect(orbit.locator('polyline')).toHaveAttribute('points', /^.{200,}$/);
  await expect(orbit).toHaveScreenshot('orbit-initial.png', {
    animations: 'disabled',
    maxDiffPixelRatio: 0.003,
  });
  await page.goto('/lesson/la-determinant?part=worked');
  await expect(
    page.getByRole('button', { name: 'First column (2, 1)', exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Swap columns' }).click();
  await expect(page.locator('.save-indicator')).toContainText('Saved on this device');
  await page.reload();
  await expect(
    page.getByRole('button', { name: 'First column (1, 3)', exact: true }),
  ).toBeVisible();
});

test('orbit redraws after a control change when the WebAssembly asset is unavailable', async ({
  page,
}) => {
  await page.context().route('**/*.wasm', (route) => route.abort());
  await page.goto('/author/experiments?model=space.orbit.v1');
  const backend = page.locator('[data-compute-backend="javascript"]');
  await expect(backend).toBeVisible();
  const curve = backend.locator('polyline');
  const before = await curve.getAttribute('points');
  await page.getByRole('slider', { name: 'Speed / circular speed' }).fill('0.8');
  await expect(curve).not.toHaveAttribute('points', before!);
  await expect(curve).toHaveAttribute('points', /^.{200,}$/);
});

test('visible calculation steps render readable mathematics across the experiment catalogue', async ({
  page,
}, info) => {
  await page.goto('/author/experiments');
  const picker = page.getByRole('combobox', { name: 'Experiment' });
  await expect(picker.locator('option')).toHaveCount(21);
  const ids = await picker
    .locator('option')
    .evaluateAll((opts) => opts.map((o) => (o as HTMLOptionElement).value));
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 850 });
    for (const id of ids) {
      await picker.selectOption(id);
      if (id.startsWith('dyson.')) {
        const investigation = page.locator('.dyson-lab');
        await expect(investigation).toBeVisible();
        expect(await investigation.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(
          true,
        );
        continue;
      }
      await expectControlsFit(page.locator('.numeric-controls'), id + ' at ' + width);
      const rows = page.locator('.result-row');
      await expect(rows.first()).toBeVisible();
      for (const row of await rows.all()) {
        await expect(row.locator('.result-equation')).toBeVisible();
        await expect(row.locator('.result-law .katex')).toBeVisible();
        await expect(row.locator('.result-equation .katex')).toBeVisible();
        const law = await row.locator('.result-law annotation').textContent();
        expect(law).toContain('=');
        expect(law).not.toBe(await row.locator('.result-equation annotation').textContent());
        expect(await row.evaluate((e) => e.getBoundingClientRect().right <= innerWidth + 1)).toBe(
          true,
        );
        if (id === 'algebra.signed-area.v1') {
          await page.evaluate(() => document.fonts.ready);
          await page
            .locator('.experiment-results')
            .screenshot({ path: info.outputPath('signed-area-results-' + width + '.png') });
        }
      }
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      ).toBe(true);
    }
  }
});
