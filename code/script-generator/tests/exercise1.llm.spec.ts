import { readFile } from 'node:fs/promises';
import { test } from '@playwright/test';
import { generateScript } from '../src/generateScript';
import { generatedScriptSchema } from '../src/generatedScriptSchema';
import { openRouterModel } from '../src/llmClient';
import { runGeneratedScript } from '../src/runGeneratedScript';

// Calls the real model, so it only runs through `npm run test:llm`, which loads .env.
test.skip(!process.env.OPENROUTER_API_KEY, 'OPENROUTER_API_KEY is not set');

const modelName = process.env.OPENROUTER_MODEL ?? 'anthropic/claude-haiku-5.5';

for (const fixture of ['v1/login.html', 'v2/login.html']) {
  test(`runs a generated script against ${fixture}`, async ({ page }) => {
    test.setTimeout(120_000);

    const html = await readFile(new URL(`../../results-scraper/fixtures/${fixture}`, import.meta.url), 'utf8');
    const { generated } = await generateScript(
      { url: `http://localhost:4321/${fixture}`, html },
      openRouterModel(modelName, generatedScriptSchema),
      crypto.randomUUID(),
    );

    // A generated script with a wrong locator should fail fast, not wait 30s.
    page.setDefaultTimeout(5000);
    const result = await runGeneratedScript(generated, page);

    console.log(JSON.stringify({ fixture, model: modelName, result, generated }, null, 2));
  });
}
