import type { Page } from '@playwright/test';

export type Credentials = {
  username: string;
  password: string;
};

export async function login(page: Page, credentials: Credentials): Promise<void> {
  await page.getByLabel('Username').fill(credentials.username);
  await page.getByLabel('Password').fill(credentials.password);
  await page.getByRole('button', { name: 'Sign in' }).click();

  const resultsHeading = page.getByRole('heading', { name: 'Results' });
  const errorMessage = page.getByRole('alert').filter({ hasText: /\S/ });

  await resultsHeading.or(errorMessage).waitFor();

  if (await errorMessage.isVisible()) {
    throw new Error(await errorMessage.innerText());
  }
}

export type Result = {
  name: string;
  score: number;
  status: string;
};

export async function scrapeResults(page: Page): Promise<Result[]> {
  const table = page.getByRole('table', { name: 'Exam results' });
  const dataRows = table.getByRole('row').filter({ has: page.getByRole('cell') });

  const errorMessage = page.getByRole('alert').filter({ hasText: /\S/ });

  await dataRows.first().or(errorMessage).waitFor();

  if (await errorMessage.isVisible()) {
    throw new Error(await errorMessage.innerText());
  }

  const headers = await table.getByRole('columnheader').allInnerTexts();
  const nameColumn = headers.indexOf('Name');
  const scoreColumn = headers.indexOf('Score');
  const statusColumn = headers.indexOf('Status');

  const results: Result[] = [];
  for (const row of await dataRows.all()) {
    const cells = await row.getByRole('cell').allInnerTexts();
    results.push({
      name: cells[nameColumn],
      score: Number(cells[scoreColumn]),
      status: cells[statusColumn],
    });
  }
  return results;
}
