import { Router } from "express";
import { prisma } from "../db.js";
import { requireAuth, requirePapel } from "../middleware/auth.js";
import type { Prisma } from "../generated/prisma/client.js";

const router = Router();

// O que cada nota traz da base de dados
const incluir = {
  projeto: { select: { nome: true } },
  autor: { select: { nome: true, empresa: true } },
  tecnico: { select: { nome: true } },
  historico: { include: { por: { select: { nome: true } } }, orderBy: { criadoEm: "desc" as const } },
};

type NotaCompleta = Prisma.NotaGetPayload<{ include: typeof incluir }>;
type Utilizador = { id: string; papel: string };

// Formato que o frontend espera (tipo Nota)
const paraFrontend = (n: NotaCompleta) => ({
  id: n.id,
  titulo: n.titulo,
  mensagem: n.mensagem,
  local: n.local,
  estado: n.estado,
  especialidade: n.especialidade,
  projetoId: n.projetoId,
  projeto: n.projeto.nome,
  autor: n.autor.nome,
  empresa: n.autor.empresa,
  tecnico: n.tecnico?.nome ?? null,
  tecnicoId: n.tecnicoId,
  recebidaEm: n.criadaEm.toISOString(),
  historico: n.historico.map((h) => ({
    texto: h.texto,
    quando: h.criadoEm.toISOString(),
    por: h.por?.nome ?? null,
  })),
});

// Notas que cada papel pode ver
function filtroPorPapel(u: Utilizador): Prisma.NotaWhereInput {
  switch (u.papel) {
    case "Administrador":
      return {};
    case "GestorDeProjeto":
      return { projeto: { gestorId: u.id } }; // notas dos projetos que gere
    case "ResponsavelPeloEspaco":
      return { autorId: u.id }; // as suas notas
    default:
      return { projeto: { membros: { some: { utilizadorId: u.id } } } }; // equipa: notas dos seus projetos
  }
}

// O id da nota vem no URL como texto; null se não for um número válido
function idNota(valor: unknown) {
  const id = Number(valor);
  return Number.isInteger(id) && id > 0 ? id : null;
}

// O técnico só pode mexer em notas que lhe foram atribuídas e ainda estão "Atribuída"
async function notaDoTecnico(valor: unknown, tecnicoId: string) {
  const id = idNota(valor);
  if (!id) return null;
  const nota = await prisma.nota.findUnique({ where: { id } });
  return nota && nota.tecnicoId === tecnicoId && nota.estado === "Atribuida" ? nota : null;
}

// GET /api/notas
router.get("/", requireAuth, async (_req, res) => {
  const notas = await prisma.nota.findMany({
    where: filtroPorPapel(res.locals.utilizador),
    include: incluir,
    orderBy: { criadaEm: "desc" },
  });
  res.json(notas.map(paraFrontend));
});

// POST /api/notas: o cliente cria uma nota, que vai automaticamente para o gestor
router.post("/", requireAuth, requirePapel("ResponsavelPeloEspaco"), async (req, res) => {
  const utilizador = res.locals.utilizador;
  const { projetoId, titulo, mensagem, local } = req.body ?? {};

  if ([projetoId, titulo, mensagem, local].some((v) => typeof v !== "string" || !v.trim())) {
    res.status(400).json({ error: "Dados inválidos" });
    return;
  }

  // Só nos seus projetos, e já aprovados
  const projeto = await prisma.projeto.findFirst({
    where: { id: projetoId, clienteId: utilizador.id, estado: { notIn: ["AguardaAprovacao", "Recusado"] } },
  });
  if (!projeto) {
    res.status(404).json({ error: "Projeto não encontrado" });
    return;
  }

  const nota = await prisma.nota.create({
    data: {
      titulo: titulo.trim(),
      mensagem: mensagem.trim(),
      local: local.trim(),
      projetoId,
      autorId: utilizador.id,
      historico: {
        create: [
          { texto: "Criada pelo cliente", porId: utilizador.id },
          { texto: "Encaminhada automaticamente para o gestor", porId: null },
        ],
      },
    },
    include: incluir,
  });

  res.status(201).json(paraFrontend(nota));
});

// PATCH /api/notas/:id/atribuir: o gestor atribui a nota a um técnico da equipa
// Também serve para reatribuir uma nota recusada
router.patch("/:id/atribuir", requireAuth, requirePapel("Administrador", "GestorDeProjeto"), async (req, res) => {
  const utilizador = res.locals.utilizador;
  const id = idNota(req.params.id);
  const nota = id ? await prisma.nota.findUnique({ where: { id }, include: { projeto: true } }) : null;

  // O gestor só vê as notas dos seus projetos
  if (!nota || (utilizador.papel === "GestorDeProjeto" && nota.projeto.gestorId !== utilizador.id)) {
    res.status(404).json({ error: "Nota não encontrada" });
    return;
  }
  if (nota.estado !== "PorAtribuir" && nota.estado !== "Recusada") {
    res.status(400).json({ error: "Só é possível atribuir notas por atribuir ou recusadas" });
    return;
  }

  // O técnico tem de estar na equipa do projeto
  const tecnico = await prisma.utilizador.findFirst({
    where: {
      id: String(req.body?.tecnicoId ?? ""),
      papel: "TecnicoDeEspecialidade",
      ativo: true,
      membroDe: { some: { projetoId: nota.projetoId } },
    },
  });
  if (!tecnico) {
    res.status(400).json({ error: "Técnico inválido" });
    return;
  }

  const atualizada = await prisma.nota.update({
    where: { id: nota.id },
    data: {
      estado: "Atribuida",
      tecnicoId: tecnico.id,
      especialidade: tecnico.especialidade,
      historico: { create: { texto: `Atribuída a ${tecnico.nome}`, porId: utilizador.id } },
    },
    include: incluir,
  });
  res.json(paraFrontend(atualizada));
});

// PATCH /api/notas/:id/tratar: o técnico resolveu o pedido
router.patch("/:id/tratar", requireAuth, requirePapel("TecnicoDeEspecialidade"), async (req, res) => {
  const utilizador = res.locals.utilizador;
  const nota = await notaDoTecnico(req.params.id, utilizador.id);
  if (!nota) {
    res.status(404).json({ error: "Nota não encontrada" });
    return;
  }

  const atualizada = await prisma.nota.update({
    where: { id: nota.id },
    data: {
      estado: "Tratada",
      historico: { create: { texto: "Marcada como tratada", porId: utilizador.id } },
    },
    include: incluir,
  });
  res.json(paraFrontend(atualizada));
});

// PATCH /api/notas/:id/recusar: o técnico recusa, com motivo; volta ao gestor para reatribuir
router.patch("/:id/recusar", requireAuth, requirePapel("TecnicoDeEspecialidade"), async (req, res) => {
  const utilizador = res.locals.utilizador;
  const motivo = typeof req.body?.motivo === "string" ? req.body.motivo.trim() : "";
  if (!motivo) {
    res.status(400).json({ error: "Indique o motivo" });
    return;
  }

  const nota = await notaDoTecnico(req.params.id, utilizador.id);
  if (!nota) {
    res.status(404).json({ error: "Nota não encontrada" });
    return;
  }

  const atualizada = await prisma.nota.update({
    where: { id: nota.id },
    data: {
      estado: "Recusada",
      historico: { create: { texto: `Recusada: ${motivo}`, porId: utilizador.id } },
    },
    include: incluir,
  });
  res.json(paraFrontend(atualizada));
});

export default router;