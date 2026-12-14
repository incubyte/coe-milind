export const generatedScriptSchema = {
  name: 'generated_script',
  strict: true,
  schema: {
    type: 'object',
    properties: {
      script: {
        type: 'string',
        description: 'The body of an async function that receives a Playwright page, as TypeScript',
      },
      targetUrl: {
        type: 'string',
        description: 'The URL the script should open',
      },
      locators: {
        type: 'array',
        items: { type: 'string' },
        description: "Each Playwright locator the script uses, such as getByLabel('Username')",
      },
    },
    required: ['script', 'targetUrl', 'locators'],
    additionalProperties: false,
  },
};
