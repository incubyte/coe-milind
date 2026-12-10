import { test, expect } from '@playwright/test';
import { login, scrapeResults } from '../src/scraper';

test('scrapes the results from a recorded HAR', async ({ page }) => {
  await page.routeFromHAR('hars/v2.har', {
    url: '**/v2/**',
    update: !!process.env.UPDATE_HAR,
    updateContent: 'embed',
    notFound: 'abort',
  });

  await page.goto('/v2/login.html');
  await login(page, { username: 'demo', password: 'demo123' });

  const results = await scrapeResults(page);

  expect(results).toEqual([
    { name: 'Asha', score: 82, status: 'Pass' },
    { name: 'Ben',  score: 45, status: 'Fail' },
    { name: 'Chen', score: 91, status: 'Pass' },
    { name: 'Dana', score: 38, status: 'Fail' },
  ]);
});
