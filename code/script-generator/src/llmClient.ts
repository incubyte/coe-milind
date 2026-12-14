import OpenAI from 'openai';
import type { Model } from './generateScript';

export function openRouterModel(modelName: string, apiKey = process.env.OPENROUTER_API_KEY): Model {
  if (!apiKey) {
    throw new Error('OPENROUTER_API_KEY is not set');
  }

  const client = new OpenAI({
    baseURL: 'https://openrouter.ai/api/v1',
    apiKey,
  });

  return {
    async complete(prompt) {
      const response = await client.chat.completions.create({
        model: modelName,
        messages: [{ role: 'user', content: prompt }],
        response_format: { type: 'json_object' },
        max_tokens: 2000,
      });

      const content = response.choices[0]?.message.content;
      if (!content) {
        throw new Error(`${modelName} returned an empty reply`);
      }
      return content;
    },
  };
}
