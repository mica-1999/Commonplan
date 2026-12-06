import { Router } from "express";
import healthRouter from "./health.js";
import authRouter from "./auth.js";
import projetosRouter from "./projetos.js";
import utilizadoresRouter from "./utilizadores.js";

// Junta todas as rotas da API.
const router = Router();

router.use("/health", healthRouter);
router.use("/auth", authRouter);
router.use("/projetos", projetosRouter);
router.use("/utilizadores", utilizadoresRouter);

// 404
router.use((_req, res) => {
  res.status(404).json({ error: "Rota não encontrada" });
});

export default router;
