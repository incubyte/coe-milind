import { test, expect } from '@playwright/test';
import { login } from '../src/scraper';

test('logs in with valid details and lands on the results page', async ({ page }) => {
  await page.goto('/v1/login.html');

  await login(page, { username: 'demo', password: 'demo123' });

  await expect(page.getByRole('heading', { name: 'Results' })).toBeVisible();
});

test('throws when the password is wrong', async ({ page }) => {
  await page.goto('/v1/login.html');

  await expect(login(page, { username: 'demo', password: 'wrong' }))
    .rejects.toThrow('Invalid username or password');
});
