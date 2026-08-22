# Persona AI

An AI-powered chat website that simulates one-on-one conversations with two
well-known Indian coding educators — **Hitesh Choudhary** and **Piyush Garg**.
Each persona responds in its own voice, vocabulary, and teaching style, powered
by an LLM behind carefully engineered persona prompts.

You can switch between the two personas at any time, and each conversation is
kept separate so context is preserved across long chats and across switches.

## Repository layout

```
Persona AI/
├─ backend/         Express + TypeScript API (LLM integration, personas, streaming)
├─ frontend/        React + Vite + TypeScript chat UI
├─ persona-data/    Source material + curated persona profiles
│  ├─ hitesh-choudhary/   raw evidence + curated profile.md
│  ├─ piyush-garg/        raw evidence + curated profile.md
│  └─ _template/          blank template for adding a persona
├─ SAMPLE_CONVERSATIONS.md   Example chats demonstrating both personas
└─ README.md        You are here
```

## How the persona data was collected and prepared

Publicly available material — YouTube videos, website bios, and social posts —
was gathered into a two-layer structure under `persona-data/`:

- **`raw/`** holds the unfiltered evidence for each person (YouTube transcripts,
  tweets, website content). This is the source of truth.
- **`profile.md`** is a hand-curated distillation of that raw material into seven
  sections: identity facts, tone & voice, signature phrases, teaching approach,
  opinions & values, a Sample Q&A set, and guardrails.

Each `profile.md` is then turned into that persona's system prompt in the
backend. Every trait in a profile is backed by material in its `raw/` folder,
so the personas stay grounded in real content rather than invented behavior.

## Prompt engineering strategy

Each persona is defined as a structured system prompt (`backend/src/personas/`):

- **Identity + voice + signature phrases** so vocabulary and tone match the person.
- **Verbatim few-shot Q&A** taken from real content — the strongest lever for
  authenticity.
- **Romanized Hinglish enforcement** so replies read the way Indian developers
  actually type Hindi in chat, never in Devanagari script.
- **Strict chat-length and formatting rules** so replies feel like a real DM
  rather than an essay.
- **Distinctness guardrails** — Hitesh is the calm "chai aur code" mentor, Piyush
  is the high-energy, English-forward, opinionated builder. Explicit "you are X,
  NOT Y" rules keep the two Hinglish educators from blurring together.

## Context management approach

- The persona system prompt is re-sent as the first message on every request.
- The frontend sends the full conversation history each turn; the backend
  tail-trims it to the last `MAX_HISTORY_MESSAGES` (default 20) to stay within
  token limits while keeping the most recent, relevant context.
- The frontend keeps a **separate history per persona**, so switching personas
  preserves each conversation independently.

## Tech stack

- **Backend:** Node.js, Express, TypeScript. Provider-agnostic LLM layer using
  the OpenAI SDK against any OpenAI-compatible gateway (OpenRouter by default).
  Server-Sent Events for streaming.
- **Frontend:** React, Vite, TypeScript. SSE streaming client, react-markdown
  with GitHub-flavored markdown and syntax-highlighted code blocks.

## Setup & run

Run the backend and frontend in two terminals.

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env    # then set GATEWAY_API_KEY
npm run dev             # http://localhost:8080
```

Required environment variables (see `backend/.env.example`):

| Variable           | Description                                   |
| ------------------ | --------------------------------------------- |
| `GATEWAY_BASE_URL` | OpenAI-compatible gateway URL (e.g. OpenRouter)|
| `GATEWAY_API_KEY`  | Your gateway API key                          |
| `LLM_MODEL`        | Model id (optional, defaults to gpt-4o-mini)  |

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env    # optional; defaults to http://localhost:8080
npm run dev             # http://localhost:5173
```

Open http://localhost:5173, pick a persona, and start chatting.

## Documentation

- **This README** — overview, data collection, prompt engineering, context
  management, and setup/run instructions.
- **[SAMPLE_CONVERSATIONS.md](./SAMPLE_CONVERSATIONS.md)** — example chats for
  both personas.
- **[backend/README.md](./backend/README.md)** — API reference and backend design.
- **[frontend/README.md](./frontend/README.md)** — UI features and frontend setup.
- **[persona-data/README.md](./persona-data/README.md)** — the data collection
  workflow in detail.
