import { test, expect } from './fixtures';
test('shadow union follows the panels and the sky bands share one reference frame', async ({
  page,
}, info) => {
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/workshop/dyson-spheres/review');
    const scene = page.locator('.dr-review section:visible');
    const opening = scene.locator('.dr-lead');
    await expect(opening).toContainText('orbiting panels is called a Dyson swarm');
    await expect(opening).toContainText('will you collect twice as much?');
    const intro = scene.getByText('Look at a small patch', { exact: false });
    expect((await intro.boundingBox())!.y).toBeLessThan(
      (await scene.locator('svg').boundingBox())!.y,
    );
    await page.getByRole('button', { name: 'Align panels' }).click();
    await expect(scene.getByText('B sits entirely in A’s shadow.', { exact: false })).toBeVisible();
    await expect(scene.locator('figcaption b')).toHaveText('20 of 100 rays intercepted');
    const panel = page.getByRole('slider', { name: 'Blue panel position' });
    await panel.focus();
    await panel.press('ArrowRight');
    await expect(scene.locator('figcaption b')).toHaveText('21 of 100 rays intercepted');
    const bounds = (await scene.locator('svg').boundingBox())!;
    const target = (await panel.boundingBox())!;
    await page.mouse.move(target.x + target.width / 2, target.y + target.height / 2);
    await page.mouse.down();
    await page.mouse.move(
      target.x + target.width / 2 + bounds.width * 0.25,
      target.y + target.height / 2,
      { steps: 8 },
    );
    await page.mouse.up();
    await expect(scene.locator('figcaption b')).toHaveText('40 of 100 rays intercepted');
    await scene.screenshot({ path: info.outputPath('shadows-' + width + '.png') });
    await page.getByRole('button', { name: 'Candidate G', exact: true }).click();
    await expect(opening).toContainText('extra infrared light');
    await expect(opening).toContainText('distant galaxy');
    await page.getByRole('button', { name: /Switch to W3/ }).click();
    await expect(scene.locator('img')).toHaveAttribute('src', '/dyson-sky/W3.png');
    await page.getByRole('button', { name: 'Side by side' }).click();
    await expect(scene.locator('img')).toHaveCount(2);
    for (const img of await scene.locator('img').all())
      await expect(img).toHaveJSProperty('naturalWidth', 160);
    await scene.locator('select').selectOption('W4');
    await expect(scene.locator('img').last()).toHaveAttribute('src', '/dyson-sky/W4.png');
    await scene.screenshot({ path: info.outputPath('sky-' + width + '.png') });
    await page.getByRole('button', { name: /Compare your observation/ }).click();
    await expect(scene.getByText(/5.64 arcseconds/)).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
      true,
    );
  }
});
