import { test, expect } from './fixtures';
test('open each Dyson investigation on desktop and phone and keep the evidence record', async ({
  page,
}) => {
  await page.route(/^https?:\/\//, (route) =>
    new URL(route.request().url()).hostname === '127.0.0.1' ? route.continue() : route.abort(),
  );
  await page.goto('/workshop/space-exploration');
  await expect(page.locator('.ws-chapter')).toHaveCount(30);
  await page.getByRole('link', { name: /Related investigation/ }).click();
  await expect(page.locator('.ws-chapter')).toHaveCount(7);
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/workshop/dyson-spheres');
    await expect(page.locator('.ws-chapter')).toHaveCount(7);
    const links = await page
      .locator('.ws-chapter')
      .evaluateAll((nodes) => nodes.map((n) => n.getAttribute('href')!));
    expect(links).toHaveLength(7);
    for (const url of links) {
      await page.goto(url);
      const lab = page.locator('.dyson-lab');
      await expect(lab).toBeVisible();
      const slider = lab.getByRole('slider').first();
      await slider.focus();
      await slider.press('ArrowRight');
      expect(await lab.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
    }
  }
  await page.getByLabel('What could account for the extra light?').fill('Dust or another source.');
  await page.getByRole('button', { name: 'Reveal positional evidence' }).click();
  await page.getByLabel('What changed your verdict?').fill('The warm peak is offset.');
  await expect(page.locator('.save-indicator')).toContainText('Saved on this device');
  await page.reload();
  await expect(page.getByLabel('What changed your verdict?')).toHaveValue(
    'The warm peak is offset.',
  );
});
