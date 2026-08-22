# Persona AI — Backend

Express + TypeScript backend that powers chat with two personas — **Hitesh
Choudhary** and **Piyush Garg** — via any OpenAI-compatible LLM gateway.

## Design

- **Provider-agnostic LLM layer.** All model calls go through the `LLMProvider`
  interface (`src/llm/types.ts`). The default `GatewayProvider` talks to any
  OpenAI-compatible gateway (OpenRouter, LiteLLM, Groq, Together, ...). Switching
  model or provider is pure configuration — no code changes.
- **Personas as system prompts.** Each persona (`src/personas/*.ts`) is distilled
  from `persona-data/<persona>/profile.md` into a rich system prompt with
  embedded few-shot examples and a distinctness guardrail so the two voices never
  blur.
- **Context management.** The persona system prompt is always re-sent first; the
  conversation history is trimmed to the last `MAX_HISTORY_MESSAGES` to stay
  within token limits while keeping recent context.

## Setup

```bash
cd backend
npm install
cp .env.example .env   # then fill in your gateway URL + API key
```

Edit `.env`:

```
GATEWAY_BASE_URL=https://openrouter.ai/api/v1
GATEWAY_API_KEY=your_api_key_here
LLM_MODEL=openai/gpt-4o-mini
```

`LLM_MODEL` is the only thing you change to switch models/providers.

## Run

```bash
npm run dev     # dev with hot reload (tsx watch)
npm run build   # compile to dist/
npm start       # run compiled build
```

Server starts on `http://localhost:8080` (configurable via `PORT`).

## API

| Method | Route              | Description                                  |
| ------ | ------------------ | -------------------------------------------- |
| GET    | `/health`          | Health check + active model                  |
| GET    | `/api/personas`    | List personas (id, name, title, samples)     |
| POST   | `/api/chat`        | Non-streaming reply                          |
| POST   | `/api/chat/stream` | Streaming reply via Server-Sent Events       |

### `POST /api/chat`

Request:

```json
{
  "personaId": "hitesh",
  "messages": [{ "role": "user", "content": "JavaScript kaise seekhun?" }]
}
```

Response:

```json
{ "reply": "हाँ जी! देखिए..." }
```

### `POST /api/chat/stream`

Same body. Responds with SSE events:

```
data: {"delta":"हाँ"}
data: {"delta":" जी"}
data: {"done":true}
```

The client sends the full message history each turn; the server prepends the
persona system prompt and trims older messages automatically.

## Environment variables

| Variable               | Default                        | Description                             |
| ---------------------- | ------------------------------ | --------------------------------------- |
| `GATEWAY_BASE_URL`     | —                              | OpenAI-compatible gateway base URL      |
| `GATEWAY_API_KEY`      | —                              | Gateway API key                         |
| `LLM_MODEL`            | `openai/gpt-4o-mini`           | Model id (swap to change provider)      |
| `LLM_TEMPERATURE`      | `0.8`                          | Sampling temperature                    |
| `LLM_MAX_TOKENS`       | `800`                          | Max output tokens                       |
| `PORT`                 | `8080`                         | Server port                             |
| `CORS_ORIGINS`         | `localhost:5173,localhost:3000`| Comma-separated allowed frontend origins|
| `MAX_HISTORY_MESSAGES` | `20`                           | History messages kept before trimming   |
