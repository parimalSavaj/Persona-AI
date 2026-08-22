import type { PersonaSummary } from "../types";

function initials(name: string): string {
  return name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

interface Props {
  personas: PersonaSummary[];
  activeId: string | null;
  onSelect: (id: string) => void;
}

/** Persona switcher — one click to switch, active persona clearly highlighted. */
export function PersonaSwitcher({ personas, activeId, onSelect }: Props) {
  return (
    <div className="persona-switcher">
      <h2 className="switcher-heading">Choose a persona</h2>
      <div className="persona-list">
        {personas.map((p) => (
          <button
            key={p.id}
            className={`persona-card persona-${p.id} ${
              p.id === activeId ? "active" : ""
            }`}
            onClick={() => onSelect(p.id)}
            aria-pressed={p.id === activeId}
          >
            <span className="persona-avatar">{initials(p.name)}</span>
            <span className="persona-meta">
              <span className="persona-name">{p.name}</span>
              <span className="persona-title">{p.title}</span>
              <span className="persona-desc">{p.description}</span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
