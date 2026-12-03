import { selectSection } from './lesson-navigation';
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { accessibilityReport } from './accessibility';

export async function checkDiagramFramework(page: Page) {
  const saved = () =>
    expect(page.getByRole('status').filter({ hasText: 'Saved on this device' })).toBeVisible();
  const accessible = async () => {
    const result = await accessibilityReport(page);
    expect(
      result.violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.failureSummary) })),
    ).toEqual([]);
  };
  const responsive = async (name: string, region: string) => {
    for (const width of [320, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      ).toBe(true);
      await expect
        .poll(() =>
          page
            .locator(`${region} .diagram-label text`)
            .first()
            .evaluate((el) => Math.abs((el as SVGTextElement).getScreenCTM()!.a - 1)),
        )
        .toBeLessThan(0.02);
      const collisions = await page.locator(`${region} .diagram-labels`).evaluateAll(
        (layers) =>
          layers.flatMap((layer) => {
            const boxes = [...layer.querySelectorAll(':scope > g > rect')].map((node) =>
              node.getBoundingClientRect(),
            );
            return boxes.flatMap((a, i) =>
              boxes
                .slice(i + 1)
                .filter(
                  (b) =>
                    Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 &&
                    Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1,
                ),
            );
          }).length,
      );
      expect(collisions).toBe(0);
      if ([390, 1440].includes(width)) {
        await page.evaluate((selector) => {
          (document.activeElement as HTMLElement | null)?.blur();
          document.querySelector(selector)?.scrollIntoView({ block: 'start' });
        }, region);
        await page.locator(region).screenshot({ path: `../outputs/diagram-${name}-${width}.png` });
      }
    }
  };
  await test.step('Compare reflection orders and add their results', async () => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/lesson/dirac-antimatter?part=reflections');
    await page.getByRole('button', { name: 'Reset model controls' }).click();
    await expect(page.locator('.rs-picture')).toHaveCount(2);
    await expect(page.locator('.rs-picture [data-label-id="current"]')).toHaveCount(0);
    const point = page
      .locator('.rs-picture')
      .first()
      .getByRole('button', { name: /^Starting vector/ });
    await point.focus();
    await page.keyboard.press('ArrowLeft');
    await expect(page.locator('#research-x')).toHaveValue('0.9');
    await point.evaluate((el) => el.scrollIntoView({ block: 'center' }));
    const box = await point.boundingBox();
    await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2);
    await page.mouse.down();
    await page.mouse.move(box!.x + box!.width / 2 + 20, box!.y + box!.height / 2 + 10, {
      steps: 6,
    });
    await page.mouse.up();
    await expect
      .poll(async () => Number(await page.locator('#research-x').inputValue()))
      .toBeGreaterThan(0.9);
    await page.getByRole('button', { name: 'Reset model controls' }).click();
    await page.getByRole('slider', { name: 'Transformation timeline' }).fill('0.5');
    await expect(page.getByTestId('scene-current-vector')).toHaveText('(1.5, 1.5)');
    await saved();
    await page.reload();
    await expect(page.getByTestId('scene-current-vector')).toHaveText('(1.5, 1.5)');
    await page.getByRole('button', { name: 'After both', exact: true }).click();
    await expect(page.locator('.rs-path').nth(0)).toContainText('(2, -1)');
    await expect(page.locator('.rs-path').nth(1)).toContainText('(-2, 1)');
    await page.locator('.rs-calculation > summary').click();
    await page.getByRole('button', { name: 'Explain second matrix row' }).click();
    await expect(page.locator('.rs-picture [data-label-id="coordinate"]')).toHaveCount(2);
    await expect(page.locator('.rs-picture [data-label-id="coordinate"]').first()).toContainText(
      'y = -1',
    );
    await expect(page.locator('.row-arithmetic')).toHaveText('0 × 2 + (-1) × 1 = -1');
    await page
      .getByRole('checkbox', { name: 'Show the line joining each point to its reflected position' })
      .check();
    await page.getByRole('button', { name: 'Place arrows head to tail' }).click();
    await expect(page.locator('.rs-sum')).toHaveText('(2, -1)+(-2, 1)= (0, 0)');
    await accessible();
    await responsive('reflections', '.reflection-studio');
    const scripts = await page.evaluate(() =>
      performance.getEntriesByType('resource').map((r) => r.name),
    );
    expect(scripts.some((name) => /(?:LegacyLab|JSXGraphBoard|Reflection3D)-/.test(name))).toBe(
      false,
    );
    await page.getByRole('spinbutton', { name: 'Starting x' }).fill('0');
    await page.getByRole('spinbutton', { name: 'Starting y' }).fill('0');
    await page.getByRole('spinbutton', { name: 'Starting y' }).blur();
    await expect(page.getByRole('heading', { name: 'The zero arrow stays zero.' })).toBeVisible();
    await expect(page.locator('.rs-sum')).toHaveText('(0, 0)+(0, 0)= (0, 0)');
    await page.getByRole('button', { name: 'Reset model controls' }).click();
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.getByRole('button', { name: 'Play transformation' }).click();
    await expect(page.getByTestId('scene-current-vector')).toHaveText('(2, 1)');
    await page.getByRole('button', { name: 'Play transformation' }).click();
    await page.getByRole('button', { name: 'Place arrows head to tail' }).click();
    await expect(page.locator('.rs-sum')).toBeVisible();
    await saved();
    await page.emulateMedia({ reducedMotion: 'no-preference' });
  });
  await test.step('Build the product rule and select matching areas and terms', async () => {
    await page.goto('/lesson/combining-functions?part=reading');
    await selectSection(page, 'section/product');
    await page.getByRole('button', { name: 'Reset current rule experiment' }).click();
    const story = page.getByRole('region', { name: 'Build the product rule from areas' });
    await expect(story.locator('.diagram-object')).toHaveCount(1);
    await story.getByRole('button', { name: /2\s*Widen/ }).click();
    await expect(story.locator('.diagram-object')).toHaveCount(2);
    await story.getByRole('button', { name: /3\s*Raise/ }).click();
    await expect(story.locator('.diagram-object')).toHaveCount(3);
    await story.getByRole('button', { name: /4\s*Fill the corner/ }).click();
    await expect(story.locator('.diagram-object')).toHaveCount(4);
    await story.locator('.diagram-token[data-object-id="corner"]').click();
    await expect(story.locator('.diagram-object[data-object-id="corner"]')).toHaveAttribute(
      'data-selected',
      'true',
    );
    await expect(story.locator('.diagram-object[data-object-id="width"]')).toHaveAttribute(
      'data-muted',
      'true',
    );
    await story.getByRole('button', { name: 'Select right strip q delta p' }).focus();
    await page.keyboard.press('Enter');
    await expect(story.locator('.diagram-token[data-object-id="width"]')).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await story.getByRole('button', { name: 'Show all pieces', exact: true }).click();
    await story.getByRole('button', { name: 'Separate the added pieces' }).click();
    await expect(story.getByRole('button', { name: 'Reassemble rectangle' })).toBeEnabled();
    await story.locator('summary').click();
    await expect(
      story.getByRole('group', { name: 'Magnified corner with its exact dimensions' }),
    ).toBeVisible();
    await accessible();
    await responsive('product', '.product-story');
    await page.locator('#cf-nudge').fill('1000');
    await expect(story.locator('.product-term').last()).toContainText('0.000001');
    await page.getByRole('button', { name: 'Freeze height at 3' }).click();
    await expect(story.locator('.diagram-object[data-object-id="height"]')).toHaveCount(0);
    await expect(story.locator('.diagram-object[data-object-id="corner"]')).toHaveCount(0);
    expect(
      await story
        .locator('svg')
        .evaluateAll((nodes) => nodes.every((node) => !/NaN|Infinity/.test(node.innerHTML))),
    ).toBe(true);
    await saved();
    await page.getByRole('button', { name: 'Reset current rule experiment' }).click();
    await selectSection(page, 'section/sum');
    await saved();
  });
}
