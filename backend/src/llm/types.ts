export type ChatRole = "system" | "user" | "assistant";

export interface ChatMessage {
  role: ChatRole;
  content: string;
}

export interface ChatOptions {
  model?: string;
  temperature?: number;
  maxTokens?: number;
  signal?: AbortSignal;
}

/**
 * Provider-agnostic LLM contract. Anything that can satisfy this interface can
 * back the app. The default implementation talks to an OpenAI-compatible
 * gateway, but you could add a native Anthropic/Gemini provider without
 * touching the rest of the code.
 */
export interface LLMProvider {
  /** Single-shot completion, returns the full text. */
  chat(messages: ChatMessage[], options?: ChatOptions): Promise<string>;

  /** Streaming completion, yields text chunks as they arrive. */
  chatStream(messages: ChatMessage[], options?: ChatOptions): AsyncIterable<string>;
}
