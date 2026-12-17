import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import type { SQSEvent, SQSRecord } from 'aws-lambda';
import { chromium } from '@playwright/test';
import { generateScript } from './generateScript.ts';
import { createHandler, type GenerateScript, type RunResult } from './handler.ts';
import { deepSeekModel } from './llmClient.ts';

// Sends each golden page through the capstone handler as a queue message.
// No script is stored, so every request asks the real model for one.

type GoldenCase = { id: string; page: string };

const MODEL = process.env.DEEPSEEK_MODEL ?? 'deepseek-flash';
const MIN_SUCCESS_RATE = Number(process.env.MIN_SUCCESS_RATE ?? '0.4');
const goldenDir = new URL('../golden/', import.meta.url);
const cases: GoldenCase[] = JSON.parse(await readFile(new URL('cases.json', goldenDir), 'utf8'));

const portal = createServer(async (request, response) => {
  try {
    const file = await readFile(new URL(`.${request.url}`, goldenDir));
    response.writeHead(200, { 'Content-Type': 'text/html' }).end(file);
  } catch {
    response.writeHead(404).end();
  }
});
await new Promise<void>((resolve) => portal.listen(0, resolve));
const portalUrl = `http://localhost:${(portal.address() as AddressInfo).port}`;

const browser = await chromium.launch();
// A wrong locator should fail fast, not wait 30s.
const context = await browser.newContext();
context.setDefaultTimeout(5000);

const model = deepSeekModel(MODEL);
// Counts the cost even when the script fails afterwards and no result is saved.
const costs = new Map<string, number>();
const generate: GenerateScript = async (savedPage, requestId) => {
  const { generated, costUsd } = await generateScript(savedPage, model, requestId);
  costs.set(requestId, costUsd);
  return { script: generated.script, costUsd };
};

const resultStore = new Map<string, RunResult>();
const handler = createHandler({ scriptStore: new Map(), resultStore, browser: context, generateScript: generate });

let passedCount = 0;
for (const goldenCase of cases) {
  const requestId = randomUUID();
  const body = { requestId, portalId: goldenCase.id, url: `${portalUrl}/${goldenCase.page}` };
  const start = performance.now();

  const { batchItemFailures } = await handler({ Records: [{ messageId: requestId, body: JSON.stringify(body) } as SQSRecord] } as SQSEvent);

  const passed = resultStore.get(requestId)?.passed === true;
  if (passed) passedCount++;
  console.log(JSON.stringify({
    requestId,
    caseId: goldenCase.id,
    passed,
    sentForRetry: batchItemFailures.length > 0,
    costUsd: costs.get(requestId) ?? 0,
    timeMs: Math.round(performance.now() - start),
  }));
}

const totalCostUsd = [...costs.values()].reduce((sum, cost) => sum + cost, 0);
const successRate = passedCount / cases.length;
console.log(JSON.stringify({
  model: MODEL,
  requests: cases.length,
  successRate,
  costPerRequestUsd: totalCostUsd / cases.length,
  totalCostUsd,
  minSuccessRate: MIN_SUCCESS_RATE,
}));

await browser.close();
portal.close();

if (successRate < MIN_SUCCESS_RATE) {
  console.error(`Success rate ${successRate} is below ${MIN_SUCCESS_RATE}`);
  process.exitCode = 1;
}
