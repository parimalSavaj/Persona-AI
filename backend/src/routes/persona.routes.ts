import { Router } from "express";
import { listPersonas } from "../personas";

const router = Router();

/** GET /api/personas — list available personas for the switcher UI. */
router.get("/", (_req, res) => {
  res.json({ personas: listPersonas() });
});

export default router;
