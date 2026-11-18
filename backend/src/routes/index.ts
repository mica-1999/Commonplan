import { Router } from "express";
import healthRouter from "./health.js";

// Junta todas as rotas da API.
// Para adicionar uma área nova: criar routes/<area>.ts e registá-la aqui.
const router = Router();

// Rotas são adicionadas aqui.
router.use("/health", healthRouter);

// Rotas /api que não existem devolvem 404 em JSON
router.use((_req, res) => {
  res.status(404).json({ error: "Rota não encontrada" });
});

export default router;
