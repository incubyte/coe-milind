import type { Page } from '@playwright/test';
import type { GeneratedScript } from './generateScript';

export type RunResult = { passed: true } | { passed: false; error: string };

type ScriptFunction = (page: Page) => Promise<void>;

const AsyncFunction = Object.getPrototypeOf(async () => {}).constructor as new (
  ...args: string[]
) => ScriptFunction;

export async function runGeneratedScript(generated: GeneratedScript, page: Page): Promise<RunResult> {
  const run = new AsyncFunction('page', generated.script);

  await page.goto(generated.targetUrl);
  await run(page);
  return { passed: true };
}
