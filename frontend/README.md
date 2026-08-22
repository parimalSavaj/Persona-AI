# Persona AI — Frontend

React + TypeScript + Vite chat UI for talking to the **Hitesh Choudhary** and
**Piyush Garg** personas.

## Features (mapped to evaluation parameters)

- **Easy persona switching** — one-click switcher in the sidebar; the active
  persona is clearly highlighted with its own accent color.
- **Context maintained across switches** — each persona keeps its own
  conversation history; switching back resumes where you left off. The full
  history is sent with every request so replies stay context-aware.
- **Streaming responses** — replies stream token-by-token with a typing
  indicator, and can be stopped mid-generation.
- **Good response formatting** — markdown rendering with GitHub-flavored
  markdown and syntax-highlighted code blocks.
- **Polished chat experience** — auto-scroll, sample-question starters, Enter to
  send (Shift+Enter for newline), error handling, and a mobile-friendly layout.

## Setup

```bash
cd frontend
npm install
cp .env.example .env   # optional; defaults to http://localhost:8080
```

`.env`:

```
VITE_API_BASE_URL=http://localhost:8080
```

## Run

```bash
npm run dev       # dev server at http://localhost:5173
npm run build     # production build to dist/
npm run preview   # preview the production build
```

Make sure the backend is running first (see `../backend/README.md`). The backend
must allow the frontend origin via its `CORS_ORIGINS` setting (defaults include
`http://localhost:5173`).
