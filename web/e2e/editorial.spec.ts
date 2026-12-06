import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect, repository } from './fixtures';
import type { Lesson } from '../src/lib/types';

test('collect the rendered teaching sequence for editorial screening', async ({ page }) => {
  test.skip(!process.env.LOGOS_REVIEW_TARGETS, 'Activated by logos review');
  test.setTimeout(45 * 60_000);
  const targets: string[] = JSON.parse(process.env.LOGOS_REVIEW_TARGETS!);
  const all = targets.includes('*');
  const output = join(repository, 'outputs/editorial');
  mkdirSync(output, { recursive: true });
  const evidence: { lesson: string; section: string; frames: string[]; question?: string }[] = [];
  const read = async (selector?: string) => {
    // innerText follows rendered visibility. Collapsed answers and other picker options
    // should never give the independent reviewer information ahead of the learner.
    const blocks = page.locator(
      selector ?? '.lesson-title:visible, #lesson-content:visible, .dr-review section:visible',
    );
    const parts = await blocks.evaluateAll((nodes) =>
      nodes.map((node) => {
        let text = (node as HTMLElement).innerText;
        for (const math of node.querySelectorAll<HTMLElement>('.katex')) {
          const source = math.querySelector(
            'annotation[encoding="application/x-tex"]',
          )?.textContent;
          if (source && math.innerText && math.checkVisibility())
            text = text.replace(math.innerText, () => source);
        }
        for (const select of node.querySelectorAll('select')) {
          if (select.innerText)
            text = text.replace(select.innerText, select.selectedOptions[0]?.text ?? '');
        }
        return text.trim();
      }),
    );
    const text = parts.join('\n\n');
    expect(text.length).toBeGreaterThan(0);
    return text;
  };
  const response = await page.request.get('/api/catalog');
  expect(response.ok()).toBe(true);
  const { lessons }: { lessons: Lesson[] } = await response.json();
  const menu = page.getByRole('combobox', { name: 'Lesson section', exact: true });
  const frame = page.getByRole('combobox', { name: 'Explanation', exact: true });
  for (const lesson of lessons.filter((l) => all || targets.includes(l.id))) {
    await page.goto('/lesson/' + lesson.id);
    await expect(menu).toBeVisible({ timeout: 15_000 });
    const references = await page
      .getByRole('navigation', { name: 'Lesson references' })
      .getByRole('link')
      .evaluateAll((links) =>
        links.map((link) => ({
          href: (link as HTMLAnchorElement).href,
          label: link.textContent!.trim(),
        })),
      );
    const sections = new Set<string>();
    async function discover() {
      for (const value of await menu
        .locator('option')
        .evaluateAll((nodes) => nodes.map((n) => (n as HTMLOptionElement).value)))
        sections.add(value);
    }
    await discover();
    for (const section of sections) {
      if (await menu.locator(`option[value="${section}"]`).count()) {
        await menu.selectOption(section);
      } else {
        const part = section.slice(section.indexOf('/') + 1);
        await page.goto('/lesson/' + lesson.id + '?part=' + encodeURIComponent(part));
      }
      await expect(page.locator('.lg-loading')).toHaveCount(0);
      await expect(menu).toHaveValue(
        section === 'activity/reading' ? /^(activity\/reading$|section\/)/ : section,
      );
      await discover();
      async function capture(label: string, answer = false) {
        const answerSelector = '#lesson-content [data-answer-question]:visible';
        const reviewingAnswer = answer && (await page.locator(answerSelector).count()) > 0;
        const teaching = page.locator(
          reviewingAnswer ? answerSelector : '#lesson-content [data-review-question]:visible',
        );
        const question = (await teaching.count())
          ? await teaching
              .first()
              .getAttribute(reviewingAnswer ? 'data-answer-question' : 'data-review-question')
          : null;
        const example = question
          ? await teaching.first().getAttribute('data-review-example')
          : null;
        evidence.push({
          lesson: lesson.id,
          section: label,
          frames: [
            await read(
              reviewingAnswer
                ? answerSelector
                : question
                  ? '#lesson-content [data-review-question]:visible'
                  : '#lesson-content:visible',
            ),
          ],
          ...(question ? { question } : {}),
          ...(example ? { example } : {}),
        });
      }
      const options = await frame
        .locator('option')
        .evaluateAll((nodes) => nodes.map((n) => (n as HTMLOptionElement).value));
      async function captureSequence(label: string) {
        await capture(label);
        // Opt-in actions follow the same order and controls as the learner. Keep the
        // initial view intact, then attach only the visible response from this frame.
        for (let step = 1; ; step++) {
          const action = page.locator(`#lesson-content [data-review-action="${step}"]:visible`);
          if (!(await action.count())) break;
          const actionLabel = await action.innerText();
          await action.click();
          await expect(
            page.locator('#lesson-content .lesson-live-explanation:visible'),
          ).toBeVisible();
          await capture(label + ' · ' + actionLabel, true);
        }
      }
      for (const value of options) {
        await frame.selectOption(value);
        await expect(frame).toHaveValue(value);
        const title = await frame.locator('option:checked').innerText();
        const label = section + ' · ' + title;
        await captureSequence(label);
      }
      if (!options.length) await captureSequence(section);
      if (section === 'activity/article') {
        await page.getByRole('link', { name: 'Addition warm-up' }).click();
        await expect(page.locator('.sum-argument')).toBeVisible();
        evidence.push({
          lesson: lesson.id,
          section: 'Addition warm-up',
          frames: [await read('.sum-argument')],
        });
        await page.getByRole('link', { name: 'Return to the growing square' }).click();
      }
    }
    for (const reference of references) {
      await page.goto(reference.href);
      await expect(page.locator('#lesson-content h1')).toBeVisible();
      await expect(page.locator('[role=alert], .katex-error')).toHaveCount(0);
      evidence.push({ lesson: lesson.id, section: reference.label, frames: [await read()] });
    }
  }
  if (all || targets.includes('@dyson-review')) {
    await page.goto('/workshop/dyson-spheres/review');
    for (const name of ['Panel shadows', 'Candidate G']) {
      await page.getByRole('button', { name, exact: true }).click();
      evidence.push({ lesson: '@dyson-review', section: name, frames: [await read()] });
    }
  }
  if (targets.length) expect(evidence.length).toBeGreaterThan(0);
  for (const target of targets.filter((id) => id !== '*'))
    expect(
      evidence.some((e) => e.lesson === target),
      target,
    ).toBe(true);
  writeFileSync(join(output, 'evidence.json'), JSON.stringify(evidence));
});
