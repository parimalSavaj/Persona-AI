import type { ChatMessage, PersonaSummary } from "./types";

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8080";

/** Fetch the list of available personas for the switcher. */
export async function fetchPersonas(): Promise<PersonaSummary[]> {
  const res = await fetch(`${BASE_URL}/api/personas`);
  if (!res.ok) throw new Error(`Failed to load personas (${res.status})`);
  const data = await res.json();
  return data.personas as PersonaSummary[];
}

export interface StreamHandlers {
  onDelta: (text: string) => void;
  onDone: () => void;
  onError: (message: string) => void;
  signal?: AbortSignal;
}

/**
 * Stream a chat reply via Server-Sent Events. The full conversation history is
 * sent every turn so the backend can keep the reply context-aware.
 */
export async function streamChat(
  personaId: string,
  messages: ChatMessage[],
  handlers: StreamHandlers
): Promise<void> {
  const { onDelta, onDone, onError, signal } = handlers;

  let res: Response;
  try {
    res = await fetch(`${BASE_URL}/api/chat/stream`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ personaId, messages }),
      signal,
    });
  } catch (err) {
    onError(err instanceof Error ? err.message : "Network error");
    return;
  }

  if (!res.ok || !res.body) {
    onError(`Request failed (${res.status})`);
    return;
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? ""; // keep the incomplete trailing line

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed.startsWith("data:")) continue;

        const raw = trimmed.slice(5).trim();
        if (!raw) continue;

        const payload = JSON.parse(raw) as {
          delta?: string;
          done?: boolean;
          error?: string;
        };

        if (payload.error) {
          onError(payload.error);
          return;
        }
        if (payload.delta) onDelta(payload.delta);
        if (payload.done) {
          onDone();
          return;
        }
      }
    }
    onDone();
  } catch (err) {
    if (signal?.aborted) return; // user navigated / cancelled — not an error
    onError(err instanceof Error ? err.message : "Stream error");
  }
}
