import { test, expect } from './fixtures';
import { selectSection, selectFrame, openPractice } from './lesson-navigation';
import { accessibilityReport } from './accessibility';
import { standaloneNarratives } from '../src/components/learning/standaloneNarratives';
const saved = (page: import('@playwright/test').Page) =>
  expect(page.locator('.save-indicator')).toContainText('Saved on this device');

test('standalone arguments retain their step and model input together', async ({ page }, info) => {
  for (const [id, part, control, value] of [
    ['local-linearity', 'microscope', 'Microscope depth', '2'],
    ['partial-derivatives', 'surface', 'Move the point along it · x', '1'],
    ['pendulum-models', 'pendulum', 'Release angle · degrees', '100'],
    ['harmonic-waves', 'harmonics', 'Amplitude · 3×', '0.5'],
  ]) {
    await page.goto(`/lesson/${id}?part=${part}`);
    const steps = standaloneNarratives[part];
    await page.getByRole('slider', { name: control, exact: true }).fill(value);
    for (let i = 0; i < steps.length; i++) {
      await selectFrame(page, i);
      await expect(page.locator('.lesson-guided-reading h2')).toHaveText(steps[i].title);
      await expect(page.locator('.lesson-guided-reading p')).toHaveText(steps[i].paragraph);
    }
    await saved(page);
    await page.reload();
    await expect(page.getByRole('combobox', { name: 'Explanation', exact: true })).toHaveValue(
      String(steps.length - 1),
    );
    await expect(page.getByRole('slider', { name: control, exact: true })).toHaveValue(value);
    await page.screenshot({ path: info.outputPath(id + '-argument.png'), fullPage: true });
  }
});

test('every lesson uses one menu and the same fixed navigation positions', async ({ page }) => {
  const catalog = await page.request.get('/api/catalog').then((r) => r.json());
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  let reference: { x: number; y: number } | undefined;
  for (const lesson of catalog.lessons) {
    await page.goto('/lesson/' + lesson.id);
    await expect(page.getByRole('combobox', { name: 'Lesson section', exact: true })).toHaveCount(
      1,
    );
    await expect(page.locator('.lesson-dock')).toBeVisible();
    const back = await page.locator('.lesson-dock .lesson-back').boundingBox();
    expect(back).not.toBeNull();
    if (!reference) reference = { x: back!.x, y: back!.y };
    expect(back!.x, lesson.id).toBeCloseTo(reference.x, 0);
    expect(back!.y, lesson.id).toBeCloseTo(reference.y, 0);
    await expect(page.locator('.lesson-dock .lesson-next')).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),
      lesson.id,
    ).toBe(false);
  }
  expect(errors).toEqual([]);
});

test(
  'the reference opens from the lesson controls and returns to the saved explanation',
  { tag: '@review:combining-functions' },
  async ({ page }) => {
    await page.goto('/lesson/combining-functions?part=product');
    await selectFrame(page, 4);
    await saved(page);
    const link = page.getByRole('link', { name: 'Product rule reference' });
    await expect(page.getByRole('combobox', { name: 'Lesson section', exact: true })).toBeVisible();
    await link.click();
    await expect(page.getByRole('heading', { name: 'Why it matters' })).toBeVisible();
    await expect(page.locator('.pr-rule annotation')).toContainText("p'(t)q(t)");
    await page.reload();
    await page.getByRole('link', { name: 'Back to lesson' }).click();
    await expect(page.getByRole('combobox', { name: 'Explanation', exact: true })).toHaveValue('4');
    await selectSection(page, 'section/chain');
    await expect(link).toBeVisible();
  },
);

test(
  'module recovery opens a fresh document and keeps the failed tab intact',
  { tag: '@review:combining-functions' },
  async ({ page, context }) => {
    await page.goto('/lesson/combining-functions?part=product');
    await expect(page.getByRole('combobox', { name: 'Explanation', exact: true })).toBeVisible();
    await page.route(/\/assets\/Lesson-[^/]+\.js$/, (route) => route.abort());
    await page
      .getByRole('combobox', { name: 'Lesson section', exact: true })
      .selectOption('activity/reading');
    const recovery = page.getByRole('link', { name: 'Open current lesson' });
    await expect(recovery).toBeVisible();
    const opened = context.waitForEvent('page');
    await recovery.click();
    const fresh = await opened;
    await expect(fresh.getByRole('combobox', { name: 'Explanation', exact: true })).toBeVisible();
    await expect(recovery).toBeVisible();
    await fresh.close();
  },
);

test(
  'module recovery reloads a changed build when the checkpoint is saved',
  { tag: '@review:combining-functions' },
  async ({ page }) => {
    await page.goto('/lesson/combining-functions?part=product');
    await selectFrame(page, 2);
    await saved(page);
    let verified = false;
    let interrupted = false;
    await page.route('**/lesson/combining-functions*', async (route) => {
      if (route.request().resourceType() === 'fetch' && !verified) {
        verified = true;
        await route.fulfill({
          contentType: 'text/html',
          body: '<script type="module" src="/assets/new-deployment.js"></script>',
        });
      } else await route.continue();
    });
    await page.route(/\/assets\/Lesson-[^/]+\.js$/, async (route) => {
      if (!interrupted) {
        interrupted = true;
        await route.abort();
      } else await route.continue();
    });
    await page
      .getByRole('combobox', { name: 'Lesson section', exact: true })
      .selectOption('activity/reading');
    await expect(
      page.getByRole('heading', { name: 'One input. Two contributions.' }),
    ).toBeVisible();
    expect(verified && interrupted).toBe(true);
    await selectSection(page, 'activity/product');
    await expect(page.getByRole('combobox', { name: 'Explanation', exact: true })).toHaveValue('2');
  },
);

test(
  'chain rule reference follows the same movements as the composing experiment',
  { tag: '@review:combining-functions' },
  async ({ page }) => {
    await page.goto('/lesson/combining-functions?part=chain');
    await page.getByRole('link', { name: 'Chain rule reference' }).click();
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      for (const h of [0.1, 0.01, 0.001]) {
        await page.getByRole('button', { name: 'h = ' + h, exact: true }).click();
        const expected = Number(((Math.sin((1 + h) ** 2) - Math.sin(1)) / h).toFixed(5));
        await expect(page.locator('.pr-experiment [aria-live]')).toContainText(String(expected));
      }
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      ).toBe(true);
    }
    await page.getByRole('link', { name: 'Try the composing experiment' }).click();
    await expect(page.getByRole('combobox', { name: 'Lesson section', exact: true })).toHaveValue(
      'section/chain',
    );
  },
);

test(
  'the rectangle question, observation times and complete derivation agree',
  { tag: '@review:combining-functions' },
  async ({ page }) => {
    await page.goto('/lesson/combining-functions?part=product');
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      for (let i = 0; i < 9; i++) {
        await selectFrame(page, i);
        const body = page.locator('.lg-explanation');
        await expect(body.locator('h2')).toBeVisible();
        if (i === 0) await expect(body).toContainText('Was it already gaining 10');
        await expect(page.locator('.lg-takeaway p')).toBeVisible();
        if (i === 6) {
          const table = body.getByRole('table');
          for (const [seconds, rate] of [
            ['1 s', '10'],
            ['0.1 s', '8.2'],
            ['0.01 s', '8.02'],
          ])
            await expect(
              table
                .getByRole('row')
                .filter({ has: page.getByRole('rowheader', { name: seconds, exact: true }) })
                .getByRole('cell')
                .last(),
            ).toHaveText(rate);
        }
        if (i === 6) {
          for (const [time, rate] of [
            ['1', '10'],
            ['0.1', '8.2'],
            ['0.01', '8.02'],
          ]) {
            await page.getByRole('button', { name: time + ' s', exact: true }).click();
            await expect(page.locator('.lesson-live-explanation')).toContainText(
              rate + ' square units per second',
            );
          }
        }
        if (i === 7) {
          await page.getByRole('button', { name: 'Hold the width still' }).click();
          await expect(page.locator('.lesson-live-explanation')).toContainText(
            '6 square units per second',
          );
          await expect(page.locator('[data-piece="corner"]')).toHaveCount(0);
          await page.getByRole('button', { name: 'Release the width' }).click();
        }
        if (i === 8) {
          await body.getByText('Review all nine takeaways').click();
          await expect(body.locator('.lg-revision li')).toHaveCount(9);
          const worked = body.locator('.lg-product-summary');
          await expect(worked.locator('.katex annotation').last()).toHaveText(
            String.raw`A'(0)=\lim_{t\to0^+}(8+2t)=8.`,
          );
          expect(
            (await worked.locator('.katex annotation').allTextContents()).join(' '),
          ).not.toMatch(/\\Delta|[pq]\(/);
          await body.getByText('How does this give the general product rule?').click();
          await expect(body.locator('.katex annotation').last()).toHaveText(
            String.raw`\frac{dA}{dt}=q\frac{dp}{dt}+p\frac{dq}{dt}`,
          );
        }
        const symbols = await body.locator('.katex annotation').allTextContents();
        expect(symbols.join(' ')).not.toMatch(/\bh\b|\bdx\b/);
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
        ).toBe(true);
      }
    }
    await saved(page);
    await page.reload();
    await expect(page.locator('.lg-explanation h2')).toHaveText('The whole derivation');
  },
);

test('guided context, live cross product, optional calculations and old work survive reload', async ({
  page,
}) => {
  await page.goto('/lesson/combining-functions?part=product');
  await expect(page.locator('.lesson-dock-position')).toContainText('1 / 9');
  await expect(page.locator('.lg-explanation')).toContainText('width');
  await expect(page.locator('.lg-area-object')).toHaveCount(1);
  await page.getByRole('button', { name: 'Move only the right edge' }).click();
  await expect(page.locator('[data-piece="width"]')).toBeVisible();
  await expect(page.locator('[data-piece="height"]')).toHaveCount(0);
  await expect(page.locator('.lesson-live-explanation')).toContainText('adds 1 square unit');
  await page.getByRole('button', { name: 'Try the same pull at height 1' }).click();
  await expect(page.locator('.lesson-live-explanation')).toContainText('0.5 × 1');
  await expect(page.locator('[data-piece="original"]')).toContainText('3 × 1 = 3');
  await page.getByRole('button', { name: 'Return the right edge' }).click();
  await expect(page.locator('.lg-area-object')).toHaveCount(1);
  await selectFrame(page, 1);
  await expect(page.locator('.lg-explanation')).toContainText('Δ means “change in.”');
  const dial = page.getByRole('slider', { name: 'Observation time Δt (seconds)', exact: true });
  await dial.fill('0.35');
  const readings = page.getByRole('table', { name: 'After 0.35 seconds' });
  await expect(readings.getByRole('row', { name: /Width/ })).toContainText('1 × 0.35 = 0.35');
  await expect(readings.getByRole('row', { name: /Height/ })).toContainText('2 × 0.35 = 0.7');
  await dial.fill('0.02');
  await selectFrame(page, 3);
  await expect(page.locator('.lg-area-object')).toHaveCount(4);
  await expect(page.locator('.lg-explanation')).toContainText('added width × added height');
  const corner = page.getByLabel('How is corner calculated?', { exact: true });
  await expect(corner).toContainText('0.0008');
  await corner.click();
  await expect(page.locator('.lesson-calculation[open]')).toContainText('0.02 × 0.04');
  await selectFrame(page, 6);
  await expect(page.locator('.lg-explanation')).toContainText('approaches 8');
  await page
    .getByRole('textbox', { name: 'Your reflection', exact: true })
    .fill('Keep the exact corner before the limit.');
  await saved(page);
  await selectSection(page, 'activity/reading');
  await page.locator('#cf-input').fill('1.25');
  await saved(page);
  await selectSection(page, 'activity/product');
  await expect(page.getByRole('combobox', { name: 'Explanation', exact: true })).toHaveValue('6');
  await saved(page);
  await page.reload();
  await expect(
    page.getByRole('slider', { name: 'Observation time Δt (seconds)', exact: true }),
  ).toHaveValue('0.02');
  await expect(page.getByRole('textbox', { name: 'Your reflection', exact: true })).toHaveValue(
    'Keep the exact corner before the limit.',
  );
  const product = await page.request.get('/api/progress/combining-functions').then((r) => r.json());
  expect(product.state.experiments.sum.x).toBe(1.25);
  expect(product.state.learning.frames.product).toBe(6);
  await selectFrame(page, 7);
  await expect(page.locator('.lg-explanation')).toContainText(
    'Multiplying the side rates alone would miss the original side lengths.',
  );
  await page.goto('/lesson/la-cross-products?part=cross');
  await page.waitForFunction(() => document.querySelector('canvas')?.dataset.rendered === 'true');
  await expect(page.locator('.lg-floating-labels button')).toHaveCount(1);
  for (let i = 0; i < 12; i++) {
    await selectFrame(page, i);
    await expect(page.locator('.lg-explanation h2')).toBeVisible();
  }
  await page.getByRole('slider', { name: 'Lift the second vector · t', exact: true }).fill('0');
  await page.getByRole('slider', { name: 'Perpendicular height', exact: true }).fill('0');
  await expect(page.locator('.lesson-live-explanation')).toContainText(
    'zero vector has no direction',
  );
  await page.getByRole('button', { name: 'Reset vector inputs', exact: true }).click();
  await page.getByRole('button', { name: 'Reverse the input order', exact: true }).click();
  await page.getByRole('button', { name: 'Top · xy', exact: true }).click();
  await saved(page);
  await page.reload();
  await expect(page.getByRole('combobox', { name: 'Explanation', exact: true })).toHaveValue('11');
  await expect(
    page.getByRole('button', { name: 'Reverse the input order', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('button', { name: 'Top · xy', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
});

test('construction is available as a selected exercise and persists its measurements', async ({
  page,
}) => {
  await page.goto('/lesson/geometric-derivatives?part=secant');
  await page.getByRole('button', { name: 'Place point A', exact: true }).click();
  await page.locator('.lesson-dock .lesson-next').click();
  await page.getByRole('slider', { name: 'Horizontal gap · h', exact: true }).fill('.6');
  await page.getByRole('button', { name: 'Place point B', exact: true }).click();
  await page.locator('.lesson-dock .lesson-next').click();
  await page.getByRole('button', { name: 'Connect A and B', exact: true }).click();
  await expect(page.locator('.lesson-triangle-key')).toContainText('Line slope: 1.3');
  await page.getByRole('button', { name: 'Run ÷ rise', exact: true }).click();
  await expect(page.locator('.lg-note')).toContainText('horizontal change per vertical change');
  await page.getByRole('button', { name: 'Rise ÷ run', exact: true }).click();
  await page.locator('.lesson-dock .lesson-next').click();
  await page.getByRole('slider', { name: 'Horizontal gap · h', exact: true }).fill('0.02');
  await expect(page.locator('.lesson-triangle-key')).toContainText('Line slope: 1.01');
  await saved(page);
  await page.reload();
  await expect(page.getByRole('combobox', { name: 'Explanation', exact: true })).toHaveValue('3');
  await expect(page.getByRole('slider', { name: 'Horizontal gap · h', exact: true })).toHaveValue(
    '0.02',
  );
});

test('calculus, document, construction and research share readable phone layouts', async ({
  page,
}, info) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  for (const [id, part] of [
    ['combining-functions', 'product'],
    ['la-cross-products', 'cross'],
    ['geometric-derivatives', 'secant'],
    ['limits', 'hole'],
    ['pr-bayes-theorem', 'explore'],
    ['de-heat-equation', 'explore'],
    ['dirac-antimatter', 'energy'],
  ]) {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/lesson/' + id + '?part=' + part);
    await expect(page.getByRole('combobox', { name: 'Lesson section', exact: true })).toHaveCount(
      1,
    );
    await expect(page.locator('.lesson-dock')).toBeVisible();
    const plot = page.locator('.lg-webgl canvas');
    if (await plot.count())
      await page.waitForFunction(
        () => document.querySelector('canvas')?.dataset.rendered === 'true',
      );
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      id,
    ).toBe(true);
    const pager = await page.locator('.lesson-dock').boundingBox();
    expect(pager!.y + pager!.height, id).toBeLessThanOrEqual(844);
    expect(
      (await accessibilityReport(page)).violations.map((v) => ({
        id: v.id,
        nodes: v.nodes.map((n) => ({ target: n.target, message: n.failureSummary })),
      })),
      id,
    ).toEqual([]);
    await page.screenshot({ path: info.outputPath(id + '-phone.png'), fullPage: true });
  }
  await page.goto('/lesson/pr-bayes-theorem?part=check');
  await openPractice(page);
  await expect(
    page.getByRole('region', { name: 'Check your understanding', exact: true }),
  ).toBeVisible();
  expect(errors).toEqual([]);
});

test('equations retain their own explanations and model definitions stay with the diagram', async ({
  page,
}) => {
  for (const id of [
    'la-vectors',
    'de-differential-equations',
    'pr-bayes-theorem',
    'many-worlds-measurement',
    'quantum-paths-action',
  ]) {
    const document = await page.request.get('/api/content/' + id).then((r) => r.json());
    const modelSection = document.sections.find((s: { lab?: unknown }) => s.lab);
    await page.goto(`/lesson/${id}?part=${modelSection.id}`);
    await expect(page.locator('.lesson-model-context')).toHaveText(modelSection.lab.context);
    const section = document.sections.find((s: { equations: string[] }) => s.equations.length);
    await selectSection(page, 'section/' + section.id);
    for (let i = 0; i < section.equations.length; i++) {
      const frameIndex = section.sequence.findIndex((f: { equations: number[] }) =>
        f.equations.includes(i),
      );
      const frame = section.sequence[frameIndex];
      await selectFrame(page, frameIndex);
      for (const paragraph of frame.paragraphs)
        await expect(page.locator('.lesson-reading-frame')).toContainText(
          section.paragraphs[paragraph],
        );
      await expect(page.locator('.lesson-reading-frame h3')).toHaveText(frame.title);
      await expect(
        page.locator('.lesson-reading-frame .research-equation').nth(frame.equations.indexOf(i)),
      ).toHaveAttribute('data-typesetter', 'mathjax');
    }
    await page.setViewportSize({ width: 390, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
      true,
    );
    await page.setViewportSize({ width: 1440, height: 1080 });
  }
});

test('reading arrows move steps and sections while focused controls keep their arrows', async ({
  page,
}) => {
  await page.goto('/lesson/pr-bayes-theorem');
  const section = page.getByRole('combobox', { name: 'Lesson section', exact: true });
  const frame = page.getByRole('combobox', { name: 'Explanation', exact: true });
  await expect(section).toHaveValue('section/start');
  await expect(frame).toHaveValue('0');
  await page.keyboard.press('ArrowRight');
  await expect(frame).toHaveValue('1');
  await page.keyboard.press('ArrowLeft');
  await expect(frame).toHaveValue('0');
  await page.keyboard.press('ArrowDown');
  await expect(section).toHaveValue('section/explore');
  await page.keyboard.press('ArrowUp');
  await expect(section).toHaveValue('section/start');
  await frame.focus();
  await frame.press('ArrowDown');
  await expect(frame).toHaveValue('1');
  await expect(section).toHaveValue('section/start');
  await page.goto('/lesson/pendulum-models?part=pendulum');
  const slider = page.getByRole('slider', { name: 'Release angle · degrees', exact: true });
  await slider.focus();
  const before = await slider.inputValue();
  await slider.press('ArrowRight');
  await expect(slider).not.toHaveValue(before);
  await expect(frame).toHaveValue('0');
});

test(
  'one growing square gives the same area rate by strips and by units',
  { tag: '@review:combining-functions' },
  async ({ page }, info) => {
    await page.goto('/lesson/combining-functions');
    const article = page.locator('.square-reading');
    await expect(
      article.getByRole('heading', { name: 'How fast is this square gaining area?' }),
    ).toBeVisible();
    await page.keyboard.press('ArrowRight');
    await expect(article).toContainText('3.2² − 3² = 1.24');
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      for (let i = 0; i < 6; i++) {
        await selectFrame(page, i);
        await expect(article.getByRole('img')).toBeVisible();
        await expect(article.locator('.katex-error')).toHaveCount(0);
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
        ).toBe(true);
        await article
          .locator('.square-bench')
          .screenshot({ path: info.outputPath('square-' + i + '-' + width + '.png') });
      }
      for (const i of [2, 3]) {
        await selectFrame(page, i);
        const clock = article.getByRole('button', { name: 'Uncover the clock' });
        if (i === 3 && (await clock.count())) await clock.click();
        for (const seconds of [0.1, 0.05, 0.025]) {
          await article.getByRole('button', { name: seconds + ' s', exact: true }).click();
          const expected = ((3 + 2 * seconds) ** 2 - 9) / seconds;
          expect(Number(await article.locator('[data-rate]').textContent())).toBeCloseTo(
            expected,
            8,
          );
          if (i === 3) {
            const number = (v: number) => String(Number(v.toFixed(7)));
            const sideGain = 2 * seconds,
              areaGain = (3 + sideGain) ** 2 - 9;
            const measured = article.locator('.lesson-live-explanation');
            await expect(measured).toContainText(
              number(areaGain) + ' ÷ ' + seconds + ' = ' + number(expected) + ' cm²/s',
            );
            await expect(measured).toContainText(
              number(sideGain) + ' cm ÷ ' + seconds + ' s = 2 cm/s',
            );
            await expect(article).toContainText(
              '6 + ' + number(sideGain) + ' = ' + number(6 + sideGain),
            );
            await expect(
              article.locator('.katex annotation').filter({ hasText: '3d+3d+d^2' }),
            ).toHaveCount(1);
          }
          const rect = article.locator('[data-region=corner]');
          for (const attr of ['width', 'height'])
            expect(Number(await rect.getAttribute(attr)) / 48).toBeCloseTo(2 * seconds, 8);
          if (i === 2) {
            await article.getByRole('button', { name: 'Hold the height fixed' }).click();
            await expect(article.locator('[data-rate]')).toHaveText('6');
            await expect(rect).toHaveAttribute('height', '0');
            await article.getByRole('button', { name: 'Release the height' }).click();
          }
        }
      }
    }
    await selectFrame(page, 5);
    await article.getByRole('button', { name: '24 cm²/s' }).click();
    await expect(article).toContainText('twice as long');
    await article.getByRole('button', { name: 'x²', exact: true }).click();
    await saved(page);
    await page.reload();
    await expect(article).toContainText('Sine receives the square');
    await article.getByRole('link', { name: 'Both rules at a glance' }).click();
    await expect(article).toContainText('Which pieces add area?');
    await article.getByRole('link', { name: 'Addition warm-up' }).click();
    await expect(page.locator('.sum-argument')).toBeVisible();
    await page.getByRole('link', { name: 'Return to the growing square' }).click();
    await expect(article).toBeVisible();
    await page.goto('/?q=chain+rule');
    await page
      .getByRole('navigation', { name: 'Matching lesson references' })
      .getByRole('link', { name: 'Chain rule' })
      .click();
    await expect(page.locator('h1')).toHaveText('The chain rule');
    await page.goto('/search?q=why+does+the+corner+disappear');
    await page.getByRole('link', { name: 'Why does the corner disappear?' }).click();
    await expect(page).toHaveURL(/product-rule#corner$/);
    await expect(page.locator('#corner')).toBeInViewport();
  },
);
