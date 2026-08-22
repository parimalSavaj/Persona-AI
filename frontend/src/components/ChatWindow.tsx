import { useEffect, useRef } from "react";
import { useChat } from "../hooks/useChat";
import type { PersonaSummary } from "../types";
import { ChatInput } from "./ChatInput";
import { MessageBubble } from "./MessageBubble";

function initials(name: string): string {
  return name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

interface Props {
  persona: PersonaSummary;
}

export function ChatWindow({ persona }: Props) {
  const { messages, isStreaming, error, sendMessage, stop, clearActive } = useChat(persona.id);
  const scrollRef = useRef<HTMLDivElement>(null);
  const personaInitials = initials(persona.name);

  // Auto-scroll to the newest content as it streams in.
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, isStreaming]);

  const isEmpty = messages.length === 0;

  return (
    <section className={`chat-window persona-${persona.id}`}>
      <header className="chat-header">
        <div className="chat-header-persona">
          <span className={`header-avatar persona-${persona.id}`}>{personaInitials}</span>
          <div>
            <h1>{persona.name}</h1>
            <p>{persona.title}</p>
          </div>
        </div>
        {!isEmpty && (
          <button className="clear-btn" onClick={clearActive} title="Clear conversation">
            Clear chat
          </button>
        )}
      </header>

      <div className="messages" ref={scrollRef}>
        {isEmpty ? (
          <div className="empty-state">
            <span className={`empty-avatar persona-${persona.id}`}>{personaInitials}</span>
            <h2>Chat with {persona.name}</h2>
            <p>{persona.description}</p>
            <div className="starters">
              {persona.sampleQuestions.map((q) => (
                <button key={q} className="starter-chip" onClick={() => sendMessage(q)}>
                  {q}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((m, i) => (
            <MessageBubble
              key={i}
              message={m}
              personaName={persona.name}
              personaInitials={personaInitials}
              personaId={persona.id}
              streaming={isStreaming && i === messages.length - 1}
            />
          ))
        )}
      </div>

      {error && <div className="error-banner">{error}</div>}

      <ChatInput
        disabled={isStreaming}
        isStreaming={isStreaming}
        onSend={sendMessage}
        onStop={stop}
        placeholder={`Message ${persona.name}...`}
      />
    </section>
  );
}
