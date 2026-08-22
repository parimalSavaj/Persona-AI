import { z } from "zod";

export const chatRequestSchema = z.object({
  personaId: z.string().min(1, "personaId is required"),
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().min(1).max(8000),
      })
    )
    .min(1, "messages must contain at least one message")
    .max(100, "too many messages"),
});

export type ChatRequestBody = z.infer<typeof chatRequestSchema>;
