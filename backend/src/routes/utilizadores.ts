import { Router } from "express";
import { prisma } from "../db.js";
import { requireAuth, requirePapel } from "../middleware/auth.js";
import bcrypt from "bcryptjs";

const router = Router();

// GET /api/utilizadores/clientes: responsáveis pelo espaço (formulário Novo Projeto)
router.get("/clientes", requireAuth, requirePapel("Administrador", "GestorDeProjeto", "TecnicoDeEspecialidade"), async (_req, res) => {
  const clientes = await prisma.utilizador.findMany({
    where: { papel: "ResponsavelPeloEspaco", ativo: true },
    select: { id: true, nome: true, empresa: true },
    orderBy: { nome: "asc" },
  });
  res.json(clientes);
});

// GET /api/utilizadores/gestores: gestores de projeto (aprovar projetos sem gestor)
router.get("/gestores", requireAuth, requirePapel("Administrador"), async (_req, res) => {
  const gestores = await prisma.utilizador.findMany({
    where: { papel: "GestorDeProjeto", ativo: true },
    select: { id: true, nome: true },
    orderBy: { nome: "asc" },
  });
  res.json(gestores);
});

// GET /api/utilizadores/equipa: projetistas e técnicos (escolher a equipa de um projeto)
router.get("/equipa", requireAuth, requirePapel("Administrador", "GestorDeProjeto"), async (_req, res) => {
  const pessoas = await prisma.utilizador.findMany({
    where: { papel: { in: ["Projetista", "TecnicoDeEspecialidade"] }, ativo: true },
    select: { id: true, nome: true, papel: true, especialidade: true },
    orderBy: { nome: "asc" },
  });
  res.json(pessoas);
});

// POST /api/utilizadores/clientes: o administrador cria a conta de um cliente novo
router.post("/clientes", requireAuth, requirePapel("Administrador"), async (req, res) => {
  const { nome, email, empresa, password } = req.body ?? {};
  const emailLimpo = typeof email === "string" ? email.trim().toLowerCase() : "";

  const valido =
    typeof nome === "string" && nome.trim() &&
    /^\S+@\S+\.\S+$/.test(emailLimpo) &&
    typeof password === "string" && password.length >= 6;
  if (!valido) {
    res.status(400).json({ error: "Dados inválidos" });
    return;
  }

  if (await prisma.utilizador.findUnique({ where: { email: emailLimpo } })) {
    res.status(409).json({ error: "Já existe uma conta com este email" });
    return;
  }

  const cliente = await prisma.utilizador.create({
    data: {
      nome: nome.trim(),
      email: emailLimpo,
      empresa: typeof empresa === "string" && empresa.trim() ? empresa.trim() : null,
      papel: "ResponsavelPeloEspaco",
      passwordHash: await bcrypt.hash(password, 10),
    },
    select: { id: true, nome: true, empresa: true },
  });
  res.status(201).json(cliente);
});

export default router;