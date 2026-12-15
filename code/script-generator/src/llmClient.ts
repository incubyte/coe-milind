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

const DEEPSEEK_PRICES: Record<string, { cacheHit: number; cacheMiss: number; output: number }> = {
  'deepseek-flash': { cacheHit: 0.006, cacheMiss: 0.3, output: 1.2 },
  'deepseek-v4-pro': { cacheHit: 0.044, cacheMiss: 1.32, output: 3.96 },
};

type DeepSeekUsage = OpenAI.CompletionUsage & {
  prompt_cache_hit_tokens?: number;
  prompt_cache_miss_tokens?: number;
};

export function deepSeekModel(modelName: string, apiKey = process.env.DEEPSEEK_API_KEY): Model {
  if (!apiKey) {
    throw new Error('DEEPSEEK_API_KEY is not set');
  }
  const prices = DEEPSEEK_PRICES[modelName];
  if (!prices) {
    throw new Error(`No DeepSeek prices for ${modelName}`);
  }

  const client = new OpenAI({ baseURL: 'https://api.deepseek.com', apiKey });

  return {
    async complete(prompt, requestId) {
      const response = await client.chat.completions.create({
        model: modelName,
        messages: [
          { role: 'system', content: prompt.system },
          { role: 'user', content: prompt.user },
        ],
        response_format: { type: 'json_object' },
        max_tokens: 2000,
      });

      const usage = response.usage as DeepSeekUsage | undefined;
      const hit = usage?.prompt_cache_hit_tokens ?? 0;
      const miss = usage?.prompt_cache_miss_tokens ?? 0;
      const output = usage?.completion_tokens ?? 0;
      const costUsd = (hit * prices.cacheHit + miss * prices.cacheMiss + output * prices.output) / 1_000_000;
      console.log(JSON.stringify({
        requestId,
        model: modelName,
        prompt_tokens: usage?.prompt_tokens,
        completion_tokens: output,
        cached_tokens: hit,
        cost: costUsd,
      }));

      const content = response.choices[0]?.message.content;
      if (!content?.trim()) {
        throw new Error(`${modelName} returned an empty reply`);
      }
      return { text: content, costUsd };
    },
  };
}

export function modelFromEnv(jsonSchema: ResponseFormatJSONSchema.JSONSchema): { model: Model; modelName: string } {
  if (process.env.DEEPSEEK_API_KEY) {
    const modelName = process.env.DEEPSEEK_MODEL ?? 'deepseek-flash';
    return { model: deepSeekModel(modelName), modelName };
  }
  const modelName = process.env.OPENROUTER_MODEL ?? 'anthropic/claude-haiku-5.5';
  return { model: openRouterModel(modelName, jsonSchema), modelName };
}
