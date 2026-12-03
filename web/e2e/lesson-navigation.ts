import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';
export async function selectSection(page: Page, value: string) {
  const menu = page.getByRole('combobox', { name: 'Lesson section', exact: true });
  await menu.waitFor();
  if (
    value.startsWith('section/') &&
    (await menu.locator(`option[value="${value}"]`).count()) === 0
  ) {
    await menu.selectOption('activity/reading');
    await expect(menu.locator(`option[value="${value}"]`)).toHaveCount(1);
  }
  await menu.selectOption(value);
}
export async function selectExample(page: Page, index: number) {
  const menu = page.getByRole('combobox', { name: 'Lesson section', exact: true });
  await expect(menu).toBeVisible();
  await expect(menu.locator('option').first()).toBeAttached();
  if ((await menu.locator('option[value^="section/"]').count()) === 0)
    await menu.selectOption('activity/reading');
  await expect(menu.locator('option[value^="section/"]').nth(index)).toBeAttached();
  await menu.selectOption(
    (await menu.locator('option[value^="section/"]').nth(index).getAttribute('value'))!,
  );
}
export async function selectFrame(page: Page, index: number) {
  await page
    .getByRole('combobox', { name: 'Explanation', exact: true })
    .selectOption(String(index));
}
export async function openPractice(page: Page) {
  const details = page.locator('.lesson-practice').first();
  if (!(await details.evaluate((el) => (el as HTMLDetailsElement).open)))
    await details.locator(':scope > summary').click();
}
