import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

export async function checkCombiningLesson(page: Page) {
  await page.setViewportSize({ width: 1440, height: 1080 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  // The first journey intentionally interrupts this endpoint; this lesson has its own record.
  await page.goto('/');
  await page.getByRole('link', { name: 'One nudge, three rules', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'One input. Two contributions.' })).toBeVisible();
  const tabs = page.getByRole('navigation', { name: 'Ways to combine functions' });
  const steps = page.getByRole('navigation', { name: 'Build this rule' });
  const intuition = page.getByRole('region', { name: 'Check your intuition' });
  const capture = async (name: string) => {
    await page.evaluate(() => {
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
      window.scrollTo(0, 0);
    });
    await page.screenshot({
      path: `../outputs/combining-${name}.png`,
      fullPage: true,
      animations: 'disabled',
    });
  };
  const save = async () => {
    await expect(
      page.getByRole('status').filter({ hasText: 'Saved on this device' }),
    ).toBeVisible();
  };
  const range = async (selector: string, value: string) => {
    await page.locator(selector).fill(value);
    await page.locator(selector).dispatchEvent('input');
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
  await page.getByRole('button', { name: 'Try cancellation' }).click();
  await steps.getByRole('button', { name: '4 Limit', exact: true }).click();
  await expect(page.locator('.cf-rate-pair>div').nth(1).locator('strong')).toHaveText('0');
  await expect(page.locator('.cf-rate-pair>div').first().locator('strong')).toHaveText('0.4');
  await intuition.getByRole('button', { name: 'B 0', exact: true }).click();
  await range('#cf-nudge', '600');
  await capture('sum');
  await accessible();
  await tabs.getByRole('button', { name: /Multiplying/ }).click();
  await steps.getByRole('button', { name: '4 Limit', exact: true }).click();
  await expect(page.locator('.cf-contributions .coral b')).not.toHaveText('0');
  await page.getByRole('button', { name: 'Freeze height at 3' }).click();
  await expect(page.locator('.cf-contributions .gold b')).toHaveText('0');
  await expect(page.locator('.cf-contributions .coral b')).toHaveText('0');
  await expect(page.locator('.cf-rate-pair>div').nth(1).locator('strong')).toHaveText('6');
  await intuition.getByRole('button', { name: 'B 3p′', exact: true }).click();
  await page.getByRole('button', { name: 'Let both sides change' }).click();
  await capture('product');
  await accessible();
  await tabs.getByRole('button', { name: /Composing/ }).click();
  await steps.getByRole('button', { name: '4 Limit', exact: true }).click();
  await page.getByRole('button', { name: 'Reverse the response' }).click();
  await expect(page.locator('.cf-map-values')).toContainText('2.56');
  const rates = page.locator('.cf-chain-rates strong');
  expect(Number(await rates.first().textContent())).toBeGreaterThan(0);
  expect(Number(await rates.nth(1).textContent())).toBeLessThan(0);
  await page.getByRole('button', { name: 'Zero middle change' }).click();
  await expect(rates.nth(1)).toHaveText('undefined');
  await expect(page.locator('.cf-special')).toContainText('split outer ratio is 0/0');
  await expect(page.locator('.cf-rate-pair>div').first().locator('strong')).toHaveText('0');
  await page.getByRole('button', { name: 'Zero inner slope' }).click();
  await expect(page.locator('.cf-rate-pair>div').nth(1).locator('strong')).toHaveText('0');
  expect(
    Number(await page.locator('.cf-rate-pair>div').first().locator('strong').textContent()),
  ).toBeGreaterThan(0);
  await intuition.getByRole('button', { name: 'A x²', exact: true }).click();
  await page.getByRole('button', { name: 'Reverse the response' }).click();
  await page.locator('.cf-explanation details summary').click();
  await range('#cf-nudge', '450');
  await expect(page.locator('.cf-explanation details')).toHaveAttribute('open', '');
  await capture('chain');
  await accessible();
  await page.locator('.cf-practice-details>summary').click();
  const practice = page.getByRole('region', { name: 'Combine all three rules' });
  await practice.getByRole('button', { name: 'A Multiplication' }).click();
  await expect(practice.getByRole('status')).toContainText('last operation');
  await practice.getByRole('button', { name: 'C Addition' }).click();
  await practice.getByRole('button', { name: 'A Multiply their values' }).click();
  await practice.getByRole('button', { name: 'B 3 cos(3x)' }).click();
  await expect(
    practice.getByRole('heading', { name: 'The structure gives you the route.' }),
  ).toBeVisible();
  await page
    .getByRole('textbox', { name: 'Your reflection' })
    .fill(
      'The outer derivative is evaluated at the inner value. Products count strips, not just the corner.',
    );
  await save();
  const savedResponse = await page.request.get('/api/progress/combining-functions');
  const record = await savedResponse.json();
  expect(record.status).toBe('explored');
  expect(record.state.experiments.chain.slider).toBe(450);
  await page.reload();
  await expect(tabs.getByRole('button', { name: /Composing/ })).toHaveAttribute(
    'aria-current',
    'step',
  );
  await expect(page.locator('#cf-nudge')).toHaveValue('450');
  await expect(
    practice.getByRole('heading', { name: 'The structure gives you the route.' }),
  ).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Your reflection' })).toHaveValue(
    /outer derivative/,
  );
  for (const width of [320, 390, 768, 1024]) {
    await page.setViewportSize({ width, height: 844 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
      true,
    );
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await capture('mobile');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.getByRole('button', { name: 'Shrink h', exact: true }).click();
  await expect(page.locator('#cf-nudge')).toHaveValue('1000');
  await save();
  expect(errors).toEqual([]);
}
