import { describe, expect, it } from 'vitest';
import { generateScript, type Model, type Prompt, type SavedPage } from './generateScript';

const savedPage: SavedPage = {
  url: 'http://localhost:4321/v1/login.html',
  html: '<form><label for="username">Username</label><input id="username"></form>',
};

function fakeModel(reply: string, costUsd = 0) {
  const prompts: Prompt[] = [];
  const requestIds: string[] = [];
  const model: Model = {
    async complete(prompt, requestId) {
      prompts.push(prompt);
      requestIds.push(requestId);
      return { text: reply, costUsd };
    },
  };
  return { model, prompts, requestIds };
}

const requestId = 'req-test-1';

describe('generateScript', () => {
  it('passes the request ID to the model and returns the cost it reports', async () => {
    const { model, requestIds } = fakeModel(JSON.stringify({
      script: 'await page.goto(url);',
      targetUrl: savedPage.url,
      locators: [],
    }), 0.0012);

    const result = await generateScript(savedPage, model, requestId);

    expect(requestIds).toEqual([requestId]);
    expect(result.costUsd).toBe(0.0012);
  });

  it('sends the fixed instructions as the system message and the saved page as the user message', async () => {
    const { model, prompts } = fakeModel(JSON.stringify({
      script: 'await page.goto(url);',
      targetUrl: savedPage.url,
      locators: [],
    }));

    await generateScript(savedPage, model, requestId);

    expect(prompts).toHaveLength(1);
    expect(prompts[0].system).toContain('Write a Playwright script');
    expect(prompts[0].system).not.toContain(savedPage.url);
    expect(prompts[0].system).not.toContain(savedPage.html);
    expect(prompts[0].user).toContain(savedPage.url);
    expect(prompts[0].user).toContain(savedPage.html);
  });

  it('returns the script, target url and locators from the model reply', async () => {
    const generated = {
      script: "await page.getByLabel('Username').fill('demo');",
      targetUrl: savedPage.url,
      locators: ["getByLabel('Username')"],
    };
    const { model } = fakeModel(JSON.stringify(generated));

    const result = await generateScript(savedPage, model, requestId);

    expect(result.generated).toEqual(generated);
  });

  it('rejects a reply that is not valid JSON', async () => {
    const { model } = fakeModel('Here is your script: await page.goto(url);');

    await expect(generateScript(savedPage, model, requestId))
      .rejects.toThrow('Model reply is not valid JSON');
  });

  it.each(['null', '[]', '"a script"'])('rejects a reply that is not an object: %s', async (reply) => {
    const { model } = fakeModel(reply);

    await expect(generateScript(savedPage, model, requestId))
      .rejects.toThrow('Model reply is not a JSON object');
  });

  it.each(['script', 'targetUrl', 'locators'])('rejects a reply without %s', async (field) => {
    const generated: Record<string, unknown> = {
      script: 'await page.goto(url);',
      targetUrl: savedPage.url,
      locators: [],
    };
    delete generated[field];
    const { model } = fakeModel(JSON.stringify(generated));

    await expect(generateScript(savedPage, model, requestId))
      .rejects.toThrow(`Model reply is missing ${field}`);
  });

  it.each([
    { field: 'script', value: 123, error: 'Model reply has a script that is not a string' },
    { field: 'targetUrl', value: 123, error: 'Model reply has a targetUrl that is not a string' },
    { field: 'locators', value: 'x', error: 'Model reply has locators that are not a list' },
  ])('rejects a reply where $field is $value', async ({ field, value, error }) => {
    const generated: Record<string, unknown> = {
      script: 'await page.goto(url);',
      targetUrl: savedPage.url,
      locators: [],
      [field]: value,
    };
    const { model } = fakeModel(JSON.stringify(generated));

    await expect(generateScript(savedPage, model, requestId))
      .rejects.toThrow(error);
  });
});
