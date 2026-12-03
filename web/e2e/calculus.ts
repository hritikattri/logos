import { selectExample, selectFrame, openPractice } from './lesson-navigation';
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { accessibilityReport } from './accessibility';
export const calculusCases = [
  { id: 'implicit-differentiation', predictions: [1, 1], answers: [1, 1], numeric: '-1/2' },
  { id: 'limits', predictions: [1, 1], answers: [1, 2], numeric: '6' },
  { id: 'epsilon-delta', predictions: [1, 1], answers: [1, 0], numeric: '1/50' },
  { id: 'l-hopitals-rule', predictions: [1, 1], answers: [0, 1], numeric: '3/2' },
  { id: 'integration', predictions: [1, 1], answers: [1, 1], numeric: '1.5' },
  { id: 'area-and-slope', predictions: [1, 1], answers: [0, 1], numeric: '3' },
  { id: 'higher-order-derivatives', predictions: [1, 1], answers: [2, 1], numeric: '2' },
  { id: 'taylor-series', predictions: [1, 1], answers: [1, 1], numeric: '1/2' },
  { id: 'taylor-series-geometric-view', predictions: [2, 2], answers: [0, 1], numeric: '.02' },
  { id: 'derivatives-and-transforms', predictions: [1, 1], answers: [1, 2], numeric: '-.6' },
];
export async function checkCalculusLessons(page: Page, selectedId?: string) {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const range = async (key: string, value: string) => {
    await page.locator(`#ck-${key}`).fill(value);
    await page.locator(`#ck-${key}`).dispatchEvent('input');
  };
  const reading = (label: string) =>
    page
      .locator('.ck-measurements>div')
      .filter({
        has: page
          .locator('span')
          .filter({ hasText: new RegExp(`^${label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`) }),
      })
      .locator('strong');
  const choose = async (region: string, index: number) => {
    await openPractice(page);
    await page
      .getByRole('region', { name: region, exact: true })
      .locator('.ck-options>button')
      .nth(index)
      .click();
  };
  for (const item of calculusCases.filter((item) => !selectedId || item.id === selectedId))
    await test.step(item.id, async () => {
      await page.setViewportSize({ width: 1440, height: 1080 });
      await page.goto(`/lesson/${item.id}`);
      await expect(page.locator('.ck-lesson')).toHaveAttribute('data-lesson', item.id);
      for (let lab = 0; lab < 2; lab++) {
        await selectExample(page, lab);
        if (item.id === 'implicit-differentiation' && lab === 0) {
          await page.getByRole('button', { name: 'Vertical tangent', exact: true }).click();
          await expect(reading('dy / dx')).toHaveText('vertical tangent');
          await page.getByRole('button', { name: 'Horizontal tangent', exact: true }).click();
          await expect(reading('dy / dx')).toHaveText('0');
        }
        if (item.id === 'implicit-differentiation' && lab === 1) {
          await range('x', '1.8');
          await range('speed', String(2 / 3));
          await expect(reading('dy/dt')).toHaveText('-0.5');
        }
        if (item.id === 'limits' && lab === 0) {
          await range('value', '-1');
          await expect(reading('Two-sided limit')).toHaveText('2');
          await expect(reading('Assigned f(1)')).toHaveText('-1');
        }
        if (item.id === 'limits' && lab === 1) {
          await page.locator('#ck-mode').selectOption('1');
          await range('n', '20');
          await expect(reading('f(xₙ)')).toHaveText('1');
          await expect(reading('f(zₙ)')).toHaveText('-1');
        }
        if (item.id === 'epsilon-delta' && lab === 0) {
          await expect(reading('All interior inputs fit?')).toContainText('no');
          await page.getByRole('button', { name: 'Use certified δ = ε / 5' }).click();
          await expect(reading('All interior inputs fit?')).toContainText('yes');
          await range('epsilon', '.02');
          await page.getByRole('button', { name: 'Use certified δ = ε / 5' }).click();
          await expect(reading('All interior inputs fit?')).toContainText('yes');
        }
        if (item.id === 'epsilon-delta' && lab === 1) {
          await page.locator('#ck-target').selectOption('1');
          await range('delta', '.001');
          await expect(reading('|f(x) − L|')).toHaveText('2');
        }
        if (item.id === 'l-hopitals-rule' && lab === 0) {
          await page.locator('#ck-mode').selectOption('1');
          await range('zoom', '1000');
          expect(Number(await reading('Their quotient').textContent())).toBeCloseTo(0.5, 6);
        }
        if (item.id === 'l-hopitals-rule' && lab === 1) {
          await expect(reading('Original limit at zero')).toHaveText('0');
          await expect(reading('Derivative quotient limit')).toHaveText('1');
          await page.locator('#ck-mode').selectOption('1');
          await expect(reading('Derivative ratio at xₙ')).toHaveText('2');
          await expect(reading('Derivative ratio at xₙ + π')).toHaveText('0');
        }
        if (item.id === 'integration' && lab === 0) {
          await range('end', '2');
          await page.locator('#ck-rule').selectOption('1');
          await expect(reading('Exact displacement')).toHaveText('0');
          await expect(reading('Exact total distance')).toHaveText('1');
          await expect(reading('Rectangle sum')).toHaveText('0');
          await page.locator('#ck-mode').selectOption('1');
          expect(Number(await reading('Signed sum error').textContent())).toBeLessThan(0);
        }
        if (item.id === 'integration' && lab === 1) {
          await range('zoom', '1000');
          expect(Number(await reading('Finite area rate ΔA/h').textContent())).toBeCloseTo(2, 2);
        }
        if (item.id === 'area-and-slope' && lab === 0) {
          await range('a', '0');
          await range('width', '2');
          await expect(reading('Average height')).toHaveText('1.333333');
          await expect(reading('Antiderivative secant slope')).toHaveText('1.333333');
        }
        if (item.id === 'area-and-slope' && lab === 1) {
          await page.getByRole('button', { name: 'Symmetric cancellation' }).click();
          await expect(reading('Signed integral')).toHaveText('0');
          await expect(reading('Total geometric area')).toHaveText('1');
        }
        if (item.id === 'higher-order-derivatives' && lab === 0) {
          await page.getByRole('button', { name: 'Moving backward, slowing down' }).click();
          await expect(reading('Velocity')).toHaveText('-0.25');
          await expect(reading('Acceleration')).toHaveText('3');
        }
        if (item.id === 'higher-order-derivatives' && lab === 1) {
          await range('zoom', '1000');
          expect(Number(await reading('Change of changes / h²').textContent())).toBeCloseTo(
            -Math.cos(0.4),
            5,
          );
        }
        if (item.id === 'taylor-series' && lab === 0) {
          await range('degree', '0');
          const error = Number(await reading('Actual absolute error').textContent());
          await range('degree', '4');
          expect(Number(await reading('Actual absolute error').textContent())).toBeLessThan(error);
        }
        if (item.id === 'taylor-series' && lab === 1) {
          await page.getByRole('button', { name: 'Boundary x = −1' }).click();
          await range('degree', '4');
          await expect(reading('Partial sum')).toHaveText('1');
          await range('degree', '5');
          await expect(reading('Partial sum')).toHaveText('0');
          await page.getByRole('button', { name: 'At the pole x = 1' }).click();
          await expect(reading('Function value')).toHaveText('undefined');
        }
        if (item.id === 'taylor-series-geometric-view' && lab === 0) {
          await range('h', '.2');
          await expect(reading('Signed triangle F″(a)h²/2')).toHaveText('0.02');
          await page.getByRole('button', { name: 'A negative triangle correction' }).click();
          expect(Number(await reading('Signed triangle F″(a)h²/2').textContent())).toBeLessThan(0);
        }
        if (item.id === 'taylor-series-geometric-view' && lab === 1) {
          await range('order', '3');
          await expect(reading('Integrated value hⁿ/n!')).toHaveText('0.166667');
        }
        if (item.id === 'derivatives-and-transforms' && lab === 0) {
          await page.getByRole('button', { name: 'Reverse orientation' }).click();
          await expect(reading('Local multiplier f′(a)')).toHaveText('-3');
          await page.getByRole('button', { name: 'Zero first-order response' }).click();
          await expect(reading('Local multiplier f′(a)')).toHaveText('0');
          expect(
            Number(await reading('Largest normalized nonlinear error').textContent()),
          ).toBeGreaterThan(0);
        }
        if (item.id === 'derivatives-and-transforms' && lab === 1) {
          await page.getByRole('button', { name: 'Repelling fixed point', exact: true }).click();
          await expect(reading('Linear stability')).toHaveText('repelling');
          await page.getByRole('button', { name: 'Start exactly at the fixed point' }).click();
          await expect(reading('Distance from p')).toHaveText('0');
          await page.getByRole('button', { name: 'Boundary of the linear test' }).click();
          await expect(reading('Linear stability')).toHaveText('linear test inconclusive');
        }
        for (
          let stage = 0,
            count = await page
              .getByRole('combobox', { name: 'Explanation', exact: true })
              .locator('option')
              .count();
          stage < count;
          stage++
        ) {
          await selectFrame(page, stage);
          await expect(page.locator('.ck-story .katex-mathml')).not.toHaveCount(0);
        }
        await choose('Prediction', item.predictions[lab]);
        await expect(
          page
            .getByRole('region', { name: 'Prediction', exact: true })
            .locator('.ck-options>button')
            .nth(item.predictions[lab]),
        ).toHaveClass(/correct/);
      }
      await openPractice(page);
      for (const answer of item.answers) await choose('Transfer exercise', answer);
      await page.getByRole('textbox', { name: 'Your answer', exact: false }).fill('not a number');
      await page.getByRole('button', { name: 'Check answer', exact: true }).click();
      await expect(
        page.getByRole('region', { name: 'Transfer exercise' }).getByRole('status'),
      ).toContainText('finite decimal');
      await page.getByRole('textbox', { name: 'Your answer', exact: false }).fill(item.numeric);
      await page.getByRole('button', { name: 'Check answer', exact: true }).click();
      await expect(page.getByRole('heading', { name: 'You connected the pieces.' })).toBeVisible();
      await page
        .getByRole('textbox', { name: 'Your reflection', exact: true })
        .fill(`A checked reflection for ${item.id}.`);
      await expect(
        page.getByRole('status').filter({ hasText: 'Saved on this device' }),
      ).toBeVisible();
      const record = await (await page.request.get(`/api/progress/${item.id}`)).json();
      expect(record.status).toBe('explored');
      await page.reload();
      await expect(page.getByRole('heading', { name: 'You connected the pieces.' })).toBeVisible();
      await expect(page.getByRole('textbox', { name: 'Your reflection', exact: true })).toHaveValue(
        `A checked reflection for ${item.id}.`,
      );
      const access = await accessibilityReport(page);
      expect(
        access.violations.map((v) => ({
          id: v.id,
          nodes: v.nodes.map((n) => ({ target: n.target, reason: n.failureSummary })),
        })),
      ).toEqual([]);
      for (const width of [320, 390, 768, 1024]) {
        await page.setViewportSize({ width, height: 844 });
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
        ).toBe(true);
      }
      await page.setViewportSize({ width: 390, height: 844 });
      await page.evaluate(() => {
        if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
        window.scrollTo(0, 0);
      });
      await page.screenshot({
        path: `../outputs/${item.id}-mobile.png`,
        fullPage: true,
        animations: 'disabled',
      });
    });
  expect(errors).toEqual([]);
}
