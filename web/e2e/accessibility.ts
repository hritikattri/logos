import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
export async function accessibilityReport(page: Page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    const entrances = [...document.querySelectorAll('.page-enter')]
      .flatMap((node) => node.getAnimations())
      .filter((animation) =>
        Number.isFinite(animation.effect?.getComputedTiming().iterations ?? 1),
      );
    await Promise.all(entrances.map((animation) => animation.finished.catch(() => {})));
  });
  return new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
}
