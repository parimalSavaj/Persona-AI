import { Markdown } from "./Markdown";
import type { ChatMessage } from "../types";

interface Props {
  message: ChatMessage;
  personaName: string;
  personaInitials: string;
  personaId: string;
  streaming?: boolean;
}

export function MessageBubble({
  message,
  personaName,
  personaInitials,
  personaId,
  streaming,
}: Props) {
  const isUser = message.role === "user";

  return (
    <div className={`message-row ${isUser ? "user" : "assistant"}`}>
      {!isUser && (
        <span className={`bubble-avatar persona-${personaId}`}>{personaInitials}</span>
      )}
      <div className="bubble">
        {!isUser && <span className="bubble-author">{personaName}</span>}
        {isUser ? (
          <p className="bubble-text">{message.content}</p>
        ) : (
          <>
            <Markdown content={message.content} />
            {streaming && message.content === "" && (
              <span className="typing">
                <span></span>
                <span></span>
                <span></span>
              </span>
            )}
          </>
        )}
      </div>
    </div>
  );
}
