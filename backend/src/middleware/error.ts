import type { NextFunction, Request, Response } from "express";
import { PersonaNotFoundError } from "../services/chat.service";

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  if (err instanceof PersonaNotFoundError) {
    return res.status(404).json({ error: err.message });
  }

  // Surface gateway/LLM auth or upstream issues with a clean message.
  const message = err instanceof Error ? err.message : "Internal server error";
  console.error("[error]", err);

  // If headers were already sent (e.g. mid-stream), just end the response.
  if (res.headersSent) {
    return res.end();
  }

  res.status(500).json({ error: "Something went wrong", detail: message });
}

export function notFound(_req: Request, res: Response) {
  res.status(404).json({ error: "Route not found" });
}
