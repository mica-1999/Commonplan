import { Router } from "express";
import { prisma } from "../db.js";

const router = Router();

// GET /api/health — verifica se o servidor e a base de dados estão a funcionar (JSON objecto com estado e database)
router.get("/", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: "ok", database: "ok" });
  } catch (error) {
    console.error("Erro na ligação à base de dados:", error);
    res.status(500).json({ status: "error", database: "unreachable" });
  }
});

export default router;
