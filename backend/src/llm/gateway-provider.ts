import OpenAI from "openai";
import { env } from "../config/env";
import { stripThinking, ThinkingStreamFilter } from "./sanitize";
import type { ChatMessage, ChatOptions, LLMProvider } from "./types";

/**
 * LLMProvider implementation backed by any OpenAI-compatible gateway.
 *
 * Switching model/provider is purely configuration:
 *   - GATEWAY_BASE_URL points at the gateway (OpenRouter, LiteLLM, Groq, ...)
 *   - GATEWAY_API_KEY authenticates
 *   - LLM_MODEL selects the model
 *
 * No code changes are needed to swap the underlying LLM.
 */
export class GatewayProvider implements LLMProvider {
  private client: OpenAI;

  constructor() {
    this.client = new OpenAI({
      baseURL: env.gateway.baseUrl,
      apiKey: env.gateway.apiKey,
    });
  }

  private resolve(options?: ChatOptions) {
    return {
      model: options?.model ?? env.llm.model,
      temperature: options?.temperature ?? env.llm.temperature,
      max_tokens: options?.maxTokens ?? env.llm.maxTokens,
    };
  }

  async chat(messages: ChatMessage[], options?: ChatOptions): Promise<string> {
    const { model, temperature, max_tokens } = this.resolve(options);

    const completion = await this.client.chat.completions.create(
      {
        model,
        temperature,
        max_tokens,
        messages,
      },
      { signal: options?.signal }
    );

    const content = completion.choices[0]?.message?.content ?? "";
    return stripThinking(content).trim();
  }

  async *chatStream(
    messages: ChatMessage[],
    options?: ChatOptions
  ): AsyncIterable<string> {
    const { model, temperature, max_tokens } = this.resolve(options);

    const stream = await this.client.chat.completions.create(
      {
        model,
        temperature,
        max_tokens,
        messages,
        stream: true,
      },
      { signal: options?.signal }
    );

    const filter = new ThinkingStreamFilter();
    for await (const chunk of stream) {
      const delta = chunk.choices[0]?.delta?.content;
      if (!delta) continue;
      const clean = filter.push(delta);
      if (clean) yield clean;
    }
    const tail = filter.flush();
    if (tail) yield tail;
  }
}
