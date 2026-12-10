import { test, expect } from '@playwright/test';
import { login, scrapeResults } from '../src/scraper';

for (const version of ['v1', 'v2']) {
  test.describe(version, () => {
    test('logs in with valid details and lands on the results page', async ({ page }) => {
      await page.goto(`/${version}/login.html`);

      await login(page, { username: 'demo', password: 'demo123' });

      await expect(page.getByRole('heading', { name: 'Results' })).toBeVisible();
    });

    test('throws when the password is wrong', async ({ page }) => {
      await page.goto(`/${version}/login.html`);

      await expect(login(page, { username: 'demo', password: 'wrong' }))
        .rejects.toThrow('Invalid username or password');
    });

    test('scrapes every row of the results table', async ({ page }) => {
      await page.goto(`/${version}/login.html`);
      await login(page, { username: 'demo', password: 'demo123' });

      const results = await scrapeResults(page);

      expect(results).toEqual([
        { name: 'Asha', score: 82, status: 'Pass' },
        { name: 'Ben',  score: 45, status: 'Fail' },
        { name: 'Chen', score: 91, status: 'Pass' },
        { name: 'Dana', score: 38, status: 'Fail' },
      ]);
    });
  });
}

test('throws when the v2 results fail to load', async ({ page }) => {
  await page.route('**/v2/results.json', route => route.fulfill({ status: 500 }));

  await page.goto('/v2/login.html');
  await login(page, { username: 'demo', password: 'demo123' });

  await expect(scrapeResults(page)).rejects.toThrow('Could not load results');
});
