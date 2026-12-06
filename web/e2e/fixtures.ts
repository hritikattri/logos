import { test as base, chromium, expect } from '@playwright/test';
import {
  mkdtempSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
  copyFileSync,
} from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
export const repository = fileURLToPath(new URL('../../', import.meta.url));
// Keep this default in sync with scripts/lib/cache.sh.
export const cacheDir =
  process.env.LOGOS_CACHE_DIR ??
  join(process.env.XDG_CACHE_HOME ?? join(homedir(), '.cache'), 'logos');
export const binary = join(cacheDir, 'target/debug/logos');
export function copyLessons(source: string, target: string) {
  mkdirSync(target, { recursive: true });
  for (const entry of readdirSync(source, { withFileTypes: true })) {
    const from = join(source, entry.name),
      to = join(target, entry.name);
    if (entry.isDirectory()) copyLessons(from, to);
    else if (entry.isFile() && entry.name.endsWith('.json')) {
      if (entry.name === 'lesson.json') {
        const manifest = JSON.parse(readFileSync(from, 'utf8'));
        delete manifest.standalone;
        writeFileSync(to, JSON.stringify(manifest));
      } else copyFileSync(from, to);
    }
  }
}
type Workspace = { root: string; url: string };
export const test = base.extend<{ workspace: Workspace }>({
  workspace: async ({}, use, info) => {
    mkdirSync(join(repository, 'outputs/browser'), { recursive: true });
    const root = mkdtempSync(join(repository, 'outputs/browser/lesson-'));
    writeFileSync(join(root, '.logos-test-fixture'), 'Generated test data only.\n');
    writeFileSync(join(root, 'logos.toml'), "[workspace]\nlessons='lessons'\ndata='.logos'\n");
    copyLessons(join(repository, 'lessons'), join(root, 'lessons'));
    copyFileSync(join(repository, 'concepts.json'), join(root, 'concepts.json'));
    let output = '';
    const child = spawn(binary, ['--root', root, '--port', '0', '--no-open'], {
      cwd: root,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    const url = await new Promise<string>((resolve, reject) => {
      const timer = setTimeout(
        () => reject(new Error('Local test service did not start: ' + output)),
        15000,
      );
      child.stdout.on('data', (bytes) => {
        output += String(bytes);
        const match = output.match(/http:\/\/127\.0\.0\.1:\d+/);
        if (match) {
          clearTimeout(timer);
          resolve(match[0]);
        }
      });
      child.stderr.on('data', (bytes) => {
        output += String(bytes);
      });
      child.once('error', (error) => {
        clearTimeout(timer);
        reject(error);
      });
      child.once('exit', (code) => {
        clearTimeout(timer);
        reject(new Error(`Test service exited ${code}: ${output}`));
      });
    });
    try {
      await use({ root, url });
    } finally {
      if (info.status !== info.expectedStatus)
        await info.attach('local-service', { body: output, contentType: 'text/plain' });
      child.kill('SIGINT');
      await new Promise<void>((resolve) => {
        if (child.exitCode !== null) {
          resolve();
          return;
        }
        const timer = setTimeout(() => {
          child.kill('SIGKILL');
          resolve();
        }, 3000);
        child.once('exit', () => {
          clearTimeout(timer);
          resolve();
        });
      });
    }
  },
  baseURL: async ({ workspace }, use) => {
    await use(workspace.url);
  },
  // A fresh process per journey also supports the constrained single-process Chromium setup.
  context: async ({ workspace }, use, info) => {
    const browser = await chromium.launch({
      executablePath: process.env.LOGOS_CHROMIUM,
      args: process.env.LOGOS_CHROMIUM_SINGLE_PROCESS
        ? [
            '--no-sandbox',
            '--single-process',
            '--no-zygote',
            '--no-proxy-server',
            '--disable-gpu',
            '--disable-background-networking',
            '--disable-breakpad',
            '--disable-crash-reporter',
            '--disable-crashpad-for-testing',
            '--disable-dev-shm-usage',
          ]
        : process.env.LOGOS_CHROMIUM
          ? [
              '--no-sandbox',
              '--no-zygote',
              '--use-angle=swiftshader',
              '--enable-unsafe-swiftshader',
              '--disable-dev-shm-usage',
              '--no-proxy-server',
              '--disable-crash-reporter',
            ]
          : [],
    });
    const context = await browser.newContext({
      baseURL: workspace.url,
      viewport: info.project.use.viewport ?? { width: 1440, height: 1080 },
    });
    try {
      await use(context);
    } finally {
      await context.close();
      await browser.close();
    }
  },
});
export { expect };
