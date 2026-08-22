import { GatewayProvider } from "./gateway-provider";
import type { LLMProvider } from "./types";

/**
 * Factory for the active LLM provider. Swap the implementation here (or branch
 * on an env var) to change how the app talks to models. The rest of the app
 * depends only on the LLMProvider interface.
 */
let provider: LLMProvider | null = null;

export function getLLMProvider(): LLMProvider {
  if (!provider) {
    provider = new GatewayProvider();
  }
  return provider;
}

export type { LLMProvider } from "./types";
