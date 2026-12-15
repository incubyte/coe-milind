import OpenAI from 'openai';
import type { ResponseFormatJSONSchema } from 'openai/resources/shared';
import type { Model } from './generateScript';

export function openRouterModel(
  modelName: string,
  jsonSchema: ResponseFormatJSONSchema.JSONSchema,
  apiKey = process.env.OPENROUTER_API_KEY,
): Model {
  if (!apiKey) {
    throw new Error('OPENROUTER_API_KEY is not set');
  }

  const client = new OpenAI({
    baseURL: 'https://openrouter.ai/api/v1',
    apiKey,
  });

  return {
    async complete(prompt, requestId) {
      // Anthropic models only cache what is marked; cache_control isn't in the OpenAI types.
      const systemPart = modelName.startsWith('anthropic/')
        ? { type: 'text' as const, text: prompt.system, cache_control: { type: 'ephemeral' } }
        : { type: 'text' as const, text: prompt.system };

      const response = await client.chat.completions.create({
        model: modelName,
        messages: [
          { role: 'system', content: [systemPart] },
          { role: 'user', content: prompt.user },
        ],
        response_format: { type: 'json_schema', json_schema: jsonSchema },
        max_tokens: 2000,
      });

      // OpenRouter also reports the billed cost in usage, as a check on our own sum.
      const usage = response.usage as (OpenAI.CompletionUsage & { cost?: number }) | undefined;
      console.log(JSON.stringify({
        requestId,
        model: modelName,
        prompt_tokens: usage?.prompt_tokens,
        completion_tokens: usage?.completion_tokens,
        cached_tokens: usage?.prompt_tokens_details?.cached_tokens,
        openrouter_cost: usage?.cost,
      }));

      const content = response.choices[0]?.message.content;
      if (!content) {
        throw new Error(`${modelName} returned an empty reply`);
      }
      return { text: content, costUsd: usage?.cost ?? 0 };
    },
  };
}
