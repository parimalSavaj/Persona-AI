import { hitesh } from "./hitesh";
import { piyush } from "./piyush";
import type { Persona, PersonaSummary } from "./types";

/** Registry of all available personas, keyed by id. */
const registry: Record<string, Persona> = {
  [hitesh.id]: hitesh,
  [piyush.id]: piyush,
};

export function getPersona(id: string): Persona | undefined {
  return registry[id];
}

export function listPersonas(): PersonaSummary[] {
  return Object.values(registry).map(({ systemPrompt, ...summary }) => summary);
}

export function isValidPersonaId(id: string): boolean {
  return id in registry;
}

export type { Persona, PersonaSummary } from "./types";
