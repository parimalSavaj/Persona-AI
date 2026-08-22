import cors from "cors";
import express from "express";
import { env } from "./config/env";
import { errorHandler, notFound } from "./middleware/error";
import chatRoutes from "./routes/chat.routes";
import personaRoutes from "./routes/persona.routes";

export function createApp() {
  const app = express();

  app.use(
    cors({
      origin: env.server.corsOrigins,
    })
  );
  app.use(express.json({ limit: "1mb" }));

  // Health check
  app.get("/health", (_req, res) => {
    res.json({ status: "ok", model: env.llm.model });
  });

  app.use("/api/personas", personaRoutes);
  app.use("/api/chat", chatRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
