// Spike: the same job as src/scraper.ts, done the fragile way on purpose.
// Ids, tag names, table position, column position and a fixed sleep.
// Not a test: it is meant to break on v2, and must not turn the suite red.
//
// Run with the fixture server up (npm run fixtures):
//   npx tsx spikes/brittle-scraper.ts v1
//   npx tsx spikes/brittle-scraper.ts v2
import { chromium } from '@playwright/test';

const version = process.argv[2];
if (!version) {
  console.error('Usage: npx tsx spikes/brittle-scraper.ts <version>   e.g. v1 or v2');
  process.exit(1);
}

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  page.setDefaultTimeout(5000);

  await page.goto(`http://localhost:4321/${version}/login.html`);

  await page.locator('#username').fill('demo');
  await page.locator('#password').fill('demo123');
  await page.locator('button[type=submit]').click();

  await page.waitForTimeout(500);

  const rows = page.locator('table').first().locator('tbody tr');
  const results = [];
  for (const row of await rows.all()) {
    results.push({
      name: await row.locator('td:nth-child(1)').innerText(),
      score: Number(await row.locator('td:nth-child(2)').innerText()),
      status: await row.locator('td:nth-child(3)').innerText(),
    });
  }

  console.log(`${version}:`, results);
} catch (error) {
  console.error(`${version} failed:`, (error as Error).message);
  process.exitCode = 1;
} finally {
  await browser.close();
}
