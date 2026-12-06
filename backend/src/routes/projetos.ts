import { Router } from "express";
import { prisma } from "../db.js";
import { requireAuth, requirePapel } from "../middleware/auth.js";

const router = Router();

type ProjetoComCliente = {
  id: string; nome: string; estado: string; largura: number; comprimento: number;
  atualizadoEm: Date; cliente: { nome: string; empresa: string | null };
};

const paraFrontend = (p: ProjetoComCliente) => ({
  id: p.id,
  nome: p.nome,
  estado: p.estado,
  largura: p.largura,
  comprimento: p.comprimento,
  cliente: p.cliente.empresa ?? p.cliente.nome,
  atualizadoEm: p.atualizadoEm.toISOString(),
  colisoes: 0, 
  camadas: 0,
});

const incluirCliente = { cliente: { select: { nome: true, empresa: true } } };

// GET /api/projetos: lista de projetos (cada papel vê os seus; o admin vê todos)
router.get("/", requireAuth, async (_req, res) => {
  const utilizador = res.locals.utilizador;
  const where =
    utilizador.papel === "Administrador" ? {}
    : utilizador.papel === "GestorDeProjeto" ? { gestorId: utilizador.id }
    : utilizador.papel === "ResponsavelPeloEspaco" ? { clienteId: utilizador.id }
    : {}; 

  const projetos = await prisma.projeto.findMany({ where, include: incluirCliente, orderBy: { atualizadoEm: "desc" } });
  res.json(projetos.map(paraFrontend));
});

// GET /api/projetos/:id: um projeto (o cliente só pode abrir os seus)
router.get("/:id", requireAuth, async (req, res) => {
  const utilizador = res.locals.utilizador;
  const p = await prisma.projeto.findUnique({ where: { id: String(req.params.id) }, include: incluirCliente });

  if (!p || (utilizador.papel === "ResponsavelPeloEspaco" && p.clienteId !== utilizador.id)) {
    res.status(404).json({ error: "Projeto não encontrado" });
    return;
  }
  res.json(paraFrontend(p));
});

// POST /api/projetos: criar projeto a partir de uma planta em branco
// Fica a aguardar aprovação do administrador
router.post("/", requireAuth, requirePapel("Administrador", "GestorDeProjeto", "TecnicoDeEspecialidade"), async (req, res) => {
  const utilizador = res.locals.utilizador;
  const { nome, clienteId, largura, comprimento } = req.body ?? {};

  if (typeof nome !== "string" || !nome.trim() || typeof clienteId !== "string" || !(Number(largura) > 0) || !(Number(comprimento) > 0)) {
    res.status(400).json({ error: "Dados inválidos" });
    return;
  }

  const cliente = await prisma.utilizador.findFirst({ where: { id: clienteId, papel: "ResponsavelPeloEspaco", ativo: true } });
  if (!cliente) {
    res.status(400).json({ error: "Cliente inválido" });
    return;
  }

  const p = await prisma.projeto.create({
    data: {
      nome: nome.trim(),
      largura: Number(largura),
      comprimento: Number(comprimento),
      estado: "AguardaAprovacao",
      clienteId,
      // Se for o gestor a criar, fica dele; senão o admin atribui um ao aprovar
      gestorId: utilizador.papel === "GestorDeProjeto" ? utilizador.id : null,
    },
    include: incluirCliente,
  });

  res.status(201).json(paraFrontend(p));
});

export default router;