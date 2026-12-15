import { Router, type Response } from "express";
import { prisma } from "../db.js";
import { requireAuth } from "../middleware/auth.js";
import { detetarColisoes } from "../colisoes.js";
import { temAcesso } from "./projetos.js";
import type { Especialidade, Projeto, TipoElemento } from "../generated/prisma/client.js";

const router = Router();

// =====================================================================
//  REGRAS E AJUDAS
// =====================================================================

// Biblioteca interna: cada tipo pertence a uma camada e tem medidas por omissão (metros)
const TIPOS: Record<TipoElemento, { camada: Especialidade; nome: string; largura: number; profundidade: number; altura: number }> = {
  Mesa:        { camada: "Arquitetura", nome: "Mesa", largura: 1.6, profundidade: 0.8, altura: 0.75 },
  MesaReuniao: { camada: "Arquitetura", nome: "Mesa de reunião", largura: 3.0, profundidade: 1.2, altura: 0.75 },
  Cadeira:     { camada: "Arquitetura", nome: "Cadeira", largura: 0.6, profundidade: 0.6, altura: 0.9 },
  Armario:     { camada: "Arquitetura", nome: "Armário", largura: 1.0, profundidade: 0.5, altura: 2.0 },
  Balcao:      { camada: "Arquitetura", nome: "Balcão", largura: 2.5, profundidade: 0.8, altura: 1.1 },
  Tomada:      { camada: "Eletricidade", nome: "Tomada", largura: 0.5, profundidade: 0.5, altura: 0.3 },
  Extintor:    { camada: "Eletricidade", nome: "Extintor", largura: 0.3, profundidade: 0.3, altura: 0.6 },
  Lavatorio:   { camada: "Canalizacao", nome: "Lavatório", largura: 0.6, profundidade: 0.5, altura: 0.85 },
  Conduta:     { camada: "AVAC", nome: "Conduta", largura: 3.0, profundidade: 0.4, altura: 2.7 },
  Router:      { camada: "Telecomunicacoes", nome: "Router", largura: 0.5, profundidade: 0.5, altura: 0.3 },
};

type Utilizador = { id: string; papel: string; especialidade: Especialidade | null };
type Retangulo = { x: number; y: number; largura: number; comprimento: number };

// A camada que este utilizador pode editar neste projeto; null = só consulta
function camadaEditavel(u: Utilizador, p: Projeto): Especialidade | null {
  if (u.papel === "TecnicoDeEspecialidade") return u.especialidade;
  if (u.papel === "Projetista") return "Arquitetura";
  if (u.papel === "GestorDeProjeto" && p.gestorId === u.id) return "Arquitetura";
  return null; // administrador e cliente: só consulta
}

// Pode mexer nesta camada? O administrador pode mexer em todas (suporte)
function podeEditar(u: Utilizador, p: Projeto, camada: Especialidade) {
  return u.papel === "Administrador" || camadaEditavel(u, p) === camada;
}

// Só quem edita a Arquitetura (ou o administrador) mexe nas áreas
const editaArquitetura = (res: Response, p: Projeto) => podeEditar(res.locals.utilizador, p, "Arquitetura");

const num = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);

// O retângulo cabe dentro da planta?
const dentro = (p: Projeto, x: number, y: number, l: number, c: number) =>
  x >= 0 && y >= 0 && l > 0 && c > 0 && x + l <= p.largura + 0.001 && y + c <= p.comprimento + 0.001;

// A área mais pequena que contém o ponto (para áreas dentro de outras)
function areaDe(areas: (Retangulo & { id: string })[], cx: number, cy: number) {
  return (
    areas
      .filter((a) => cx >= a.x && cx <= a.x + a.largura && cy >= a.y && cy <= a.y + a.comprimento)
      .sort((a, b) => a.largura * a.comprimento - b.largura * b.comprimento)[0]?.id ?? null
  );
}

async function areaDoPonto(projetoId: string, cx: number, cy: number) {
  return areaDe(await prisma.area.findMany({ where: { projetoId } }), cx, cy);
}

// Depois de mexer nas áreas: volta a calcular a área de cada elemento
async function recalcularAreas(projetoId: string) {
  const [areas, elementos] = await Promise.all([
    prisma.area.findMany({ where: { projetoId } }),
    prisma.elemento.findMany({ where: { projetoId } }),
  ]);
  for (const e of elementos) {
    const areaId = areaDe(areas, e.x + e.largura / 2, e.y + e.profundidade / 2);
    if (areaId !== e.areaId) await prisma.elemento.update({ where: { id: e.id }, data: { areaId } });
  }
}

// Marca o projeto como alterado (para o "Atualizado há…" na lista)
const tocarProjeto = (id: string) => prisma.projeto.update({ where: { id }, data: { atualizadoEm: new Date() } });

// Vai buscar o projeto e confirma o acesso; responde 404/403 e devolve null se não puder
async function projetoComAcesso(projetoId: string, res: Response) {
  const p = await prisma.projeto.findUnique({ where: { id: projetoId } });
  if (!p || !(await temAcesso(res.locals.utilizador, p))) {
    res.status(404).json({ error: "Projeto não encontrado" });
    return null;
  }
  if (p.estado === "AguardaAprovacao" || p.estado === "Recusado") {
    res.status(403).json({ error: "O projeto ainda não foi aprovado" });
    return null;
  }
  return p;
}

// Para rotas de um elemento/área/snapshot: confirma que existe e que o projeto dele é acessível
async function projetoDe(item: { projetoId: string } | null, res: Response, naoEncontrado: string) {
  if (!item) {
    res.status(404).json({ error: naoEncontrado });
    return null;
  }
  return projetoComAcesso(item.projetoId, res);
}

// =====================================================================
//  PLANTA
// =====================================================================

// GET /api/projetos/:id/planta: dimensões, áreas, elementos e o que o utilizador pode editar
router.get("/projetos/:id/planta", requireAuth, async (req, res) => {
  const p = await projetoComAcesso(String(req.params.id), res);
  if (!p) return;

  const [areas, elementos] = await Promise.all([
    prisma.area.findMany({ where: { projetoId: p.id }, orderBy: { criadoEm: "asc" } }),
    prisma.elemento.findMany({ where: { projetoId: p.id }, orderBy: { criadoEm: "asc" } }),
  ]);

  res.json({
    largura: p.largura,
    comprimento: p.comprimento,
    camadaEditavel: camadaEditavel(res.locals.utilizador, p),
    editaTudo: res.locals.utilizador.papel === "Administrador",
    areas,
    elementos,
  });
});

// =====================================================================
//  ELEMENTOS
// =====================================================================

// POST /api/projetos/:id/elementos: adicionar um elemento à sua camada
router.post("/projetos/:id/elementos", requireAuth, async (req, res) => {
  const p = await projetoComAcesso(String(req.params.id), res);
  if (!p) return;

  const tipo = req.body?.tipo as TipoElemento;
  const def = TIPOS[tipo];
  if (!def) {
    res.status(400).json({ error: "Tipo inválido" });
    return;
  }

  // A camada vem do tipo, nunca do pedido
  if (!podeEditar(res.locals.utilizador, p, def.camada)) {
    res.status(403).json({ error: "Só pode adicionar elementos à sua camada" });
    return;
  }

  const { x, y } = req.body ?? {};
  if (!num(x) || !num(y) || !dentro(p, x, y, def.largura, def.profundidade)) {
    res.status(400).json({ error: "Posição fora da planta" });
    return;
  }

  // Nome automático: "Mesa 3", "Tomada 5"…
  const quantos = await prisma.elemento.count({ where: { projetoId: p.id, tipo } });

  const elemento = await prisma.elemento.create({
    data: {
      projetoId: p.id,
      tipo,
      camada: def.camada,
      nome: `${def.nome} ${quantos + 1}`,
      x,
      y,
      largura: def.largura,
      profundidade: def.profundidade,
      altura: def.altura,
      areaId: await areaDoPonto(p.id, x + def.largura / 2, y + def.profundidade / 2),
    },
  });
  await tocarProjeto(p.id);
  res.status(201).json(elemento);
});

// PATCH /api/elementos/:id: alterar características (nome, posição, medidas, rotação)
router.patch("/elementos/:id", requireAuth, async (req, res) => {
  const atual = await prisma.elemento.findUnique({ where: { id: String(req.params.id) } });
  const p = await projetoDe(atual, res, "Elemento não encontrado");
  if (!atual || !p) return;

  if (!podeEditar(res.locals.utilizador, p, atual.camada)) {
    res.status(403).json({ error: "Só pode alterar elementos da sua camada" });
    return;
  }

  // Campos em falta ou inválidos mantêm o valor atual
  const b = req.body ?? {};
  const novo = {
    nome: typeof b.nome === "string" && b.nome.trim() ? b.nome.trim() : atual.nome,
    x: num(b.x) ? b.x : atual.x,
    y: num(b.y) ? b.y : atual.y,
    largura: num(b.largura) ? b.largura : atual.largura,
    profundidade: num(b.profundidade) ? b.profundidade : atual.profundidade,
    altura: num(b.altura) && b.altura > 0 ? b.altura : atual.altura,
    rotacao: num(b.rotacao) ? ((b.rotacao % 360) + 360) % 360 : atual.rotacao,
  };

  if (!dentro(p, novo.x, novo.y, novo.largura, novo.profundidade)) {
    res.status(400).json({ error: "O elemento tem de ficar dentro da planta" });
    return;
  }

  const elemento = await prisma.elemento.update({
    where: { id: atual.id },
    data: { ...novo, areaId: await areaDoPonto(p.id, novo.x + novo.largura / 2, novo.y + novo.profundidade / 2) },
  });
  await tocarProjeto(p.id);
  res.json(elemento);
});

// DELETE /api/elementos/:id: eliminar (só da sua camada)
router.delete("/elementos/:id", requireAuth, async (req, res) => {
  const atual = await prisma.elemento.findUnique({ where: { id: String(req.params.id) } });
  const p = await projetoDe(atual, res, "Elemento não encontrado");
  if (!atual || !p) return;

  if (!podeEditar(res.locals.utilizador, p, atual.camada)) {
    res.status(403).json({ error: "Só pode eliminar elementos da sua camada" });
    return;
  }

  await prisma.elemento.delete({ where: { id: atual.id } });
  await tocarProjeto(p.id);
  res.status(204).end();
});

// =====================================================================
//  ÁREAS (só quem edita a Arquitetura, ou o administrador)
// =====================================================================

// POST /api/projetos/:id/areas: dividir o espaço em áreas
router.post("/projetos/:id/areas", requireAuth, async (req, res) => {
  const p = await projetoComAcesso(String(req.params.id), res);
  if (!p) return;

  if (!editaArquitetura(res, p)) {
    res.status(403).json({ error: "Só a arquitetura pode criar áreas" });
    return;
  }

  const { nome, x, y, largura, comprimento } = req.body ?? {};
  const valida =
    typeof nome === "string" && nome.trim() &&
    num(x) && num(y) && num(largura) && num(comprimento) &&
    dentro(p, x, y, largura, comprimento);
  if (!valida) {
    res.status(400).json({ error: "Área inválida" });
    return;
  }

  const area = await prisma.area.create({ data: { projetoId: p.id, nome: nome.trim(), x, y, largura, comprimento } });
  await recalcularAreas(p.id);
  await tocarProjeto(p.id);
  res.status(201).json(area);
});

// PATCH /api/areas/:id: renomear / mover / redimensionar
router.patch("/areas/:id", requireAuth, async (req, res) => {
  const atual = await prisma.area.findUnique({ where: { id: String(req.params.id) } });
  const p = await projetoDe(atual, res, "Área não encontrada");
  if (!atual || !p) return;

  if (!editaArquitetura(res, p)) {
    res.status(403).json({ error: "Só a arquitetura pode alterar áreas" });
    return;
  }

  // Campos em falta ou inválidos mantêm o valor atual
  const b = req.body ?? {};
  const novo = {
    nome: typeof b.nome === "string" && b.nome.trim() ? b.nome.trim() : atual.nome,
    x: num(b.x) ? b.x : atual.x,
    y: num(b.y) ? b.y : atual.y,
    largura: num(b.largura) ? b.largura : atual.largura,
    comprimento: num(b.comprimento) ? b.comprimento : atual.comprimento,
  };
  if (!dentro(p, novo.x, novo.y, novo.largura, novo.comprimento)) {
    res.status(400).json({ error: "A área tem de ficar dentro da planta" });
    return;
  }

  const area = await prisma.area.update({ where: { id: atual.id }, data: novo });
  await recalcularAreas(p.id);
  await tocarProjeto(p.id);
  res.json(area);
});

// DELETE /api/areas/:id: os elementos não são apagados; passam para outra área ou ficam sem área
router.delete("/areas/:id", requireAuth, async (req, res) => {
  const atual = await prisma.area.findUnique({ where: { id: String(req.params.id) } });
  const p = await projetoDe(atual, res, "Área não encontrada");
  if (!atual || !p) return;

  if (!editaArquitetura(res, p)) {
    res.status(403).json({ error: "Só a arquitetura pode eliminar áreas" });
    return;
  }

  await prisma.area.delete({ where: { id: atual.id } });
  await recalcularAreas(p.id);
  await tocarProjeto(p.id);
  res.status(204).end();
});

// =====================================================================
//  SNAPSHOTS
// =====================================================================

type SnapshotComAutor = { id: string; versao: number; criadoEm: Date; dados: unknown; criadoPor: { nome: string } };

// Resumo de um snapshot para as listas
function resumoSnapshot(s: SnapshotComAutor) {
  const elementos = (s.dados as { elementos?: unknown[] } | null)?.elementos;
  return {
    id: s.id,
    versao: s.versao,
    criadoEm: s.criadoEm.toISOString(),
    criadoPor: s.criadoPor.nome,
    elementos: Array.isArray(elementos) ? elementos.length : 0,
  };
}

// GET /api/projetos/:id/snapshots: versões do projeto (mais recente primeiro)
router.get("/projetos/:id/snapshots", requireAuth, async (req, res) => {
  const p = await projetoComAcesso(String(req.params.id), res);
  if (!p) return;

  const snapshots = await prisma.snapshot.findMany({
    where: { projetoId: p.id },
    include: { criadoPor: { select: { nome: true } } },
    orderBy: { versao: "desc" },
  });
  res.json(snapshots.map(resumoSnapshot));
});

// POST /api/projetos/:id/snapshots: o gestor do projeto (ou o admin), e só sem colisões
router.post("/projetos/:id/snapshots", requireAuth, async (req, res) => {
  const utilizador = res.locals.utilizador;
  const p = await projetoComAcesso(String(req.params.id), res);
  if (!p) return;

  // O gestor do projeto ou o administrador (suporte)
  const podeCriar = utilizador.papel === "Administrador" || (utilizador.papel === "GestorDeProjeto" && p.gestorId === utilizador.id);
  if (!podeCriar) {
    res.status(403).json({ error: "Só o gestor do projeto pode criar snapshots" });
    return;
  }

  const [areas, elementos] = await Promise.all([
    prisma.area.findMany({ where: { projetoId: p.id }, orderBy: { criadoEm: "asc" } }),
    prisma.elemento.findMany({ where: { projetoId: p.id }, orderBy: { criadoEm: "asc" } }),
  ]);

  // O servidor confirma sempre, mesmo que o frontend já tenha verificado
  const colisoes = detetarColisoes(elementos);
  if (colisoes.length > 0) {
    res.status(409).json({ error: "Existem colisões ativas no projeto", colisoes: colisoes.length });
    return;
  }

  const ultima = await prisma.snapshot.findFirst({ where: { projetoId: p.id }, orderBy: { versao: "desc" } });

  // Cópia congelada da planta (JSON simples, sem datas do Prisma)
  const dados = JSON.parse(JSON.stringify({ largura: p.largura, comprimento: p.comprimento, areas, elementos }));

  const snapshot = await prisma.snapshot.create({
    data: {
      projetoId: p.id,
      criadoPorId: utilizador.id,
      versao: (ultima?.versao ?? 0) + 1,
      dados,
    },
    include: { criadoPor: { select: { nome: true } } },
  });

  // Diagrama de estados: com um snapshot, o projeto passa a "Em validação" pelo cliente
  await prisma.projeto.update({
    where: { id: p.id },
    data: { atualizadoEm: new Date(), ...(p.estado === "EmPlaneamento" ? { estado: "EmValidacao" } : {}) },
  });

  res.status(201).json(resumoSnapshot(snapshot));
});

// GET /api/snapshots/:id: um snapshot completo (cópia congelada da planta)
router.get("/snapshots/:id", requireAuth, async (req, res) => {
  const s = await prisma.snapshot.findUnique({
    where: { id: String(req.params.id) },
    include: { criadoPor: { select: { nome: true } }, projeto: { select: { nome: true } } },
  });
  const p = await projetoDe(s, res, "Snapshot não encontrado");
  if (!s || !p) return;

  res.json({ ...resumoSnapshot(s), projetoId: s.projetoId, projeto: s.projeto.nome, dados: s.dados });
});

export default router;