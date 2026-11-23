import { Router } from "express";
import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { prisma } from "../db.js";
import { SESSION_COOKIE, getUtilizadorDaSessao } from "../middleware/auth.js";

const router = Router();

// Para o tempo limite de sessão
const UM_DIA = 24 * 60 * 60 * 1000;
const TRINTA_DIAS = 30 * UM_DIA;

// Dados do utilizador que podem ir para o frontend
function utilizadorPublico(u: { id: string; nome: string; email: string; papel: string; especialidade: string | null }) {
  return { id: u.id, nome: u.nome, email: u.email, papel: u.papel, especialidade: u.especialidade };
}

// POST /api/auth/login — { email, password, rememberMe }
router.post("/login", async (req, res) => {
  const { email, password, rememberMe } = req.body ?? {};

  if (!email || !password) {
    res.status(400).json({ error: "Email e password são obrigatórios" });
    return;
  }

  const utilizador = await prisma.utilizador.findUnique({
    where: { email: String(email).trim().toLowerCase() },
  });

  // Mesma mensagem para email errado e password errada
  const passwordCerta = utilizador ? await bcrypt.compare(String(password), utilizador.passwordHash) : false;
  if (!utilizador || !utilizador.ativo || !passwordCerta) {
    res.status(401).json({ error: "Credenciais inválidas" });
    return;
  }

  // Cria a sessão: 30 dias com "Lembrar-me", 1 dia sem
  const duracao = rememberMe ? TRINTA_DIAS : UM_DIA;
  const token = crypto.randomBytes(32).toString("hex");
  await prisma.sessao.create({
    data: { token, utilizadorId: utilizador.id, expiraEm: new Date(Date.now() + duracao) },
  });

  res.cookie(SESSION_COOKIE, token, {
    httpOnly: true, // o JavaScript do browser não consegue ler o cookie
    sameSite: "lax",
    secure: req.secure, // HTTPS no Azure; HTTP localmente
    maxAge: duracao,
  });

  res.json(utilizadorPublico(utilizador));
});

// GET /api/auth/me — devolve o utilizador com sessão ativa (ou 401)
router.get("/me", async (req, res) => {
  const utilizador = await getUtilizadorDaSessao(req);
  if (!utilizador) {
    res.status(401).json({ error: "Sem sessão" });
    return;
  }
  res.json(utilizadorPublico(utilizador));
});

// POST /api/auth/logout — apaga a sessão
router.post("/logout", async (req, res) => {
  const token = req.cookies?.[SESSION_COOKIE];
  if (token) {
    await prisma.sessao.deleteMany({ where: { token } });
  }
  res.clearCookie(SESSION_COOKIE);
  res.json({ ok: true });
});

export default router;
