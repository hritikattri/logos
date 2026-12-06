import { selectFrame } from './lesson-navigation';
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { writeFileSync } from 'node:fs';

export async function checkToolkit(page: Page) {
  const report: Record<string, unknown> = {};
  const saved = () =>
    expect(page.getByRole('status').filter({ hasText: 'Saved on this device' })).toBeVisible();
  const seek = async (t: number, result: string) => {
    await page.getByRole('slider', { name: 'Transformation timeline' }).fill(String(t));
    await expect(page.getByTestId('current-vector')).toHaveText(result);
  };
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.setViewportSize({ width: 1440, height: 1080 });
  for (const engine of ['mafs', 'jsxgraph']) {
    await test.step(`Linked reflections: ${engine}`, async () => {
      const start = Date.now();
      await page.goto(`/lesson/dirac-antimatter?part=reflections&graphics=${engine}`);
      const board = page.locator(`[data-graphics="${engine}"]`);
      await expect(board.locator('svg').first()).toBeVisible();
      const scripts = await page.evaluate(() =>
        performance.getEntriesByType('resource').map((r) => r.name),
      );
      expect(scripts.some((name) => name.includes('Reflection3D-'))).toBe(false);
      if (engine === 'mafs')
        expect(scripts.some((name) => name.includes('JSXGraphBoard-'))).toBe(false);
      await page.getByRole('button', { name: 'Reset model controls' }).click();
      await expect(page.getByTestId('current-vector')).toHaveText('(1, 2)');
      const x = page.getByRole('spinbutton', { name: 'Starting x' });
      await x.fill('');
      await x.pressSequentially('-1.5');
      await x.blur();
      await expect(page.getByTestId('current-vector')).toHaveText('(-1.5, 2)');
      await page.getByRole('button', { name: 'Reset model controls' }).click();
      for (const [t, result] of [
        [0.5, '(1.5, 1.5)'],
        [1, '(2, 1)'],
        [1.5, '(2, 0)'],
        [2, '(2, -1)'],
      ] as const) {
        await seek(t, result);
      }
      await page.getByRole('button', { name: 'Explain second matrix row' }).click();
      await expect(page.locator('.row-arithmetic')).toHaveText('0 × 2 + (-1) × 1 = -1');
      await page.locator('#research-order').selectOption('1');
      await expect(page.getByTestId('final-vector')).toHaveText('(-2, 1)');
      await page.getByRole('button', { name: 'After both', exact: true }).click();
      await expect(page.getByTestId('current-vector')).toHaveText('(-2, 1)');

      const point = board.getByRole('group', { name: /^Starting vector/ });
      await point.focus();
      await page.keyboard.press('ArrowLeft');
      await expect
        .poll(async () => Number(await page.locator('#research-x').inputValue()))
        .toBeLessThan(1);
      const before = Number(await page.locator('#research-x').inputValue());
      const box = await point.boundingBox();
      expect(box).not.toBeNull();
      await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2);
      await page.mouse.down();
      await page.mouse.move(box!.x + box!.width / 2 + 25, box!.y + box!.height / 2 + 18, {
        steps: 8,
      });
      await page.mouse.up();
      await expect
        .poll(async () => Number(await page.locator('#research-x').inputValue()))
        .toBeGreaterThan(before);
      await page.getByRole('button', { name: 'Reset model controls' }).click();
      await seek(0.5, '(1.5, 1.5)');
      await saved();
      await page.reload();
      await expect(page.getByTestId('current-vector')).toHaveText('(1.5, 1.5)');
      await page.getByRole('button', { name: 'Play transformation' }).click();
      await expect
        .poll(async () =>
          Number(await page.locator('.reflection-lab').getAttribute('data-progress')),
        )
        .toBeGreaterThan(0.6);
      await page.getByRole('button', { name: 'Pause transformation' }).click();
      const paused = Number(await page.locator('.reflection-lab').getAttribute('data-progress'));
      await saved();
      await page.reload();
      await expect
        .poll(async () =>
          Number(await page.locator('.reflection-lab').getAttribute('data-progress')),
        )
        .toBeCloseTo(paused, 2);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.getByRole('button', { name: 'Start', exact: true }).click();
      await page.getByRole('button', { name: 'Play transformation' }).click();
      await expect(page.getByTestId('current-vector')).toHaveText('(2, 1)');
      await expect(page.getByRole('button', { name: 'Pause transformation' })).toHaveCount(0);
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await page.getByRole('button', { name: 'After both', exact: true }).click();
      await page
        .getByRole('region', { name: 'Interactive model' })
        .screenshot({ path: `../outputs/toolkit-${engine}-desktop.png` });
      for (const width of [320, 390, 768, 1024]) {
        await page.setViewportSize({ width, height: 900 });
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
        ).toBe(true);
      }
      await page.setViewportSize({ width: 390, height: 900 });
      await page
        .getByRole('region', { name: 'Interactive model' })
        .screenshot({ path: `../outputs/toolkit-${engine}-mobile.png` });
      report[engine] = {
        interactionChecksMs: Date.now() - start,
        scripts: await page.evaluate(() =>
          performance
            .getEntriesByType('resource')
            .filter((r) => r.name.endsWith('.js'))
            .map((r) => ({
              file: r.name.split('/').pop(),
              bytes: (r as PerformanceResourceTiming).encodedBodySize,
            })),
        ),
      };
      if (engine === 'mafs') {
        await page.getByText('View the same arrows in 3D', { exact: true }).click();
        await expect(
          page
            .locator('.spatial-canvas canvas')
            .or(page.getByText('3D rendering is unavailable in this browser.', { exact: false })),
        ).toBeVisible();
        report.webgl =
          (await page.locator('.spatial-canvas canvas').count()) > 0 ? 'rendered' : 'fallback';
        if (report.webgl === 'rendered') {
          await page.getByRole('button', { name: 'Front view', exact: true }).click();
          await page.getByRole('button', { name: 'Angled view', exact: true }).click();
          await page
            .locator('.reflection-spatial')
            .screenshot({ path: '../outputs/toolkit-spatial.png' });
        }
        await page.getByText('View the same arrows in 3D', { exact: true }).click();
        // Also prove that unavailable WebGL leaves the complete 2D lesson usable.
        await page.evaluate(() => {
          const original = HTMLCanvasElement.prototype.getContext;
          Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
            configurable: true,
            value: function (this: HTMLCanvasElement, type: string, ...args: unknown[]) {
              return type === 'webgl2' ? null : Reflect.apply(original, this, [type, ...args]);
            },
          });
        });
        await page.getByText('View the same arrows in 3D', { exact: true }).click();
        await expect(
          page.getByText('3D rendering is unavailable in this browser.', { exact: false }),
        ).toBeVisible();
        await expect(page.getByTestId('current-vector')).toHaveText('(2, -1)');
        await page.getByText('View the same arrows in 3D', { exact: true }).click();
      }
      await page.setViewportSize({ width: 1440, height: 1080 });
    });
  }
  await test.step('Narrow equation behaviour at 320px', async () => {
    await page.setViewportSize({ width: 320, height: 900 });
    await page.goto('/lesson/dirac-antimatter?part=reflections');
    await selectFrame(page, 1);
    const equation = page.locator('.research-explanation .research-equation').last();
    await expect(equation).toHaveAttribute('data-typesetter', 'katex');
    // KaTeX does not line-break, so a wide expression scrolls instead of wrapping. That is
    // the accepted trade for one typesetter across prose, glossary and display equations;
    // whenever it overflows the reader must be told it can scroll.
    const overflows = await equation.evaluate((el) => el.scrollWidth > el.clientWidth + 2);
    if (overflows)
      await expect(
        page.getByText('Scroll sideways to see the rest of this equation.').first(),
      ).toBeVisible();
    report.katex = await equation.evaluate((el) => ({
      width: el.clientWidth,
      contentWidth: el.scrollWidth,
      height: el.getBoundingClientRect().height,
      mathML: !!el.querySelector('math'),
      svg: !!el.querySelector('svg'),
    }));
    await equation.screenshot({ path: '../outputs/toolkit-katex-equation.png' });
  });
  writeFileSync('../outputs/toolkit-comparison.json', JSON.stringify(report, null, 2) + '\n');
  await page.setViewportSize({ width: 1440, height: 1080 });
}
