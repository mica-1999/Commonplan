import { Router } from "express";
import { prisma } from "../db.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

// GET /api/utilizadores/clientes: responsáveis pelo espaço (para o formulário Novo Projeto)
router.get("/clientes", requireAuth, async (_req, res) => {
  const clientes = await prisma.utilizador.findMany({
    where: { papel: "ResponsavelPeloEspaco", ativo: true },
    select: { id: true, nome: true, empresa: true },
    orderBy: { nome: "asc" },
  });
  res.json(clientes);
});

// GET /api/utilizadores/gestores: gestores de projeto (para aprovar projetos sem gestor)
router.get("/gestores", requireAuth, async (_req, res) => {
  const gestores = await prisma.utilizador.findMany({
    where: { papel: "GestorDeProjeto", ativo: true },
    select: { id: true, nome: true },
    orderBy: { nome: "asc" },
  });
  res.json(gestores);
});

// GET /api/utilizadores/equipa: projetistas e técnicos (para escolher a equipa de um projeto)
router.get("/equipa", requireAuth, async (_req, res) => {
  const pessoas = await prisma.utilizador.findMany({
    where: { papel: { in: ["Projetista", "TecnicoDeEspecialidade"] }, ativo: true },
    select: { id: true, nome: true, papel: true, especialidade: true },
    orderBy: { nome: "asc" },
  });
  res.json(pessoas);
});


export default router;