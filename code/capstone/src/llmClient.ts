import OpenAI from 'openai';
import type { Model } from './generateScript';

// Copied from Day 8's script-generator, DeepSeek only.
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
    async complete(prompt) {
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

      const content = response.choices[0]?.message.content;
      if (!content?.trim()) {
        throw new Error(`${modelName} returned an empty reply`);
      }
      return { text: content, costUsd };
    },
  };
}
