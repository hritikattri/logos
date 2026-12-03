import { openPractice } from './lesson-navigation';
import { test, expect, binary, repository } from './fixtures';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, renameSync, cpSync, symlinkSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import type { Backup } from '../src/lib/types';
const run = (root: string, ...args: string[]) =>
  execFileSync(binary, ['--root', root, ...args], { cwd: root, encoding: 'utf8' });
const document = () => ({
  schema_version: 1,
  sections: [
    {
      id: 'explore',
      title: 'Add two forces',
      paragraphs: [
        'A force has components along the coordinate axes. Move the first force and observe the head-to-tail sum. The equation below uses the starting values.',
      ],
      equations: ['(1,0)+(0,1)=(1,1)'],
      experiment: {
        kind: 'vector-addition',
        a: [1, 0],
        b: [0, 1],
        first_label: 'First force',
        second_label: 'Second force',
        unit: 'N',
      },
      question: {
        prompt: 'For the starting forces, what are the combined components?',
        choices: ['(1, 1)', '(1, 0)'],
        correct: 0,
        explanation: 'Add the corresponding components: (1 + 0, 0 + 1) = (1, 1).',
      },
    },
  ],
});
test('coded lesson preview registers its renderer and reloads React edits', async ({
  page,
  workspace,
}) => {
  for (const directory of ['web/src', 'web/scripts', 'web/public'])
    cpSync(join(repository, directory), join(workspace.root, directory), { recursive: true });
  for (const file of [
    'web/index.html',
    'web/package.json',
    'web/package-lock.json',
    'web/tsconfig.json',
    'web/vite.config.ts',
  ])
    cpSync(join(repository, file), join(workspace.root, file));
  symlinkSync(
    join(repository, 'web/node_modules'),
    join(workspace.root, 'web/node_modules'),
    'dir',
  );
  run(
    workspace.root,
    'new',
    'interactive-author',
    '--title',
    'Interactive author preview',
    '--subject',
    'Physics',
    '--topic',
    'Mechanics',
    '--interactive',
  );
  const child = spawn(
    binary,
    ['--root', workspace.root, '--no-open', 'preview', 'interactive-author', '--interactive'],
    { cwd: workspace.root, stdio: ['ignore', 'pipe', 'pipe'] },
  );
  let output = '';
  try {
    const url = await new Promise<string>((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error(output || 'Preview did not start')), 25000);
      child.stdout.on('data', (data) => {
        output += String(data);
        const match = output.match(
          /http:\/\/127\.0\.0\.1:\d+\/lesson\/interactive-author\?preview=1/,
        );
        if (match) {
          clearTimeout(timer);
          resolve(match[0]);
        }
      });
      child.stderr.on('data', (data) => {
        output += String(data);
      });
      child.once('exit', (code) => {
        clearTimeout(timer);
        reject(new Error(`Preview exited ${code}: ${output}`));
      });
    });
    await page.goto(url);
    await expect(
      page.getByRole('heading', { name: 'Explore the idea', exact: true }),
    ).toBeVisible();
    const module = join(workspace.root, 'web/src/lessons/interactive-author/Lesson.tsx');
    writeFileSync(
      module,
      readFileSync(module, 'utf8').replace(
        'return <DocumentLesson {...props} />;',
        'return <><p>React source updated live.</p><DocumentLesson {...props} /></>;',
      ),
    );
    await expect(page.getByText('React source updated live.')).toBeVisible({ timeout: 15000 });
  } finally {
    child.kill('SIGINT');
    await new Promise<void>((resolve) => {
      if (child.exitCode !== null) {
        resolve();
        return;
      }
      const timer = setTimeout(() => {
        child.kill('SIGKILL');
        resolve();
      }, 4000);
      child.once('exit', () => {
        clearTimeout(timer);
        resolve();
      });
    });
  }
});
const saved = (page: Page) =>
  expect(page.getByRole('status').filter({ hasText: 'Saved on this device' })).toBeVisible();
function create(root: string, id: string) {
  run(root, 'new', id, '--title', 'Adding forces', '--subject', 'Physics', '--topic', 'Mechanics');
  const file = join(root, 'lessons', id, 'content.json');
  writeFileSync(file, JSON.stringify(document()));
  return file;
}
test('author, preview, install, and update an interactive data collection without rebuilding', async ({
  page,
  workspace,
}) => {
  const file = create(workspace.root, 'force-lab');
  await page.goto('/lesson/force-lab?preview=1');
  await expect(page.getByRole('heading', { name: 'Add two forces', exact: true })).toBeVisible();
  const handle = page.getByRole('button', { name: /^First force \(/ });
  await handle.focus();
  await page.keyboard.press('ArrowRight');
  await saved(page);
  const record = await (await page.request.get('/api/progress/force-lab')).json();
  expect(record.state.experiments.explore.a[0]).toBe(1.1);
  const next = document();
  next.sections[0].paragraphs = [
    'Live preview updated: both component changes contribute to the combined force.',
  ];
  writeFileSync(file, JSON.stringify(next));
  await expect(
    page.getByText(
      'Live preview updated: both component changes contribute to the combined force.',
    ),
  ).toBeVisible();
  const packFile = join(workspace.root, 'mechanics.json');
  run(
    workspace.root,
    'pack',
    'build',
    'mechanics',
    '--title',
    'Mechanics collection',
    '--lessons',
    'force-lab',
    '--output',
    packFile,
  );
  renameSync(join(workspace.root, 'lessons/force-lab'), join(workspace.root, 'author-source'));
  run(workspace.root, 'pack', 'install', packFile);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Add two forces', exact: true })).toBeVisible();
  const pack = JSON.parse(readFileSync(packFile, 'utf8'));
  pack.version = 2;
  pack.lessons[0].document.sections[0].paragraphs = [
    'The updated collection preserves the same force experiment and saved coordinates.',
  ];
  writeFileSync(packFile, JSON.stringify(pack));
  run(workspace.root, 'pack', 'install', packFile);
  await page.reload();
  await expect(
    page.getByText(
      'The updated collection preserves the same force experiment and saved coordinates.',
    ),
  ).toBeVisible();
  await page.goto('/workspace');
  await expect(page.getByText('Mechanics collection · version 2')).toBeVisible();
});
test('private backups, earlier revisions, and checkpoint migrations retain personal records', async ({
  page,
  workspace,
}) => {
  create(workspace.root, 'recovery-lab');
  const payload = {
    expected_revision: 0,
    lesson_version: 1,
    checkpoint_version: 1,
    state: { version: 1, active: 'explore', legacyControl: 7 },
    status: 'in_progress',
    location: 'Add two forces',
    notes: 'First saved explanation.',
  };
  expect((await page.request.put('/api/progress/recovery-lab', { data: payload })).ok()).toBe(true);
  expect(
    (
      await page.request.put('/api/progress/recovery-lab', {
        data: { ...payload, expected_revision: 1, notes: 'Second explanation.' },
      })
    ).ok(),
  ).toBe(true);
  await page.goto('/lesson/recovery-lab');
  await expect(page.getByRole('textbox', { name: 'Your reflection', exact: true })).toHaveValue(
    'Second explanation.',
  );
  await page.locator('.recovery-history > summary').click();
  await page.getByRole('button', { name: 'Restore revision 1', exact: true }).click();
  await expect(page.getByRole('textbox', { name: 'Your reflection', exact: true })).toHaveValue(
    'First saved explanation.',
  );
  await page.goto('/workspace');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download backup' }).click();
  const backupFile = join(workspace.root, 'private-backup.json');
  await (await download).saveAs(backupFile);
  const backup = JSON.parse(readFileSync(backupFile, 'utf8')) as Backup;
  expect(backup.records.find((r) => r.lesson_id === 'recovery-lab')?.notes).toBe(
    'First saved explanation.',
  );
  expect(backup.history.length).toBeGreaterThanOrEqual(3);
  const latest = await (await page.request.get('/api/progress/recovery-lab')).json();
  await page.request.put('/api/progress/recovery-lab', {
    data: { ...payload, expected_revision: latest.revision, notes: 'Changed after backup.' },
  });
  await page.getByLabel('Choose a Logos backup').setInputFiles(backupFile);
  await page.getByRole('button', { name: 'Preview restoration' }).click();
  await expect(
    page
      .getByRole('status')
      .filter({ hasText: 'Would restore 0 record(s); 1 existing record(s) skipped.' }),
  ).toBeVisible();
  await page
    .getByRole('checkbox', {
      name: 'Replace existing records, preserving their previous revisions',
    })
    .check();
  await page.getByRole('button', { name: 'Restore backup', exact: true }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Restored 1 record(s)' })).toBeVisible();
  const manifestFile = join(workspace.root, 'lessons/recovery-lab/lesson.json');
  const manifest = JSON.parse(readFileSync(manifestFile, 'utf8'));
  manifest.version = 2;
  manifest.checkpoint_version = 2;
  manifest.migrations = [
    {
      from: 1,
      to: 2,
      operations: [
        { op: 'rename', from: '/legacyControl', to: '/renamedControl' },
        { op: 'set', path: '/version', value: 2 },
      ],
    },
  ];
  writeFileSync(manifestFile, JSON.stringify(manifest));
  await page.goto('/lesson/recovery-lab');
  await expect(page.getByRole('button', { name: 'Update saved progress' })).toBeVisible();
  await page.getByRole('button', { name: 'Update saved progress' }).click();
  await expect(page.getByRole('heading', { name: 'Add two forces', exact: true })).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Your reflection', exact: true })).toHaveValue(
    'First saved explanation.',
  );
  const migrated = await (await page.request.get('/api/progress/recovery-lab')).json();
  expect(migrated.checkpoint_version).toBe(2);
  expect(migrated.state.renamedControl).toBe(7);
  expect(migrated.state.legacyControl).toBeUndefined();
  await openPractice(page);
  await page.getByRole('button', { name: '(1, 1)', exact: true }).click();
  await saved(page);
  const afterInteraction = await (await page.request.get('/api/progress/recovery-lab')).json();
  expect(afterInteraction.state.renamedControl).toBe(7);
});
test('knowledge search, concept links, research claims, and failed-lesson isolation', async ({
  page,
  workspace,
}) => {
  await page.request.put('/api/progress/geometric-derivatives', {
    data: {
      expected_revision: 0,
      lesson_version: 1,
      checkpoint_version: 1,
      state: {},
      status: 'in_progress',
      location: 'A saved geometric insight',
      notes: 'My private conserved energy observation.',
    },
  });
  await page.goto('/search?q=private%20conserved');
  await expect(page.getByRole('link', { name: 'A saved geometric insight' })).toBeVisible();
  await page.getByRole('searchbox', { name: 'Search all knowledge' }).fill('anticommute');
  await page.getByRole('link', { name: 'See why multiplication order can matter' }).click();
  await expect(page.locator('.research-chapter')).toHaveAttribute('data-chapter', 'reflections');
  await page.locator('.research-evidence > summary').click();
  const claim = page
    .locator('.research-evidence article')
    .filter({ hasText: 'A hole in the historical filled-sea picture' });
  await claim.getByRole('link', { name: 'Open the explanation' }).click();
  await expect(page.locator('.research-chapter')).toHaveAttribute('data-chapter', 'sea');
  await page.goto('/concepts?id=matrices');
  await expect(page.getByRole('heading', { name: 'Matrices and transformations' })).toBeVisible();
  await expect(
    page.locator('.concept-map').getByRole('link', { name: 'Vectors →', exact: true }),
  ).toBeVisible();
  await expect(page.locator('a[href="/lesson/dirac-antimatter"]').first()).toBeVisible();
  const contentFile = create(workspace.root, 'broken-lesson');
  const content = document();
  content.sections[0].equations = ['\\notARealTeXCommand'];
  writeFileSync(contentFile, JSON.stringify(content));
  await page.goto('/lesson/broken-lesson');
  const frames = page.getByRole('combobox', { name: 'Explanation', exact: true });
  await expect(frames).toBeVisible();
  await frames.selectOption({ index: (await frames.locator('option').count()) - 1 });
  await expect(page.locator('.lesson-error')).toBeVisible();
  if (await page.getByRole('button', { name: 'Show library', exact: true }).isVisible())
    await page.getByRole('button', { name: 'Show library', exact: true }).click();
  await expect(page.getByRole('navigation', { name: 'Main navigation' })).toBeVisible();
  await page
    .getByRole('textbox', { name: 'Your reflection', exact: true })
    .fill('My reflection survives a diagram failure.');
  await saved(page);
  writeFileSync(contentFile, JSON.stringify(document()));
  await page.getByRole('button', { name: 'Try the lesson again' }).click();
  await expect(page.getByRole('heading', { name: 'Add two forces', exact: true })).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Your reflection', exact: true })).toHaveValue(
    'My reflection survives a diagram failure.',
  );
});
