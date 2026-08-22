export interface PersonaSummary {
  id: string;
  name: string;
  title: string;
  description: string;
  sampleQuestions: string[];
}

export type Role = "user" | "assistant";

export interface ChatMessage {
  role: Role;
  content: string;
}
