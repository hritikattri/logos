import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { expect, repository, test } from './fixtures';

for (const width of [390, 1440]) {
  test(`@review:reading-papers study journey at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await page.getByRole('link', { name: 'Open the reading research papers journey' }).click();
    const journey = page.locator('.paper-journey');
    const knob = journey.getByRole('slider');
    await expect(knob).toHaveValue('1');
    for (let tick = 1; tick < 4; tick++) await knob.press('ArrowRight');
    await expect(journey.getByRole('img')).toHaveAccessibleName(/20.0 percent.*4%/);
    await expect(journey.getByText(/During transit we receive 9,600/)).toBeVisible();
    const star = await journey.locator('.journey-star').boundingBox();
    const planet = await journey.locator('.journey-planet').boundingBox();
    expect(planet!.width / star!.width).toBeCloseTo(0.2, 2);
    const check = journey.getByRole('checkbox');
    await check.check();
    await page.locator('.lesson-next').click();
    await expect(page.getByText('Saved on this device')).toBeVisible();
    await page.reload();
    await expect(
      journey.getByRole('heading', { name: 'Could the dip be a measurement effect?' }),
    ).toBeVisible();
    await page.locator('.lesson-back').click();
    await expect(check).toBeChecked();
    await expect(knob).toHaveValue('4');
    const captures = join(repository, 'outputs', 'reading-papers', String(width));
    mkdirSync(captures, { recursive: true });
    const menu = page.getByRole('combobox', { name: 'Lesson section', exact: true });
    const values = await menu
      .locator('option')
      .evaluateAll((nodes) => nodes.map((n) => (n as HTMLOptionElement).value));
    expect(values).toHaveLength(9);
    for (const value of values) {
      const id = value.split('/')[1];
      await page.goto('/lesson/reading-papers?part=' + id);
      await expect(menu).toHaveValue(value);
      await expect(
        journey.getByRole('heading', { name: 'Check your understanding' }),
      ).toBeVisible();
      const worked = journey.locator('.journey-answers');
      await expect(worked).toBeHidden();
      await journey.getByText('Show worked answers and concepts', { exact: true }).click();
      await expect(worked.getByRole('heading', { name: 'Concepts used and why' })).toBeVisible();
      expect(await worked.locator('section p').count()).toBeGreaterThan(1);
      expect(await worked.locator('dt').count()).toEqual(await worked.locator('dd').count());
      expect(await worked.locator('dd').count()).toBeGreaterThan(1);
      if (id === 'sensitivity') await expect(worked.getByText(/0.995%/).first()).toBeVisible();
      if (id === 'proof') await expect(worked.getByText(/P \+ 2S = 12/)).toBeVisible();
      expect(await journey.locator('.journey-sources a').count()).toBeGreaterThan(0);
      expect(await page.locator('.katex-error').count()).toBe(0);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
      ).toBe(true);
      await journey.screenshot({ path: join(captures, id + '.png') });
    }
  });
}
