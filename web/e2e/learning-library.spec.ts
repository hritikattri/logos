import { selectSection, openPractice } from './lesson-navigation';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect, repository } from './fixtures';
import { accessibilityReport } from './accessibility';
import type { ContentDocument, Lesson } from '../src/lib/types';
const audit = JSON.parse(
  readFileSync(join(repository, 'docs/sources/learning-library.json'), 'utf8'),
) as { lessons: { id: string; topic: string }[]; articles: { id: string; video_id: string }[] };
const content = (id: string): ContentDocument =>
  JSON.parse(readFileSync(join(repository, `lessons/${id}/content.json`), 'utf8'));
const manifest = (id: string): Lesson =>
  JSON.parse(readFileSync(join(repository, `lessons/${id}/lesson.json`), 'utf8'));
for (const topic of ['linear-algebra', 'differential-equations', 'probability']) {
  test(`${topic}: all source lessons render, calculate, and retain experiments`, async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    for (const entry of audit.lessons.filter((l) => l.topic === topic)) {
      const doc = content(entry.id),
        section = doc.sections.find((s) => s.lab)!,
        spec = section.lab!;
      await page.goto(`/lesson/${entry.id}?part=${section.id}`);
      await expect(page.locator('h1')).toContainText(manifest(entry.id).title);
      await expect(page.getByRole('heading', { name: spec.title, exact: true })).toBeVisible();
      const slider = page.getByRole('slider').first();
      await slider.focus();
      await slider.press('Home');
      await expect(slider).toHaveValue(String(spec.controls[0].min));
      await expect(page.locator('.exploration-readouts')).not.toContainText('NaN');
      await expect(page.locator('.save-indicator')).toContainText('Saved');
      if (entry === audit.lessons.filter((l) => l.topic === topic)[0]) {
        await page.reload();
        await expect(page.getByRole('slider').first()).toHaveValue(String(spec.controls[0].min));
        expect((await accessibilityReport(page)).violations).toEqual([]);
      }
      await selectSection(page, 'section/derive');
      const argument = doc.sections.find((s) => s.id === 'derive')!;
      for (let index = 0; index < argument.sequence!.length; index++) {
        const frame = argument.sequence![index];
        await page
          .getByRole('combobox', { name: 'Explanation', exact: true })
          .selectOption(String(index));
        await expect(page.locator('.lesson-reading-frame h3')).toHaveText(frame.title);
        for (const paragraph of frame.paragraphs)
          await expect(page.locator('.lesson-reading-frame')).toContainText(
            argument.paragraphs[paragraph],
          );
        await expect(page.locator('.lesson-reading-frame .research-equation')).toHaveCount(
          frame.equations?.length ?? 0,
        );
        await expect(page.locator('.document-section .katex-error')).toHaveCount(0);
      }
      await selectSection(page, 'section/check');
      await openPractice(page);
      const check = doc.sections.find((s) => s.question)!.question!;
      await page.getByRole('button', { name: check.choices[check.correct], exact: true }).click();
      await expect(page.getByText(check.explanation, { exact: true })).toBeVisible();
      await expect(page.locator('.save-indicator')).toContainText('Saved');
    }
    expect(errors).toEqual([]);
  });
}
test('eight video articles expose every chapter, source, model, and evidence qualification', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/research');
  for (const entry of audit.articles) {
    const doc = content(entry.id);
    await page.goto(`/lesson/${entry.id}`);
    await expect(page.locator('.document-source a')).toHaveAttribute(
      'href',
      `https://www.youtube.com/watch?v=${entry.video_id}`,
    );
    for (const section of doc.sections) {
      await selectSection(page, 'section/' + section.id);
      await expect(page.locator('.document-section > h2')).toHaveText(section.title);
      for (let index = 0; index < section.sequence!.length; index++) {
        await page
          .getByRole('combobox', { name: 'Explanation', exact: true })
          .selectOption(String(index));
        await expect(page.locator('.lesson-reading-frame h3')).toHaveText(
          section.sequence![index].title,
        );
        await expect(
          page.locator('.document-section .lesson-reading-frame p').first(),
        ).toBeVisible();
      }
      if (section.lab) {
        await expect(page.getByRole('slider').first()).toBeVisible();
        await expect(page.locator('.exploration-readouts')).not.toContainText('NaN');
      }
    }
    await expect(page.locator('.research-evidence')).toBeVisible();
    await expect(page.locator('.save-indicator')).toContainText('Saved');
  }
  expect(errors).toEqual([]);
});
test('course navigation, full-text discovery, and narrow-screen experiments', async ({
  page,
}, info) => {
  await page.goto('/');
  const topics = page.getByRole('navigation', { name: 'Browse by topic' });
  await topics.getByRole('button', { name: 'Linear algebra 16 explorations' }).click();
  await expect(page.locator('.lesson-card')).toHaveCount(16);
  await expect(page.locator('.lesson-card').first()).toContainText('01 / 16');
  await page.goto('/search?q=stationary');
  await expect(
    page
      .locator('.platform-list li')
      .filter({ hasText: manifest('quantum-paths-action').title })
      .first(),
  ).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  for (const id of ['la-eigenvalues', 'pr-clt', 'one-way-speed-of-light']) {
    const doc = content(id),
      section = doc.sections.find((s) => s.lab)!;
    await page.goto(`/lesson/${id}?part=${section.id}`);
    await expect(page.getByRole('slider').first()).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1),
    ).toBe(true);
    expect((await accessibilityReport(page)).violations).toEqual([]);
    await page.screenshot({ path: info.outputPath(`${id}-mobile.png`), fullPage: true });
  }
});
