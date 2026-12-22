import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  forbidOnly: !!process.env.CI,
  retries: 0, // the tests are deterministic: a second attempt could only hide a problem
  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    ['junit', { outputFile: 'test-results/junit.xml' }],
    ['./reporters/summary-reporter.ts', { outputFile: 'test-results/summary.md' }],
  ],
});
