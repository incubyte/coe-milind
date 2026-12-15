export type SavedPage = { url: string; html: string };

// The system part never changes between pages, so a model client can cache it.
export type Prompt = { system: string; user: string };

export type Completion = { text: string; costUsd: number };

export type Model = {
  complete(prompt: Prompt, requestId: string): Promise<Completion>;
};

export type GeneratedScript = { script: string; targetUrl: string; locators: string[] };

export type Generation = { generated: GeneratedScript; costUsd: number };

export async function generateScript(
  savedPage: SavedPage, model: Model, requestId: string,
): Promise<Generation> {
  const reply = await model.complete(buildPrompt(savedPage), requestId);
  return { generated: parseReply(reply.text), costUsd: reply.costUsd };
}

function parseReply(reply: string): GeneratedScript {
  let parsed: unknown;
  try {
    parsed = JSON.parse(reply);
  } catch {
    throw new Error(`Model reply is not valid JSON: ${reply}`);
  }

  if (parsed === null || Array.isArray(parsed) || typeof parsed !== 'object') {
    throw new Error('Model reply is not a JSON object');
  }
  const fields = parsed as Record<string, unknown>;

  for (const field of ['script', 'targetUrl', 'locators']) {
    if (fields[field] === undefined) {
      throw new Error(`Model reply is missing ${field}`);
    }
  }

  for (const field of ['script', 'targetUrl']) {
    if (typeof fields[field] !== 'string') {
      throw new Error(`Model reply has a ${field} that is not a string`);
    }
  }
  if (!Array.isArray(fields.locators)) {
    throw new Error('Model reply has locators that are not a list');
  }
  return fields as GeneratedScript;
}

const INSTRUCTIONS = `Write a Playwright script for the saved page the user sends.

Reply with only a JSON object, no other text, in this shape:
{
  "script": "the body of an async function that receives a Playwright page, as TypeScript",
  "targetUrl": "the URL the script should open",
  "locators": ["each Playwright locator the script uses, such as getByLabel('Username')"]
}

Prefer role and label locators over CSS selectors.`;

function buildPrompt(savedPage: SavedPage): Prompt {
  return {
    system: INSTRUCTIONS,
    user: `Page URL: ${savedPage.url}

Page HTML:
${savedPage.html}`,
  };
}
