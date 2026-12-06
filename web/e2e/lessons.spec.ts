import { test } from './fixtures';
import { checkResearch } from './research';
import { checkCombiningLesson } from './combining';
import { checkEulerLesson } from './euler';
import { checkCalculusLessons, calculusCases } from './calculus';
import { checkToolkit } from './toolkit';
import { checkDiagramFramework } from './diagrams';
test('research: chapter interactions, sources, checks, and saved progress', async ({ page }) =>
  checkResearch(page));
test(
  'combining: addition, multiplication, composition, and transfer',
  { tag: '@review:combining-functions' },
  async ({ page }) => checkCombiningLesson(page),
);
test('exponential: rates, logarithms, and saved work', async ({ page }) => checkEulerLesson(page));
for (const item of calculusCases)
  test(`calculus: ${item.id} controls, exercises, and saved progress`, async ({ page }) =>
    checkCalculusLessons(page, item.id));
test('diagrams: linked geometry, accessible controls, and renderer comparisons', async ({
  page,
}) => {
  await checkDiagramFramework(page);
  await checkToolkit(page);
});
