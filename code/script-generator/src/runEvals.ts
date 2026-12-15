import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { chromium } from '@playwright/test';
import { generateScript } from './generateScript.ts';
import { generatedScriptSchema } from './generatedScriptSchema.ts';
import { modelFromEnv } from './llmClient.ts';
import { runGeneratedScript } from './runGeneratedScript.ts';
import { summariseRuns, type EvalRun } from './summariseRuns.ts';

type GoldenCase = { id: string; page: string; expectedUrl: string };

const PORT = 4322;
const goldenDir = new URL('../golden/', import.meta.url);

const cases: GoldenCase[] = JSON.parse(await readFile(new URL('cases.json', goldenDir), 'utf8'));

const server = createServer(async (request, response) => {
  try {
    const file = await readFile(new URL(`.${request.url}`, goldenDir));
    response.writeHead(200, { 'Content-Type': 'text/html' }).end(file);
  } catch {
    response.writeHead(404).end();
  }
});
await new Promise<void>((resolve) => server.listen(PORT, resolve));

const browser = await chromium.launch();
const { model, modelName } = modelFromEnv(generatedScriptSchema);
const runs: EvalRun[] = [];

for (const goldenCase of cases) {
  const requestId = randomUUID();
  const start = performance.now();
  let passed = false;
  let costUsd = 0;
  let error: string | undefined;
  let script: string | undefined;

  try {
    const url = `http://localhost:${PORT}/${goldenCase.page}`;
    const html = await readFile(new URL(goldenCase.page, goldenDir), 'utf8');
    const generation = await generateScript({ url, html }, model, requestId);
    costUsd = generation.costUsd;
    script = generation.generated.script;

    const page = await browser.newPage();
    page.setDefaultTimeout(5000);
    try {
      const result = await runGeneratedScript(generation.generated, page);
      if (!result.passed) {
        error = result.error;
      } else if (!page.url().endsWith(goldenCase.expectedUrl)) {
        error = `Ended on ${page.url()}, expected ${goldenCase.expectedUrl}`;
      } else if (!(await page.getByRole('heading', { name: 'Eligibility check' }).isVisible())) {
        error = 'Eligibility check heading is not visible';
      } else {
        passed = true;
      }
    } finally {
      await page.close();
    }
  } catch (caught) {
    error = caught instanceof Error ? caught.message : String(caught);
  }

  const run: EvalRun = { caseId: goldenCase.id, requestId, passed, costUsd, timeMs: Math.round(performance.now() - start) };
  runs.push(run);
  console.log(JSON.stringify({ requestId, caseId: goldenCase.id, model: modelName, passed, costUsd, timeMs: run.timeMs, error, script }));
}

console.log(JSON.stringify(summariseRuns(runs)));

await browser.close();
server.close();
