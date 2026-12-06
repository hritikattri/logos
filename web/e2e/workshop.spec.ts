import { expectControlsFit } from './control-layout';
import { test, expect } from './fixtures';
import { selectSection, selectFrame, openPractice } from './lesson-navigation';
import { accessibilityReport } from './accessibility';
import type { Lesson, ContentDocument } from '../src/lib/types';
test('all thirty workshop chapters have complete usable reading and model journeys', async ({
  page,
}, info) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const catalog = (await page.request.get('/api/catalog').then((r) => r.json())) as {
    lessons: Lesson[];
  };
  const chapters = catalog.lessons
    .filter((l) => l.series?.id === 'space-exploration')
    .sort((a, b) => a.series!.position - b.series!.position);
  expect(chapters).toHaveLength(30);
  await page.goto('/workshop');
  await page.getByRole('link', { name: /Space Exploration/ }).click();
  await expect(page.locator('.ws-chapter')).toHaveCount(30);
  for (const lesson of chapters) {
    await test.step(lesson.id, async () => {
      const doc = (await page.request
        .get('/api/content/' + lesson.id)
        .then((r) => r.json())) as ContentDocument;
      await page.setViewportSize({ width: 1440, height: 1080 });
      await page.goto('/lesson/' + lesson.id);
      await expect(page.locator('h1')).toHaveText(lesson.title);
      for (const section of doc.sections) {
        await selectSection(page, 'section/' + section.id);
        for (let i = 0; i < section.sequence!.length; i++) {
          if (section.sequence!.length > 1) await selectFrame(page, i);
          await expect(page.locator('.document-model').first()).toBeVisible();
          await expect(page.locator('.lesson-authored-step h3')).toHaveText(
            section.sequence![i].title,
          );
          await expect(page.locator('.lesson-reading-frame .research-equation')).toHaveCount(
            section.sequence![i].equations?.length ?? 0,
          );
        }
        if (section.id === 'experiment') {
          const slider = page.getByRole('slider').first();
          if (await slider.count()) {
            await slider.focus();
            await slider.press('Home');
          } else {
            await page.locator('.ws-options button').last().click();
          }
          await expect(page.locator('.document-model')).toBeVisible();
          await expect(page.locator('.document-model')).not.toContainText(
            /NaN|undefined|Model unavailable/,
          );
        }
        if (section.question) {
          await openPractice(page);
          await page
            .getByRole('region', { name: 'Check your understanding', exact: true })
            .getByRole('button', {
              name: section.question.choices[section.question.correct],
              exact: true,
            })
            .click();
          await expect(page.getByText(section.question.explanation, { exact: true })).toBeVisible();
        }
      }
      await expect(page.locator('.save-indicator')).toContainText('Saved on this device');
      await page.setViewportSize({ width: 390, height: 844 });
      await selectSection(page, 'section/experiment');
      await expect(page.getByRole('combobox', { name: 'Lesson section', exact: true })).toHaveCount(
        1,
      );
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
        lesson.id,
      ).toBe(true);
      if (
        ['space-orbits', 'space-energy', 'space-power', 'space-mission-studio'].includes(lesson.id)
      ) {
        await page.screenshot({ path: info.outputPath(lesson.id + '-phone.png'), fullPage: true });
      }
      expect(
        (await accessibilityReport(page)).violations.map((v) => ({
          id: v.id,
          nodes: v.nodes.map((n) => n.target),
        })),
        lesson.id,
      ).toEqual([]);
    });
  }
  expect(errors).toEqual([]);
});
test('studio comparisons persist and export reproducible data', async ({ page }, info) => {
  await page.goto('/lesson/space-mission-studio?part=experiment');
  await expect(page.locator('.ws-studio')).toBeVisible();
  await page
    .getByRole('combobox', { name: 'Scientific tool', exact: true })
    .selectOption('habitat');
  await page
    .locator('.ws-pair>div')
    .first()
    .getByRole('slider', { name: 'Recovery · %', exact: true })
    .fill('80');
  await page.getByRole('textbox', { name: 'Scenario name' }).fill('Water budget');
  await page.getByRole('button', { name: 'Save comparison', exact: true }).click();
  await expect(page.locator('.save-indicator')).toContainText('Saved on this device');
  await page.reload();
  await expect(page.getByRole('button', { name: 'Water budget', exact: true })).toBeVisible();
  await expect(
    page.locator('.ws-pair>div').first().getByRole('slider', { name: 'Recovery · %', exact: true }),
  ).toHaveValue('80');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export JSON', exact: true }).click();
  expect((await download).suggestedFilename()).toBe('logos-comparison.json');
  await page.screenshot({ path: info.outputPath('studio.png'), fullPage: true });
  await page.goto('/lesson/space-orbits?part=experiment');
  await page.getByRole('button', { name: 'Explore the solar system in 3D' }).click();
  await expect(page.locator('.ws-space-scene canvas')).toBeVisible();
  await page.screenshot({ path: info.outputPath('orbit-3d.png'), fullPage: true });
});

test('scale and transfer openings let readers reproduce and change the worked examples', async ({
  page,
}) => {
  await page.goto('/lesson/space-scale?part=reading');
  const unit = page.getByRole('combobox', { name: 'Distance unit' });
  const target = page.getByRole('combobox', { name: 'Distance reference' });
  await target.selectOption('0');
  await unit.selectOption('0');
  const distanceWorking = page.locator('.result-row').first().locator('.result-working');
  await expect(distanceWorking).toContainText('average centre-to-centre Earth–Moon distance');
  await expect(distanceWorking).toContainText('International Astronomical Union');
  await unit.selectOption('1');
  const rows = page.locator('.result-row');
  await expect(rows.nth(0).locator('.result-heading')).toContainText('384,400 km');
  await expect(rows.nth(1).locator('.result-working')).toContainText('1.282');
  await selectFrame(page, 1);
  await unit.selectOption('2');
  await selectSection(page, 'section/experiment');
  await expect(unit).toHaveValue('2');
  await target.selectOption('5');
  await expect(rows.nth(0).locator('.result-heading')).toContainText('4.2 ly');
  await expect(distanceWorking).toContainText('4.2 × 9,460,730,472,580.8 ≈ 39.74 trillion km');
  await expect(rows.nth(2).locator('.result-working')).toContainText('0.1 light-years per year');
  await expect(rows.nth(2).locator('.result-heading')).toContainText('42 years');
  await unit.selectOption('1');
  await expect(distanceWorking.locator('.result-equation annotation')).toHaveText(
    /4\.2.*9460730472580\.8/,
  );
  await expect(page.locator('.save-indicator')).toContainText('Saved on this device');
  await page.reload();
  await selectSection(page, 'section/reading');
  await expect(target).toHaveValue('5');
  await page.goto('/lesson/space-transfers?part=reading');
  const phase = page.getByRole('slider', { name: /Position along transfer/ });
  await phase.fill('0');
  const planet = page.locator('[data-target-position]');
  const start = await planet.getAttribute('cx');
  await selectFrame(page, 1);
  await phase.fill('1');
  await expect(planet).not.toHaveAttribute('cx', start!);
  const separation = await planet.evaluate((el) => {
    const probe = el.parentElement!.querySelector('circle:last-child')!;
    return Math.hypot(
      Number(el.getAttribute('cx')) - Number(probe.getAttribute('cx')),
      Number(el.getAttribute('cy')) - Number(probe.getAttribute('cy')),
    );
  });
  expect(separation).toBeLessThan(0.001);
});

test('every distance and ruler matches a calculation from the source units', async ({ page }) => {
  await page.goto('/lesson/space-scale?part=experiment');
  const reference = page.getByRole('combobox', { name: 'Distance reference' });
  const ruler = page.getByRole('combobox', { name: 'Distance unit' });
  const first = page.locator('.result-row').first();
  const year = 365.25 * 24 * 60 * 60;
  const ly = 299792.458 * year;
  const au = 149597870.7;
  const distances = [384400, 227.9e6, 778e6, 6e9, 100 * au, 4.2 * ly];
  for (const [target, km] of distances.entries()) {
    await reference.selectOption(String(target));
    for (const [unit, divisor] of [au, 1, ly].entries()) {
      await ruler.selectOption(String(unit));
      const heading = first.locator('.result-heading strong');
      const displayed = Number((await heading.innerText()).split(/\s/)[0].replaceAll(',', ''));
      const expected = km / divisor;
      // Headings use five decimal places or four significant digits in scientific notation.
      expect(Math.abs(displayed - expected)).toBeLessThanOrEqual(
        Math.max(0.0000051, expected * 0.00051),
      );
      await expect(first.locator('.result-law .katex')).toBeVisible();
      await expect(first.locator('.result-equation .katex')).toBeVisible();
      await expect(first.locator('.result-working p')).toBeVisible();
    }
  }
});

test('distance controls fit their cells and leave every neighbouring control clickable', async ({
  page,
}) => {
  await page.goto('/lesson/space-scale?part=reading');
  const panel = page.locator('.numeric-controls');
  await panel.getByRole('combobox', { name: 'Distance reference' }).selectOption('3');
  for (const width of [320, 390, 768, 900, 1024, 1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await panel.scrollIntoViewIfNeeded();
    await expectControlsFit(panel, String(width), true);
  }
});

test('the onboard clock explains the law and updates the worked example', async ({ page }) => {
  await page.goto('/lesson/space-scale?part=reading');
  await page.getByRole('combobox', { name: 'Distance reference' }).selectOption('5');
  const row = page
    .locator('.result-row')
    .filter({ has: page.getByText('Onboard cruise time', { exact: true }) });
  const law = row.locator('.result-law annotation');
  const speed = page.getByRole('slider', { name: 'Speed as a fraction of light speed' });
  for (const [beta, years] of [
    [0.6, 5.6],
    [0.8, 3.15],
  ]) {
    await speed.fill(String(beta));
    await expect(row.locator('.result-heading strong')).toHaveText(years + ' years');
    await expect(law).toHaveText(String.raw`\tau=t\sqrt{1-(v/c)^2}`);
    await expect(row.getByText(/longer diagonal/)).toBeVisible();
    await expect(row.getByText(/Pythagoras gives/)).toBeVisible();
    await expect(row.locator('.result-equation annotation')).toContainText(beta.toString());
  }
});
