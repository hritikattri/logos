import { defineConfig } from '@playwright/test';
const systemChromium = process.env.LOGOS_CHROMIUM;
export default defineConfig({
  testDir: './e2e',
  testIgnore: process.env.CI ? ['**/editorial.spec.ts', '**/content-preview.spec.ts'] : [],
  fullyParallel: false,
  workers: 1,
  timeout: 240_000,
  reporter: 'list',
  use: {
    actionTimeout: 15_000,
    baseURL: 'http://127.0.0.1:43122',
    viewport: { width: 1440, height: 1080 },
    trace: 'retain-on-failure',
    launchOptions: {
      executablePath: systemChromium,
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
        : [],
    },
  },
});
