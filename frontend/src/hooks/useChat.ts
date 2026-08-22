import { useCallback, useRef, useState } from "react";
import { streamChat } from "../api";
import type { ChatMessage } from "../types";

type Conversations = Record<string, ChatMessage[]>;

/**
 * Chat state manager.
 *
 * Keeps a SEPARATE message history per persona, so switching personas preserves
 * each conversation independently (context is maintained across long chats and
 * across switches). The full history for the active persona is sent with every
 * request to keep replies context-aware.
 */
export function useChat(activePersonaId: string | null) {
  const [conversations, setConversations] = useState<Conversations>({});
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const messages = activePersonaId ? conversations[activePersonaId] ?? [] : [];

  const updatePersonaMessages = useCallback(
    (personaId: string, updater: (prev: ChatMessage[]) => ChatMessage[]) => {
      setConversations((prev) => ({
        ...prev,
        [personaId]: updater(prev[personaId] ?? []),
      }));
    },
    []
  );

  const sendMessage = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || !activePersonaId || isStreaming) return;

      setError(null);
      const personaId = activePersonaId;

      // Optimistically add the user message + an empty assistant placeholder.
      const userMessage: ChatMessage = { role: "user", content: trimmed };
      const history = [...(conversations[personaId] ?? []), userMessage];

      updatePersonaMessages(personaId, (prev) => [
        ...prev,
        userMessage,
        { role: "assistant", content: "" },
      ]);

      setIsStreaming(true);
      const controller = new AbortController();
      abortRef.current = controller;

      const appendToAssistant = (delta: string) => {
        updatePersonaMessages(personaId, (prev) => {
          const next = [...prev];
          const last = next[next.length - 1];
          if (last && last.role === "assistant") {
            next[next.length - 1] = { ...last, content: last.content + delta };
          }
          return next;
        });
      };

      await streamChat(personaId, history, {
        onDelta: appendToAssistant,
        onDone: () => {
          setIsStreaming(false);
          abortRef.current = null;
        },
        onError: (message) => {
          setError(message);
          setIsStreaming(false);
          abortRef.current = null;
          // Drop the empty assistant placeholder on failure.
          updatePersonaMessages(personaId, (prev) => {
            const next = [...prev];
            const last = next[next.length - 1];
            if (last && last.role === "assistant" && last.content === "") {
              next.pop();
            }
            return next;
          });
        },
        signal: controller.signal,
      });
    },
    [activePersonaId, conversations, isStreaming, updatePersonaMessages]
  );

  const stop = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setIsStreaming(false);
  }, []);

  const clearActive = useCallback(() => {
    if (!activePersonaId) return;
    updatePersonaMessages(activePersonaId, () => []);
    setError(null);
  }, [activePersonaId, updatePersonaMessages]);

  return { messages, isStreaming, error, sendMessage, stop, clearActive };
}
