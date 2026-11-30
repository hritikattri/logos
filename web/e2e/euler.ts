import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

export async function checkEulerLesson(page: Page) {
  await page.setViewportSize({ width: 1440, height: 1080 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const errors: string[] = [],
    external: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('request', (request) => {
    if (!request.url().startsWith('http://127.0.0.1:43122/')) external.push(request.url());
  });
  await page.goto('/');
  await page.getByRole('link', { name: 'Find the natural growth clock', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'A doubling measures a whole interval.' }),
  ).toBeVisible();
  const tabs = page.getByRole('navigation', { name: 'Exponential experiments' });
  const steps = page.getByRole('navigation', { name: 'Build the exponential rule' });
  const prediction = page.getByRole('region', { name: 'Exponential prediction' });
  const readings = page.locator('.eu-observations .eu-readout strong');
  const range = async (id: string, value: string) => {
    await page.locator(id).fill(value);
    await page.locator(id).dispatchEvent('input');
  };
  const saved = async () => {
    await expect(
      page.getByRole('status').filter({ hasText: 'Saved on this device' }),
    ).toBeVisible();
  };
  const capture = async (name: string) => {
    await page.evaluate(() => {
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
      window.scrollTo(0, 0);
    });
    await page.screenshot({
      path: `../outputs/euler-${name}.png`,
      fullPage: true,
      animations: 'disabled',
    });
  };
  const accessible = async () => {
    const result = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
      .analyze();
    expect(
      result.violations.map((v) => ({
        id: v.id,
        nodes: v.nodes.map((n) => ({ target: n.target, reason: n.failureSummary })),
      })),
    ).toEqual([]);
  };
  await expect(readings.nth(2)).toHaveText('1');
  await range('#eu-time', '2');
  await expect(readings.first()).toHaveText('4');
  await expect(readings.nth(1)).toHaveText('4');
  await steps.getByRole('button', { name: '3 Take the limit', exact: true }).click();
  await range('#eu-nudge', '600');
  const normalized = Number(await readings.nth(2).textContent());
  expect(normalized).toBeLessThan(1);
  expect(normalized).toBeGreaterThan(0.69);
  await range('#eu-time', '0');
  await expect(readings.nth(2)).toHaveText(String(normalized));
  await page.getByRole('button', { name: 'a = 1', exact: true }).click();
  await expect(readings.nth(1)).toHaveText('0');
  await page.getByRole('button', { name: 'a = ½', exact: true }).click();
  expect(Number(await readings.nth(1).textContent())).toBeLessThan(0);
  await page.getByRole('button', { name: 'a = 2', exact: true }).click();
  await prediction.getByRole('button', { name: 'B It settles below 1' }).click();
  await capture('measure');
  await accessible();
  await tabs.getByRole('button', { name: /Find the base/ }).click();
  await page.getByRole('button', { name: 'Follow the matching base', exact: true }).click();
  await expect(readings.first()).toHaveText('2');
  await expect(readings.nth(1)).toHaveText('1');
  await page.getByRole('button', { name: 'Shrink h', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Pause shrinking' })).toBeVisible();
  await page.getByRole('button', { name: 'Pause shrinking' }).click();
  await range('#eu-nudge', '600');
  expect(Number(await readings.first().textContent())).toBeGreaterThan(2.71);
  expect(Number(await readings.first().textContent())).toBeLessThan(Math.E);
  await expect(readings.nth(1)).toHaveText('1');
  await expect(page.locator('.eu-calibration-note')).toContainText('still below 1');
  await page.getByRole('button', { name: 'Use e', exact: true }).click();
  expect(Number(await readings.nth(1).textContent())).toBeGreaterThan(1);
  await steps.getByRole('button', { name: '3 Take the limit', exact: true }).click();
  await expect(page.locator('.eu-rate-pair .eu-readout.accent strong')).toHaveText('1');
  await page.locator('.eu-narrative details summary').click();
  await range('#eu-nudge', '700');
  await expect(page.locator('.eu-narrative details')).toHaveAttribute('open', '');
  await prediction.getByRole('button', { name: 'A Greater than 1' }).click();
  await capture('calibrate');
  await accessible();
  await steps.getByRole('button', { name: '4 Connect', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'Compounding is the same calibration.' }),
  ).toBeVisible();
  await tabs.getByRole('button', { name: /Change the clock/ }).click();
  await steps.getByRole('button', { name: '3 Take the limit', exact: true }).click();
  await page.getByRole('button', { name: 'Decay: k = −½' }).click();
  await range('#eu-initial', '3');
  await range('#eu-time', '2');
  expect(Number(await readings.nth(1).textContent())).toBeGreaterThan(0);
  expect(Number(await readings.nth(2).textContent())).toBeLessThan(0);
  await page.getByRole('button', { name: 'Constant: k = 0' }).click();
  await expect(readings.nth(1)).toHaveText('3');
  await expect(readings.nth(2)).toHaveText('0');
  await page.getByRole('button', { name: 'Growth: k = 1' }).click();
  await expect(readings.nth(1)).toHaveText((await readings.nth(2).textContent()) ?? '');
  await prediction.getByRole('button', { name: 'B −2 exp(−0.5t)' }).click();
  await capture('clock');
  await accessible();
  await page.locator('.eu-practice-details>summary').click();
  const practice = page.getByRole('region', { name: 'Exponential derivative exercise' });
  await practice.getByRole('button', { name: 'A 3 exp(5t)' }).click();
  await expect(practice.getByRole('status')).toContainText('Keep the initial multiplier');
  await practice.getByRole('button', { name: 'C 3 exp(2t ln 5)' }).click();
  await practice.getByRole('button', { name: 'A 2 ln 5' }).click();
  await practice.getByRole('button', { name: 'B 6 ln(5) · 5^(2t)' }).click();
  await expect(
    practice.getByRole('heading', { name: 'Same function. A clearer clock.' }),
  ).toBeVisible();
  await page
    .getByRole('textbox', { name: 'Your reflection' })
    .fill(
      'Matching one finite step is different from matching the derivative. The logarithm is the clock factor.',
    );
  await saved();
  const record = await (await page.request.get('/api/progress/eulers-number')).json();
  expect(record.status).toBe('explored');
  expect(record.state.experiments.calibrate.slider).toBe(700);
  await page.reload();
  await expect(tabs.getByRole('button', { name: /Change the clock/ })).toHaveAttribute(
    'aria-current',
    'step',
  );
  await expect(page.locator('#eu-rate')).toHaveValue('1');
  await expect(
    practice.getByRole('heading', { name: 'Same function. A clearer clock.' }),
  ).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Your reflection' })).toHaveValue(/clock factor/);
  for (const width of [320, 390, 768, 1024]) {
    await page.setViewportSize({ width, height: 844 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
      true,
    );
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await capture('mobile');
  await tabs.getByRole('button', { name: /Find the base/ }).click();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.getByRole('button', { name: 'Shrink h', exact: true }).click();
  await expect(page.locator('#eu-nudge')).toHaveValue('1000');
  await saved();
  expect(errors).toEqual([]);
  expect(external).toEqual([]);
}
