import { readFile } from 'node:fs/promises';
import { generateScript } from './generateScript.ts';
import { openRouterModel } from './llmClient.ts';
import { generatedScriptSchema } from './generatedScriptSchema.ts';

const fixture = new URL('../../results-scraper/fixtures/v1/login.html', import.meta.url);
const html = await readFile(fixture, 'utf8');

const model = openRouterModel(process.env.OPENROUTER_MODEL ?? 'anthropic/claude-haiku-5.5', generatedScriptSchema);
const { generated } = await generateScript(
  { url: 'http://localhost:4321/v1/login.html', html },
  model,
  crypto.randomUUID(),
);

console.log(JSON.stringify(generated, null, 2));
