import { useEffect, useState } from "react";
import { fetchPersonas } from "./api";
import { ChatWindow } from "./components/ChatWindow";
import { PersonaSwitcher } from "./components/PersonaSwitcher";
import type { PersonaSummary } from "./types";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8080";

export default function App() {
  const [personas, setPersonas] = useState<PersonaSummary[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    fetchPersonas()
      .then((list) => {
        setPersonas(list);
        setActiveId((cur) => cur ?? list[0]?.id ?? null);
      })
      .catch((err) => setLoadError(err instanceof Error ? err.message : "Failed to load"));
  }, []);

  const activePersona = personas.find((p) => p.id === activeId) ?? null;

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">◆</span>
          <span className="brand-name">Persona AI</span>
        </div>
        <PersonaSwitcher personas={personas} activeId={activeId} onSelect={setActiveId} />
        <footer className="sidebar-footer">
          <p>Chat with AI recreations of Hitesh Choudhary & Piyush Garg.</p>
        </footer>
      </aside>

      <main className="main">
        {loadError ? (
          <div className="load-error">
            <h2>Can't reach the backend</h2>
            <p>{loadError}</p>
            <p className="hint">
              Make sure the backend is running on <code>{API_BASE_URL}</code>.
            </p>
          </div>
        ) : activePersona ? (
          // No `key` here on purpose: keeping one ChatWindow instance mounted
          // lets the chat hook preserve each persona's conversation history
          // across switches (context is maintained per persona).
          <ChatWindow persona={activePersona} />
        ) : (
          <div className="loading">Loading personas…</div>
        )}
      </main>
    </div>
  );
}
