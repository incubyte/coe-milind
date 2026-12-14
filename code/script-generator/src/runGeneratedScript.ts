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
  try {
    await run(page);
  } catch (error) {
    return { passed: false, error: error instanceof Error ? error.message : String(error) };
  }
  return { passed: true };
}
