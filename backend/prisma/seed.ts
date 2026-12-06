import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client.js";
import type { Papel, Especialidade, EstadoProjeto } from "../src/generated/prisma/client.js";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

// Password de todos os utilizadores de demonstração
const DEMO_PASSWORD = "demo1234";

// Um utilizador por papel (os mesmos emails estão em frontend/src/data/loginData.ts)
const utilizadores: { nome: string; email: string; papel: Papel; especialidade?: Especialidade; empresa?: string }[] = [
  { nome: "Gestor Demo", email: "gestor@commonplan.pt", papel: "GestorDeProjeto" },
  { nome: "Projetista Demo", email: "projetista@commonplan.pt", papel: "Projetista" },
  { nome: "Técnico Eletricidade", email: "eletricidade@commonplan.pt", papel: "TecnicoDeEspecialidade", especialidade: "Eletricidade" },
  { nome: "Técnico Canalização", email: "canalizacao@commonplan.pt", papel: "TecnicoDeEspecialidade", especialidade: "Canalizacao" },
  { nome: "Administrador", email: "admin@commonplan.pt", papel: "Administrador" },
  { nome: "Marta Gestora", email: "gestor2@commonplan.pt", papel: "GestorDeProjeto" },
  { nome: "Técnico AVAC", email: "avac@commonplan.pt", papel: "TecnicoDeEspecialidade", especialidade: "AVAC" },
  { nome: "Técnico Telecomunicações", email: "telecom@commonplan.pt", papel: "TecnicoDeEspecialidade", especialidade: "Telecomunicacoes" },

  // Clientes (responsável pelo espaço)
  { nome: "Ana Sousa", email: "cliente@commonplan.pt", papel: "ResponsavelPeloEspaco", empresa: "Atlântico Seguros" },
  { nome: "Manuela Freitas", email: "manuela@madeirafashion.pt", papel: "ResponsavelPeloEspaco", empresa: "Madeira Fashion" },
  { nome: "Rui Gouveia", email: "rui@saudelda.pt", papel: "ResponsavelPeloEspaco", empresa: "Saúde+Lda" },
  { nome: "Pedro Nunes", email: "pedro@nomade.pt", papel: "ResponsavelPeloEspaco", empresa: "Nómade Spaces" },
  { nome: "Carla Nóbrega", email: "carla@gruposabores.pt", papel: "ResponsavelPeloEspaco", empresa: "Grupo Sabores" },
  { nome: "Luís Abreu", email: "luis@uma.pt", papel: "ResponsavelPeloEspaco", empresa: "Universidade da Madeira" },
];

// Projetos de demonstração
const projetos: { id: string; nome: string; estado: EstadoProjeto; largura: number; comprimento: number; cliente: string; gestor: string }[] = [
  { id: "p1", nome: "Escritório Funchal Centro", estado: "EmPlaneamento", largura: 20, comprimento: 15, cliente: "cliente@commonplan.pt", gestor: "gestor@commonplan.pt" },
  { id: "p2", nome: "Loja Rua Direita", estado: "EmValidacao", largura: 12, comprimento: 8, cliente: "manuela@madeirafashion.pt", gestor: "gestor@commonplan.pt" },
  { id: "p3", nome: "Clínica Santo António", estado: "AguardaAprovacao", largura: 18, comprimento: 12, cliente: "rui@saudelda.pt", gestor: "gestor@commonplan.pt" },
  { id: "p4", nome: "Cowork Marina", estado: "EmInstalacao", largura: 25, comprimento: 14, cliente: "pedro@nomade.pt", gestor: "gestor2@commonplan.pt" },
  { id: "p5", nome: "Restaurante Lido", estado: "EmPlaneamento", largura: 16, comprimento: 10, cliente: "carla@gruposabores.pt", gestor: "gestor2@commonplan.pt" },
  { id: "p6", nome: "Biblioteca UMa - Piso 3", estado: "Entregue", largura: 30, comprimento: 20, cliente: "luis@uma.pt", gestor: "gestor2@commonplan.pt" },
];

// Equipa de cada projeto (p4 e p6 ficam sem equipa para se ver o filtro)
const equipas: Record<string, string[]> = {
  p1: ["projetista@commonplan.pt", "eletricidade@commonplan.pt", "canalizacao@commonplan.pt", "avac@commonplan.pt", "telecom@commonplan.pt"],
  p2: ["projetista@commonplan.pt", "eletricidade@commonplan.pt"],
  p3: ["projetista@commonplan.pt"],
  p5: ["projetista@commonplan.pt", "eletricidade@commonplan.pt", "canalizacao@commonplan.pt"],
};

async function main() {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  // ---------- Utilizadores ----------
  for (const u of utilizadores) {
    // upsert: cria se não existir, atualiza se já existir (pode correr várias vezes)
    await prisma.utilizador.upsert({
      where: { email: u.email },
      update: { nome: u.nome, papel: u.papel, especialidade: u.especialidade ?? null, empresa: u.empresa ?? null, passwordHash, ativo: true },
      create: { ...u, passwordHash },
    });
  }
  console.log(`${utilizadores.length} utilizadores de demonstração prontos (password: ${DEMO_PASSWORD})`);

  // ---------- Projetos ----------
  for (const p of projetos) {
    const cliente = await prisma.utilizador.findUniqueOrThrow({ where: { email: p.cliente } });
    const gestor = await prisma.utilizador.findUniqueOrThrow({ where: { email: p.gestor } });
    const dados = { nome: p.nome, estado: p.estado, largura: p.largura, comprimento: p.comprimento, clienteId: cliente.id, gestorId: gestor.id };
    await prisma.projeto.upsert({ where: { id: p.id }, update: dados, create: { id: p.id, ...dados } });
  }
  console.log(`${projetos.length} projetos de demonstração prontos`);


  // ---------- Equipas ----------
  for (const [projetoId, emails] of Object.entries(equipas)) {
    for (const email of emails) {
      const u = await prisma.utilizador.findUniqueOrThrow({ where: { email } });
      await prisma.projetoMembro.upsert({
        where: { projetoId_utilizadorId: { projetoId, utilizadorId: u.id } },
        update: {},
        create: { projetoId, utilizadorId: u.id },
      });
    }
  }
  console.log("Equipas dos projetos prontas");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());