export interface Persona {
  /** Stable id used in API requests, e.g. "hitesh". */
  id: string;
  /** Display name. */
  name: string;
  /** Short role/title for the UI. */
  title: string;
  /** One-line description for cards/switcher. */
  description: string;
  /** The full system prompt that defines the persona's voice and behavior. */
  systemPrompt: string;
  /** Suggested starter questions for the UI. */
  sampleQuestions: string[];
}

/** Public-facing persona metadata (system prompt excluded). */
export interface PersonaSummary {
  id: string;
  name: string;
  title: string;
  description: string;
  sampleQuestions: string[];
}
