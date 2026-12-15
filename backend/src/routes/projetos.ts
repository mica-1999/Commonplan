import { Router } from "express";
import { prisma } from "../db.js";
import { requireAuth, requirePapel } from "../middleware/auth.js";
import { detetarColisoes } from "../colisoes.js";
import type { Prisma } from "../generated/prisma/client.js";

const router = Router();

const DIMENSAO_MAX = 500; // metros

// =====================================================================
//  FORMATO E AJUDAS
// =====================================================================

// O que cada projeto traz da base de dados (cliente, gestor e o necessário para a pré-visualização)
const incluir = {
  cliente: { select: { nome: true, empresa: true } },
  gestor: { select: { nome: true } },
  elementos: { select: { id: true, tipo: true, camada: true, x: true, y: true, largura: true, profundidade: true, rotacao: true } },
  areas: { select: { x: true, y: true, largura: true, comprimento: true } },
  _count: { select: { snapshots: true } },
};

type ElementoPreview = { id: string; tipo: string; camada: string; x: number; y: number; largura: number; profundidade: number; rotacao: number };

type ProjetoCompleto = {
  id: string;
  nome: string;
  estado: string;
  largura: number;
  comprimento: number;
  motivoRecusa: string | null;
  criadoEm: Date;
  atualizadoEm: Date;
  cliente: { nome: string; empresa: string | null };
  gestor: { nome: string } | null;
  elementos: ElementoPreview[];
  areas: { x: number; y: number; largura: number; comprimento: number }[];
  _count: { snapshots: number };
};

// Formato que o frontend espera (tipo Projeto)
const paraFrontend = (p: ProjetoCompleto) => ({
  id: p.id,
  nome: p.nome,
  estado: p.estado,
  largura: p.largura,
  comprimento: p.comprimento,
  cliente: p.cliente.empresa ?? p.cliente.nome,
  gestor: p.gestor?.nome ?? null,
  motivoRecusa: p.motivoRecusa,
  criadoEm: p.criadoEm.toISOString(),
  atualizadoEm: p.atualizadoEm.toISOString(),
  preview: {
    areas: p.areas,
    elementos: p.elementos.map(({ id: _id, ...resto }) => resto),
  },
  colisoes: detetarColisoes(p.elementos).length,
  camadas: new Set(p.elementos.map((e) => e.camada)).size,
  snapshots: p._count.snapshots,
});

type Utilizador = { id: string; papel: string };

// Projetos que cada papel vê na lista
function filtroPorPapel(u: Utilizador): Prisma.ProjetoWhereInput {
  switch (u.papel) {
    case "Administrador":
      return {};
    case "GestorDeProjeto":
      return { gestorId: u.id };
    case "ResponsavelPeloEspaco":
      // O cliente não vê projetos por aprovar nem recusados
      return { clienteId: u.id, estado: { notIn: ["AguardaAprovacao", "Recusado"] } };
    default:
      // Projetista e técnicos: só os projetos onde estão na equipa
      return { membros: { some: { utilizadorId: u.id } } };
  }
}

// Quem pode abrir um projeto: admin, o seu gestor, o seu cliente ou alguém da equipa
export async function temAcesso(u: Utilizador, p: { id: string; gestorId: string | null; clienteId: string }) {
  if (u.papel === "Administrador") return true;
  if (u.papel === "GestorDeProjeto") return p.gestorId === u.id;
  if (u.papel === "ResponsavelPeloEspaco") return p.clienteId === u.id;

  const membro = await prisma.projetoMembro.findUnique({
    where: { projetoId_utilizadorId: { projetoId: p.id, utilizadorId: u.id } },
  });
  return !!membro;
}

// Equipa de um projeto, no formato do frontend (tipo Membro)
async function listarMembros(projetoId: string) {
  const membros = await prisma.projetoMembro.findMany({
    where: { projetoId },
    include: { utilizador: { select: { id: true, nome: true, papel: true, especialidade: true } } },
    orderBy: { adicionadoEm: "asc" },
  });
  return membros.map((m) => m.utilizador);
}

// Projeto à espera de aprovação (para aprovar/recusar)
async function projetoPendente(id: string) {
  const p = await prisma.projeto.findUnique({ where: { id } });
  return p && p.estado === "AguardaAprovacao" ? p : null;
}

// =====================================================================
//  LISTAR E VER
// =====================================================================

// GET /api/projetos: cada papel vê os seus; o admin vê todos
router.get("/", requireAuth, async (_req, res) => {
  const projetos = await prisma.projeto.findMany({
    where: filtroPorPapel(res.locals.utilizador),
    include: incluir,
    orderBy: { atualizadoEm: "desc" },
  });
  res.json(projetos.map(paraFrontend));
});

// GET /api/projetos/pendentes: nº de projetos a aguardar aprovação (sino do administrador)
// Tem de ficar antes do /:id, senão "pendentes" é lido como um id
router.get("/pendentes", requireAuth, requirePapel("Administrador"), async (_req, res) => {
  const total = await prisma.projeto.count({ where: { estado: "AguardaAprovacao" } });
  res.json({ total });
});

// GET /api/projetos/:id
router.get("/:id", requireAuth, async (req, res) => {
  const p = await prisma.projeto.findUnique({ where: { id: String(req.params.id) }, include: incluir });
  if (!p || !(await temAcesso(res.locals.utilizador, p))) {
    res.status(404).json({ error: "Projeto não encontrado" });
    return;
  }
  res.json(paraFrontend(p));
});

// =====================================================================
//  CRIAR, APROVAR E RECUSAR
// =====================================================================

// POST /api/projetos: criar projeto a partir de uma planta em branco
// Fica a aguardar aprovação, exceto se for o administrador a criar
router.post("/", requireAuth, requirePapel("Administrador", "GestorDeProjeto", "TecnicoDeEspecialidade"), async (req, res) => {
  const utilizador = res.locals.utilizador;
  const { nome, clienteId, largura, comprimento } = req.body ?? {};
  const l = Number(largura);
  const c = Number(comprimento);

  const valido =
    typeof nome === "string" && nome.trim() &&
    typeof clienteId === "string" &&
    l > 0 && c > 0 && l <= DIMENSAO_MAX && c <= DIMENSAO_MAX;
  if (!valido) {
    res.status(400).json({ error: "Dados inválidos" });
    return;
  }

  const cliente = await prisma.utilizador.findFirst({ where: { id: clienteId, papel: "ResponsavelPeloEspaco", ativo: true } });
  if (!cliente) {
    res.status(400).json({ error: "Cliente inválido" });
    return;
  }

  // O administrador escolhe logo o gestor, e o projeto fica aprovado
  const eAdmin = utilizador.papel === "Administrador";
  let gestorId: string | null = utilizador.papel === "GestorDeProjeto" ? utilizador.id : null;
  if (eAdmin) {
    const gestor = await prisma.utilizador.findFirst({
      where: { id: String(req.body?.gestorId ?? ""), papel: "GestorDeProjeto", ativo: true },
    });
    if (!gestor) {
      res.status(400).json({ error: "Escolha um gestor de projeto" });
      return;
    }
    gestorId = gestor.id;
  }

  const p = await prisma.projeto.create({
    data: {
      nome: nome.trim(),
      largura: l,
      comprimento: c,
      // Criado pelo admin: já aprovado; pelos outros: fica a aguardar aprovação
      estado: eAdmin ? "EmPlaneamento" : "AguardaAprovacao",
      clienteId,
      gestorId,
      // O técnico que cria o projeto entra logo na equipa
      ...(utilizador.papel === "TecnicoDeEspecialidade" ? { membros: { create: { utilizadorId: utilizador.id } } } : {}),
    },
    include: incluir,
  });

  res.status(201).json(paraFrontend(p));
});

// PATCH /api/projetos/:id/aprovar: o administrador aprova
// Se o projeto não tiver gestor, tem de escolher um
router.patch("/:id/aprovar", requireAuth, requirePapel("Administrador"), async (req, res) => {
  const projeto = await projetoPendente(String(req.params.id));
  if (!projeto) {
    res.status(404).json({ error: "Projeto pendente não encontrado" });
    return;
  }

  let gestorId = projeto.gestorId;
  if (!gestorId) {
    const gestor = await prisma.utilizador.findFirst({
      where: { id: String(req.body?.gestorId ?? ""), papel: "GestorDeProjeto", ativo: true },
    });
    if (!gestor) {
      res.status(400).json({ error: "Escolha um gestor de projeto" });
      return;
    }
    gestorId = gestor.id;
  }

  const p = await prisma.projeto.update({
    where: { id: projeto.id },
    data: { estado: "EmPlaneamento", gestorId, motivoRecusa: null },
    include: incluir,
  });
  res.json(paraFrontend(p));
});

// PATCH /api/projetos/:id/recusar: o administrador recusa, indicando o motivo
router.patch("/:id/recusar", requireAuth, requirePapel("Administrador"), async (req, res) => {
  const motivo = typeof req.body?.motivo === "string" ? req.body.motivo.trim() : "";
  if (!motivo) {
    res.status(400).json({ error: "Indique o motivo" });
    return;
  }

  const projeto = await projetoPendente(String(req.params.id));
  if (!projeto) {
    res.status(404).json({ error: "Projeto pendente não encontrado" });
    return;
  }

  const p = await prisma.projeto.update({
    where: { id: projeto.id },
    data: { estado: "Recusado", motivoRecusa: motivo },
    include: incluir,
  });
  res.json(paraFrontend(p));
});

// =====================================================================
//  EQUIPA
// =====================================================================

// GET /api/projetos/:id/membros
router.get("/:id/membros", requireAuth, async (req, res) => {
  const p = await prisma.projeto.findUnique({ where: { id: String(req.params.id) } });
  if (!p || !(await temAcesso(res.locals.utilizador, p))) {
    res.status(404).json({ error: "Projeto não encontrado" });
    return;
  }
  res.json(await listarMembros(p.id));
});

// PUT /api/projetos/:id/membros: o gestor do projeto (ou o admin) define a equipa
// Recebe a lista completa de ids; só entram projetistas e técnicos
router.put("/:id/membros", requireAuth, requirePapel("Administrador", "GestorDeProjeto"), async (req, res) => {
  const utilizador = res.locals.utilizador;
  const p = await prisma.projeto.findUnique({ where: { id: String(req.params.id) } });
  if (!p || (utilizador.papel === "GestorDeProjeto" && p.gestorId !== utilizador.id)) {
    res.status(404).json({ error: "Projeto não encontrado" });
    return;
  }

  const ids: unknown = req.body?.utilizadorIds;
  if (!Array.isArray(ids)) {
    res.status(400).json({ error: "Lista inválida" });
    return;
  }

  // Ignora ids que não sejam projetistas ou técnicos ativos
  const validos = await prisma.utilizador.findMany({
    where: { id: { in: ids.map(String) }, papel: { in: ["Projetista", "TecnicoDeEspecialidade"] }, ativo: true },
    select: { id: true },
  });
  const idsValidos = validos.map((v) => v.id);

  // Remove quem saiu e acrescenta quem entrou
  await prisma.$transaction([
    prisma.projetoMembro.deleteMany({ where: { projetoId: p.id, utilizadorId: { notIn: idsValidos } } }),
    prisma.projetoMembro.createMany({
      data: idsValidos.map((id) => ({ projetoId: p.id, utilizadorId: id })),
      skipDuplicates: true,
    }),
    prisma.projeto.update({ where: { id: p.id }, data: { atualizadoEm: new Date() } }),
  ]);

  res.json(await listarMembros(p.id));
});

export default router;