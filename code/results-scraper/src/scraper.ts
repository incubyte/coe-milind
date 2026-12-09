import type { Page } from '@playwright/test';

export type Credentials = {
  username: string;
  password: string;
};

export async function login(_page: Page, _credentials: Credentials): Promise<void> {}
