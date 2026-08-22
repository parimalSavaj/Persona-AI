import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

/**
 * Environment schema. Validates and coerces all config in one place so the rest
 * of the app can rely on well-typed, present values.
 */
const envSchema = z.object({
  GATEWAY_BASE_URL: z.string().url({
    message: "GATEWAY_BASE_URL must be a valid URL (the OpenAI-compatible gateway endpoint)",
  }),
  GATEWAY_API_KEY: z.string().min(1, "GATEWAY_API_KEY is required"),

  LLM_MODEL: z.string().min(1).default("openai/gpt-4o-mini"),
  LLM_TEMPERATURE: z.coerce.number().min(0).max(2).default(0.8),
  LLM_MAX_TOKENS: z.coerce.number().int().positive().default(800),

  PORT: z.coerce.number().int().positive().default(8080),
  CORS_ORIGINS: z.string().default("http://localhost:5173,http://localhost:3000"),

  MAX_HISTORY_MESSAGES: z.coerce.number().int().positive().default(20),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const issues = parsed.error.issues
    .map((i) => `  - ${i.path.join(".")}: ${i.message}`)
    .join("\n");
  // Fail fast: a misconfigured gateway should never reach runtime silently.
  console.error(`\n[config] Invalid environment configuration:\n${issues}\n`);
  process.exit(1);
}

const raw = parsed.data;

export const env = {
  gateway: {
    baseUrl: raw.GATEWAY_BASE_URL,
    apiKey: raw.GATEWAY_API_KEY,
  },
  llm: {
    model: raw.LLM_MODEL,
    temperature: raw.LLM_TEMPERATURE,
    maxTokens: raw.LLM_MAX_TOKENS,
  },
  server: {
    port: raw.PORT,
    corsOrigins: raw.CORS_ORIGINS.split(",").map((o) => o.trim()).filter(Boolean),
  },
  context: {
    maxHistoryMessages: raw.MAX_HISTORY_MESSAGES,
  },
} as const;

export type Env = typeof env;
