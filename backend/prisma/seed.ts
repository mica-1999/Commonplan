import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client.js";
import type { Papel, Especialidade } from "../src/generated/prisma/client.js";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

// Password de todos os utilizadores de demonstração
const DEMO_PASSWORD = "demo1234";

// Um utilizador por papel (os mesmos emails estão em frontend/src/data/loginData.ts)
const utilizadores: { nome: string; email: string; papel: Papel; especialidade?: Especialidade }[] = [
  { nome: "Gestor Demo", email: "gestor@commonplan.pt", papel: "GestorDeProjeto" },
  { nome: "Projetista Demo", email: "projetista@commonplan.pt", papel: "Projetista" },
  { nome: "Técnico Eletricidade", email: "eletricidade@commonplan.pt", papel: "TecnicoDeEspecialidade", especialidade: "Eletricidade" },
  { nome: "Técnico Canalização", email: "canalizacao@commonplan.pt", papel: "TecnicoDeEspecialidade", especialidade: "Canalizacao" },
  { nome: "Cliente Demo", email: "cliente@commonplan.pt", papel: "ResponsavelPeloEspaco" },
  { nome: "Administrador", email: "admin@commonplan.pt", papel: "Administrador" },
];

async function main() {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  for (const u of utilizadores) {
    await prisma.utilizador.upsert({
      where: { email: u.email },
      update: { nome: u.nome, papel: u.papel, especialidade: u.especialidade ?? null, passwordHash, ativo: true },
      create: { ...u, passwordHash },
    });
  }

  console.log(`${utilizadores.length} utilizadores de demonstração prontos (password: ${DEMO_PASSWORD})`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
