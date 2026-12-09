import { expect, type Page } from '@playwright/test';

export type Credentials = {
  username: string;
  password: string;
};

export async function login(page: Page, credentials: Credentials): Promise<void> {
  await page.getByLabel('Username').fill(credentials.username);
  await page.getByLabel('Password').fill(credentials.password);
  await page.getByRole('button', { name: 'Sign in' }).click();

  const resultsHeading = page.getByRole('heading', { name: 'Results' });
  const errorMessage = page.getByRole('alert');

  await expect(resultsHeading.or(errorMessage)).toBeVisible();

  if (await errorMessage.isVisible()) {
    throw new Error(await errorMessage.innerText());
  }
}
