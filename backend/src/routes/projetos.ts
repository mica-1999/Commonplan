import { Router } from "express";
import { prisma } from "../db.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

// GET /api/projetos: lista de projetos
// O cliente só vê os seus; os outros papéis veem todos (equipa por projeto fica para depois)
router.get("/", requireAuth, async (_req, res) => {
  const utilizador = res.locals.utilizador;
  const where = utilizador.papel === "ResponsavelPeloEspaco" ? { clienteId: utilizador.id } : {};

  const projetos = await prisma.projeto.findMany({
    where,
    include: { cliente: { select: { nome: true, empresa: true } } },
    orderBy: { atualizadoEm: "desc" },
  });

  // Mesmo formato que o tipo Projeto do frontend
  res.json(
    projetos.map((p) => ({
      id: p.id,
      nome: p.nome,
      estado: p.estado,
      largura: p.largura,
      comprimento: p.comprimento,
      cliente: p.cliente.empresa ?? p.cliente.nome,
      atualizadoEm: p.atualizadoEm.toISOString(),
      colisoes: 0, 
      camadas: 0,  
    }))
  );
});

// GET /api/projetos/:id: um projeto (o cliente só pode abrir os seus)
router.get("/:id", requireAuth, async (req, res) => {
  const utilizador = res.locals.utilizador;
  const p = await prisma.projeto.findUnique({
    where: { id: String(req.params.id) },
    include: { cliente: { select: { nome: true, empresa: true } } },
  });

  if (!p || (utilizador.papel === "ResponsavelPeloEspaco" && p.clienteId !== utilizador.id)) {
    res.status(404).json({ error: "Projeto não encontrado" });
    return;
  }

  res.json({
    id: p.id, nome: p.nome, estado: p.estado, largura: p.largura, comprimento: p.comprimento,
    cliente: p.cliente.empresa ?? p.cliente.nome, atualizadoEm: p.atualizadoEm.toISOString(),
    colisoes: 0, camadas: 0,
  });
});

export default router;