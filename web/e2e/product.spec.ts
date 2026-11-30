import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { checkCombiningLesson } from './combining';
import { checkEulerLesson } from './euler';
import { checkResearch } from './research';
import { checkToolkit } from './toolkit';
import { checkDiagramFramework } from './diagrams';
import { checkCalculusLessons } from './calculus';

async function saved(page: Page) {
  await expect(page.getByRole('status').filter({ hasText: 'Saved on this device' })).toBeVisible();
}
async function noOverflow(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
    true,
  );
}
async function setRange(page: Page, selector: string, value: string) {
  const slider = page.locator(selector);
  await slider.fill(value);
  await slider.dispatchEvent('input');
}

test('library → experiment → reflection → persisted resume, desktop and mobile', async ({
  page,
  context,
}) => {
  const errors: string[] = [];
  const external: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('request', (request) => {
    if (!request.url().startsWith('http://127.0.0.1:43122/')) external.push(request.url());
  });
  await test.step('Navigate Learn and Research; rebuild the Dirac explanation', () =>
    checkResearch(page));
  await checkDiagramFramework(page);
  await checkToolkit(page);
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Learn', exact: true })).toBeVisible();
  await page.screenshot({
    path: '../outputs/product-library.png',
    fullPage: true,
    animations: 'disabled',
  });
  const libraryAccess = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
    .analyze();
  expect(
    libraryAccess.violations.map((v) => ({
      id: v.id,
      nodes: v.nodes.map((n) => ({ target: n.target, reason: n.failureSummary })),
    })),
  ).toEqual([]);
  await page.keyboard.press('/');
  await expect(page.getByRole('searchbox')).toBeFocused();
  await page.getByRole('searchbox').fill('this-does-not-exist');
  await expect(page.getByRole('heading', { name: 'No ideas found here yet.' })).toBeVisible();
  await page.getByRole('button', { name: 'Clear search & filters' }).click();
  await page.getByRole('button', { name: 'Mathematics', exact: true }).click();
  await page
    .locator('article')
    .filter({ has: page.getByRole('heading', { name: 'See the derivative happen' }) })
    .getByRole('link', { name: 'Open the exploration' })
    .click();
  await expect(page.getByRole('slider', { name: 'Starting side length x' })).toBeVisible();
  await page.screenshot({
    path: '../outputs/product-lesson.png',
    fullPage: true,
    animations: 'disabled',
  });
  const lessonAccess = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
    .analyze();
  expect(
    lessonAccess.violations.map((v) => ({
      id: v.id,
      nodes: v.nodes.map((n) => ({ target: n.target, reason: n.failureSummary })),
    })),
  ).toEqual([]);
  await setRange(page, '#starting-input', '2.5');
  await setRange(page, '#input-change', '600');
  await page.getByRole('button', { name: '4 Take the limit', exact: true }).click();
  await expect(
    page.getByRole('columnheader', { name: 'Distance to limit', exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: /Two strips and a corner/ }).click();
  await expect(page.getByText('1 of 5 pictures explored', { exact: true })).toBeVisible();
  const reflection =
    'The corner is part of the exact change; its contribution vanishes only after dividing by h and taking a limit.';
  await page.getByRole('textbox', { name: 'Your reflection' }).fill(reflection);
  await saved(page);
  await page.reload();
  await expect(page.locator('#starting-input')).toHaveValue('2.5');
  await expect(page.locator('#input-change')).toHaveValue('600');
  await expect(page.getByRole('textbox', { name: 'Your reflection' })).toHaveValue(reflection);
  await expect(page.getByRole('button', { name: '4 Take the limit', exact: true })).toHaveAttribute(
    'aria-current',
    'step',
  );
  await page.getByRole('button', { name: /A growing cube/ }).click();
  await expect(page.getByRole('button', { name: 'Reassemble cube' })).toBeVisible();
  await page.getByRole('button', { name: 'Reassemble cube' }).click();
  await expect(page.getByRole('button', { name: 'Separate pieces' })).toBeVisible();
  await page.getByRole('button', { name: 'Animate h → 0', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Pause', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Pause', exact: true }).click();
  await page.getByRole('button', { name: /Around the circle/ }).click();
  await page.getByRole('button', { name: '4 Take the limit', exact: true }).click();
  const detail = page.locator('.authored-explanation details');
  await detail.locator('summary').click();
  await setRange(page, '#input-change', '450');
  await expect(detail).toHaveAttribute('open', '');
  await expect(page.locator('.katex-mathml math').first()).toBeAttached();
  await saved(page);
  await page.getByRole('button', { name: 'Focus', exact: true }).click();
  await expect(page.locator('.sidebar')).toBeHidden();
  await page.getByRole('button', { name: 'Show library', exact: true }).click();
  await page.getByRole('link', { name: 'Your practice' }).click();
  await expect(
    page
      .locator('.practice-card')
      .filter({ has: page.getByRole('heading', { name: 'See the derivative happen' }) })
      .getByRole('blockquote'),
  ).toContainText(reflection);
  await page
    .locator('.practice-card')
    .filter({ has: page.getByRole('heading', { name: 'See the derivative happen' }) })
    .getByRole('link', { name: 'Return to the experiment' })
    .click();
  await expect(page.getByRole('button', { name: /Around the circle/ })).toHaveAttribute(
    'aria-current',
    'step',
  );
  for (const width of [320, 390, 768, 1024]) {
    await page.setViewportSize({ width, height: 844 });
    await noOverflow(page);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({
    path: '../outputs/product-mobile.png',
    fullPage: true,
    animations: 'disabled',
  });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.getByRole('button', { name: 'Animate h → 0', exact: true }).click();
  await expect(page.locator('#input-change')).toHaveValue('1000');
  await saved(page);
  expect(external).toEqual([]);
  expect(errors).toEqual([]);

  await test.step('Two tabs resolve a save conflict without losing the local reflection', async () => {
    await page.goto('/lesson/geometric-derivatives');
    await expect(page.getByRole('textbox', { name: 'Your reflection' })).toBeVisible();
    const other = await context.newPage();
    await other.goto('/lesson/geometric-derivatives');
    await expect(other.getByRole('textbox', { name: 'Your reflection' })).toBeVisible();
    await page
      .getByRole('textbox', { name: 'Your reflection' })
      .fill('First tab saved this thought.');
    await saved(page);
    await other
      .getByRole('textbox', { name: 'Your reflection' })
      .fill('Second tab must not overwrite the first.');
    await expect(other.getByRole('alert')).toContainText('saved in another tab');
    await expect(other.getByRole('textbox', { name: 'Your reflection' })).toHaveValue(
      'Second tab must not overwrite the first.',
    );
    await other
      .getByRole('button', { name: 'Discard this tab’s changes & load saved version' })
      .click();
    await expect(other.getByRole('textbox', { name: 'Your reflection' })).toHaveValue(
      'First tab saved this thought.',
    );
    await expect(other.getByRole('alert')).toHaveCount(0);
    await other.close();
  });
  await test.step('Interrupted saves survive navigation and can be retried', async () => {
    let fail = true;
    await page.route('**/api/progress/geometric-derivatives', async (route) => {
      if (route.request().method() === 'PUT' && fail) await route.abort();
      else await route.continue();
    });
    await page
      .getByRole('textbox', { name: 'Your reflection' })
      .fill('Keep this unsaved thought through navigation.');
    await expect(page.getByRole('alert')).toContainText('haven’t been saved');
    await page.getByRole('link', { name: 'Your practice' }).click();
    await page
      .locator('.practice-card')
      .filter({ has: page.getByRole('heading', { name: 'See the derivative happen' }) })
      .getByRole('link', { name: 'Return to the experiment' })
      .click();
    await expect(page.getByRole('textbox', { name: 'Your reflection' })).toHaveValue(
      'Keep this unsaved thought through navigation.',
    );
    fail = false;
    await page.getByRole('button', { name: 'Retry saving' }).click();
    await saved(page);
  });
  await test.step('Explore the sum, product, and chain rules', () => checkCombiningLesson(page));
  await test.step('Explore Euler’s number, logarithms, and growth clocks', () =>
    checkEulerLesson(page));
  await test.step('Explore the ten new calculus lessons', () => checkCalculusLessons(page));
});
