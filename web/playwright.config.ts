import { defineConfig } from '@playwright/test';
const systemChromium = process.env.LOGOS_CHROMIUM;
export default defineConfig({
  testDir: './e2e',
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
  webServer: {
    command: 'node scripts/e2e-server.mjs',
    url: 'http://127.0.0.1:43122/api/catalog',
    reuseExistingServer: false,
    timeout: 30_000,
  },
});
