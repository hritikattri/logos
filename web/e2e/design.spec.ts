import { test, expect } from './fixtures';
import { accessibilityReport } from './accessibility';
test('shared interface has readable controls and stable desktop/mobile layouts', async ({
  page,
}) => {
  await page.goto('/design');
  await expect(page.getByRole('heading', { name: 'Interface components' })).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 1000 });
    await expect
      .poll(() =>
        page
          .locator('.diagram-label text')
          .evaluate((el) => Math.abs((el as SVGTextElement).getScreenCTM()!.a - 1)),
      )
      .toBeLessThan(0.02);
    await page.evaluate(() => {
      (document.activeElement as HTMLElement | null)?.blur();
      window.scrollTo(0, 0);
    });
    expect(
      await page
        .getByLabel('Starting value')
        .evaluate((el) => parseFloat(getComputedStyle(el).fontSize)),
    ).toBeGreaterThanOrEqual(16);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
      true,
    );
    await expect(page.locator('.design-gallery')).toHaveScreenshot(`components-${width}.png`, {
      animations: 'disabled',
      maxDiffPixelRatio: 0.003,
    });
  }
  const result = await accessibilityReport(page);
  expect(result.violations.map((v) => v.id)).toEqual([]);
});
