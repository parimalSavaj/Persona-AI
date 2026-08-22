import { Router } from "express";
import { generateReply, generateReplyStream } from "../services/chat.service";
import { chatRequestSchema } from "./validation";

const router = Router();

/**
 * POST /api/chat
 * Non-streaming. Body: { personaId, messages: [{ role, content }] }
 * Returns: { reply }
 */
router.post("/", async (req, res, next) => {
  const parsed = chatRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid request", issues: parsed.error.issues });
  }

  try {
    const reply = await generateReply(parsed.data);
    res.json({ reply });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/chat/stream
 * Server-Sent Events. Streams token chunks as they arrive.
 * Events:
 *   data: { "delta": "..." }   repeated
 *   data: { "done": true }     once at the end
 *   data: { "error": "..." }   on failure
 */
router.post("/stream", async (req, res, next) => {
  const parsed = chatRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid request", issues: parsed.error.issues });
  }

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders?.();

  // Abort the upstream LLM call if the client disconnects.
  // NOTE: listen on `res` (response) close, not `req` — for a fully-buffered
  // POST body the request stream's "close" fires immediately after the body is
  // read, which would abort the stream before it ever starts.
  const controller = new AbortController();
  res.on("close", () => controller.abort());

  const send = (payload: unknown) => res.write(`data: ${JSON.stringify(payload)}\n\n`);

  try {
    for await (const delta of generateReplyStream({ ...parsed.data, signal: controller.signal })) {
      send({ delta });
    }
    send({ done: true });
    res.end();
  } catch (err) {
    if (controller.signal.aborted) {
      return res.end();
    }
    // Stream already open: emit an error event rather than an HTTP status.
    if (res.headersSent) {
      send({ error: err instanceof Error ? err.message : "stream failed" });
      return res.end();
    }
    next(err);
  }
});

export default router;
