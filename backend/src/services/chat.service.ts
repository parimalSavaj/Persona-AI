import { env } from "../config/env";
import { getLLMProvider } from "../llm";
import type { ChatMessage } from "../llm/types";
import { getPersona } from "../personas";

export interface IncomingMessage {
  role: "user" | "assistant";
  content: string;
}

export interface ChatRequest {
  personaId: string;
  messages: IncomingMessage[];
  signal?: AbortSignal;
}

/**
 * Context management:
 *  - The persona system prompt is ALWAYS re-sent as the first message.
 *  - Conversation history is trimmed to the last N messages to stay within
 *    token limits while preserving recent, relevant context.
 *  - Trimming keeps the most recent messages (the tail), which matter most for
 *    coherence in an ongoing chat.
 */
function buildMessages(personaSystemPrompt: string, history: IncomingMessage[]): ChatMessage[] {
  const maxHistory = env.context.maxHistoryMessages;
  const trimmed = history.length > maxHistory ? history.slice(-maxHistory) : history;

  return [
    { role: "system", content: personaSystemPrompt },
    ...trimmed.map((m) => ({ role: m.role, content: m.content })),
  ];
}

export class PersonaNotFoundError extends Error {
  constructor(personaId: string) {
    super(`Unknown persona: "${personaId}"`);
    this.name = "PersonaNotFoundError";
  }
}

/** Non-streaming reply. */
export async function generateReply(req: ChatRequest): Promise<string> {
  const persona = getPersona(req.personaId);
  if (!persona) throw new PersonaNotFoundError(req.personaId);

  const messages = buildMessages(persona.systemPrompt, req.messages);
  return getLLMProvider().chat(messages, { signal: req.signal });
}

/** Streaming reply, yields text chunks. */
export async function* generateReplyStream(req: ChatRequest): AsyncIterable<string> {
  const persona = getPersona(req.personaId);
  if (!persona) throw new PersonaNotFoundError(req.personaId);

  const messages = buildMessages(persona.systemPrompt, req.messages);
  yield* getLLMProvider().chatStream(messages, { signal: req.signal });
}
