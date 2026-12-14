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
