import { test, expect } from '@playwright/test';
import type { GeneratedScript } from '../src/generateScript';
import { runGeneratedScript } from '../src/runGeneratedScript';

test('passes a hand-written script that logs in on the v1 login page', async ({ page }) => {
  const generated: GeneratedScript = {
    script: [
      "await page.getByLabel('Username').fill('demo');",
      "await page.getByLabel('Password').fill('demo123');",
      "await page.getByRole('button', { name: 'Sign in' }).click();",
      "await page.waitForURL('**/results.html');",
    ].join('\n'),
    targetUrl: 'http://localhost:4321/v1/login.html',
    locators: ["getByLabel('Username')", "getByLabel('Password')", "getByRole('button', { name: 'Sign in' })"],
  };

  const result = await runGeneratedScript(generated, page);

  expect(result).toEqual({ passed: true });
  await expect(page.getByRole('heading', { name: 'Results' })).toBeVisible();
});

test('fails a script that uses a locator that is not on the page', async ({ page }) => {
  // A missing element would otherwise wait for Playwright's 30s default.
  page.setDefaultTimeout(1000);
  const generated: GeneratedScript = {
    script: "await page.getByLabel('Email').fill('demo@example.com');",
    targetUrl: 'http://localhost:4321/v1/login.html',
    locators: ["getByLabel('Email')"],
  };

  const result = await runGeneratedScript(generated, page);

  expect(result).toEqual({
    passed: false,
    error: expect.stringContaining("getByLabel('Email')"),
  });
});
