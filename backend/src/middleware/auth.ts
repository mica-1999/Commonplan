import type { Request, Response, NextFunction } from "express";
import { prisma } from "../db.js";
import type { Papel } from "../generated/prisma/client.js";

export const SESSION_COOKIE = "commonplan_sessao";

// Procura a sessão a partir do cookie e devolve o utilizador
export async function getUtilizadorDaSessao(req: Request) {
  const token = req.cookies?.[SESSION_COOKIE];
  if (!token) return null;

  const sessao = await prisma.sessao.findUnique({
    where: { token },
    include: { utilizador: true },
  });

  if (!sessao || sessao.expiraEm < new Date() || !sessao.utilizador.ativo) {
    return null;
  }

  return sessao.utilizador;
}

// Middleware: só deixa passar pedidos com sessão válida.
// O utilizador fica disponível em res.locals.utilizador.
export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  const utilizador = await getUtilizadorDaSessao(req);

  if (!utilizador) {
    res.status(401).json({ error: "Sessão inválida ou expirada" });
    return;
  }

  res.locals.utilizador = utilizador;
  next();
}

// Middleware: só deixa passar certos papéis (usar depois do requireAuth)
export function requirePapel(...papeis: Papel[]) {
  return (_req: Request, res: Response, next: NextFunction) => {
    if (!papeis.includes(res.locals.utilizador?.papel)) {
      res.status(403).json({ error: "Sem permissão" });
      return;
    }
    next();
  };
}