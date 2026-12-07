import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client.js";
import type { Especialidade, EstadoProjeto, Papel, TipoElemento } from "../src/generated/prisma/client.js";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

// Password de todos os utilizadores de demonstração
const DEMO_PASSWORD = "demo1234";

// =====================================================================
//  DADOS
// =====================================================================

type UtilizadorSeed = { nome: string; email: string; papel: Papel; especialidade?: Especialidade; empresa?: string };
type ProjetoSeed = { id: string; nome: string; estado: EstadoProjeto; largura: number; comprimento: number; cliente: string; gestor: string };

// Os emails das contas de demo também estão em frontend/src/data/loginData.ts
const utilizadores: UtilizadorSeed[] = [
  // Equipa interna
  { nome: "Administrador", email: "admin@commonplan.pt", papel: "Administrador" },
  { nome: "Gestor Demo", email: "gestor@commonplan.pt", papel: "GestorDeProjeto" },
  { nome: "Marta Gestora", email: "gestor2@commonplan.pt", papel: "GestorDeProjeto" },
  { nome: "Projetista Demo", email: "projetista@commonplan.pt", papel: "Projetista" },

  // Técnicos (um por especialidade)
  { nome: "Técnico Eletricidade", email: "eletricidade@commonplan.pt", papel: "TecnicoDeEspecialidade", especialidade: "Eletricidade" },
  { nome: "Técnico Canalização", email: "canalizacao@commonplan.pt", papel: "TecnicoDeEspecialidade", especialidade: "Canalizacao" },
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

// Projetos de demonstração (p1–p3 do Gestor Demo, p4–p6 da Marta)
const projetos: ProjetoSeed[] = [
  { id: "p1", nome: "Escritório Funchal Centro", estado: "EmPlaneamento", largura: 20, comprimento: 15, cliente: "cliente@commonplan.pt", gestor: "gestor@commonplan.pt" },
  { id: "p2", nome: "Loja Rua Direita", estado: "EmValidacao", largura: 12, comprimento: 8, cliente: "manuela@madeirafashion.pt", gestor: "gestor@commonplan.pt" },
  { id: "p3", nome: "Clínica Santo António", estado: "AguardaAprovacao", largura: 18, comprimento: 12, cliente: "rui@saudelda.pt", gestor: "gestor@commonplan.pt" },
  { id: "p4", nome: "Cowork Marina", estado: "EmInstalacao", largura: 25, comprimento: 14, cliente: "pedro@nomade.pt", gestor: "gestor2@commonplan.pt" },
  { id: "p5", nome: "Restaurante Lido", estado: "EmPlaneamento", largura: 16, comprimento: 10, cliente: "carla@gruposabores.pt", gestor: "gestor2@commonplan.pt" },
  { id: "p6", nome: "Biblioteca UMa - Piso 3", estado: "Entregue", largura: 30, comprimento: 20, cliente: "luis@uma.pt", gestor: "gestor2@commonplan.pt" },
];

// Equipa de cada projeto (p4 e p6 ficam sem equipa)
const equipas: Record<string, string[]> = {
  p1: ["projetista@commonplan.pt", "eletricidade@commonplan.pt", "canalizacao@commonplan.pt", "avac@commonplan.pt", "telecom@commonplan.pt"],
  p2: ["projetista@commonplan.pt", "eletricidade@commonplan.pt"],
  p3: ["projetista@commonplan.pt"],
  p5: ["projetista@commonplan.pt", "eletricidade@commonplan.pt", "canalizacao@commonplan.pt"],
};

// =====================================================================
//  SEED
// =====================================================================

async function main() {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  // ---------- Utilizadores ----------
  // upsert: cria se não existir, atualiza se já existir (pode correr várias vezes)
  const ids: Record<string, string> = {}; // email -> id
  for (const u of utilizadores) {
    const criado = await prisma.utilizador.upsert({
      where: { email: u.email },
      update: { nome: u.nome, papel: u.papel, especialidade: u.especialidade ?? null, empresa: u.empresa ?? null, passwordHash, ativo: true },
      create: { ...u, passwordHash },
    });
    ids[u.email] = criado.id;
  }
  console.log(`${utilizadores.length} utilizadores de demonstração prontos (password: ${DEMO_PASSWORD})`);

  // ---------- Projetos ----------
  for (const p of projetos) {
    const dados = {
      nome: p.nome,
      estado: p.estado,
      largura: p.largura,
      comprimento: p.comprimento,
      clienteId: ids[p.cliente],
      gestorId: ids[p.gestor],
    };
    await prisma.projeto.upsert({ where: { id: p.id }, update: dados, create: { id: p.id, ...dados } });
  }
  console.log(`${projetos.length} projetos de demonstração prontos`);

  // ---------- Equipas ----------
  for (const [projetoId, emails] of Object.entries(equipas)) {
    for (const email of emails) {
      const utilizadorId = ids[email];
      await prisma.projetoMembro.upsert({
        where: { projetoId_utilizadorId: { projetoId, utilizadorId } },
        update: {},
        create: { projetoId, utilizadorId },
      });
    }
  }
  console.log("Equipas dos projetos prontas");

  await criarNotas(ids);
  await criarPlantaP1();
}

// ---------- Notas ----------
// Só cria se ainda não houver notas (não apaga as que foram criadas a testar)
async function criarNotas(ids: Record<string, string>) {
  if ((await prisma.nota.count()) > 0) return;

  const ana = ids["cliente@commonplan.pt"];
  const manuela = ids["manuela@madeirafashion.pt"];
  const carla = ids["carla@gruposabores.pt"];
  const gestor = ids["gestor@commonplan.pt"];
  const gestor2 = ids["gestor2@commonplan.pt"];
  const eletricidade = ids["eletricidade@commonplan.pt"];
  const telecom = ids["telecom@commonplan.pt"];

  const ha = (minutos: number) => new Date(Date.now() - minutos * 60_000);
  const criada = (porId: string, quando: Date) => ({ texto: "Criada pelo cliente", porId, criadoEm: quando });
  const encaminhada = (quando: Date) => ({ texto: "Encaminhada automaticamente para o gestor", porId: null, criadoEm: quando });

  // Notas por atribuir
  const porAtribuir = [
    { titulo: "Tomada junto à secretária 3", mensagem: "Preciso de uma tomada dupla no chão, junto à secretária 3, para ligar o monitor e o portátil sem cabos a atravessar o corredor.", local: "Open space", projetoId: "p1", autorId: ana, quando: ha(25) },
    { titulo: "Mover lavatório para a parede", mensagem: "O lavatório fica no meio da copa. Seria melhor encostado à parede do fundo.", local: "Copa e receção · Lavatório", projetoId: "p1", autorId: ana, quando: ha(40) },
    { titulo: "Saída de ar por cima da mesa", mensagem: "A saída de ar fica mesmo por cima da mesa de reunião. Dá para a afastar um pouco?", local: "Sala de reuniões", projetoId: "p1", autorId: ana, quando: ha(60) },
    { titulo: "Balcão mais largo na receção", mensagem: "O balcão parece estreito para duas pessoas. Podemos aumentar uns 50 cm?", local: "Receção · Balcão", projetoId: "p2", autorId: manuela, quando: ha(60 * 24) },
  ];

  for (const { quando, ...n } of porAtribuir) {
    await prisma.nota.create({
      data: {
        ...n,
        criadaEm: quando,
        historico: { create: [criada(n.autorId, quando), encaminhada(quando)] },
      },
    });
  }

  // Uma recusada pelo técnico e uma atribuída (para se verem todos os estados)
  const t1 = ha(60 * 30);
  await prisma.nota.create({
    data: {
      titulo: "Ponto de rede extra na copa",
      mensagem: "Gostava de ter um ponto de rede na copa para uma televisão.",
      local: "Copa e receção",
      projetoId: "p1",
      autorId: ana,
      criadaEm: t1,
      estado: "Recusada",
      especialidade: "Telecomunicacoes",
      tecnicoId: telecom,
      historico: {
        create: [
          criada(ana, t1),
          encaminhada(t1),
          { texto: "Atribuída a Técnico Telecomunicações", porId: gestor, criadoEm: ha(60 * 29) },
          { texto: "Recusada: o bastidor de rede fica do outro lado; não é viável sem obra.", porId: telecom, criadoEm: ha(60 * 24) },
        ],
      },
    },
  });

  const t2 = ha(60 * 48);
  await prisma.nota.create({
    data: {
      titulo: "Iluminação mais forte no corredor",
      mensagem: "O corredor parece escuro na visualização. É possível reforçar a iluminação?",
      local: "Corredor",
      projetoId: "p5",
      autorId: carla,
      criadaEm: t2,
      estado: "Atribuida",
      especialidade: "Eletricidade",
      tecnicoId: eletricidade,
      historico: {
        create: [
          criada(carla, t2),
          encaminhada(t2),
          { texto: "Atribuída a Técnico Eletricidade", porId: gestor2, criadoEm: ha(60 * 46) },
        ],
      },
    },
  });

  console.log(`${porAtribuir.length + 2} notas de demonstração prontas`);
}

// ---------- Planta do p1 (áreas e elementos) ----------
// Só cria se o p1 ainda não tiver áreas
async function criarPlantaP1() {
  if ((await prisma.area.count({ where: { projetoId: "p1" } })) > 0) return;

  const areas = {
    openSpace: await prisma.area.create({ data: { projetoId: "p1", nome: "Open space", x: 0, y: 0, largura: 11.4, comprimento: 8.1 } }),
    sala: await prisma.area.create({ data: { projetoId: "p1", nome: "Sala de reuniões", x: 11.4, y: 0, largura: 8.6, comprimento: 8.1 } }),
    copa: await prisma.area.create({ data: { projetoId: "p1", nome: "Copa e receção", x: 0, y: 8.1, largura: 20, comprimento: 6.9 } }),
  };

  // [nome, tipo, camada, x, y, largura, profundidade, altura, área]
  const elementos: [string, TipoElemento, Especialidade, number, number, number, number, number, keyof typeof areas][] = [
    // Arquitetura
    ["Mesa 1", "Mesa", "Arquitetura", 1.2, 1.7, 3.2, 1.1, 0.75, "openSpace"],
    ["Mesa 2", "Mesa", "Arquitetura", 5.8, 1.7, 3.2, 1.1, 0.75, "openSpace"],
    ["Mesa 3", "Mesa", "Arquitetura", 1.2, 3.6, 3.2, 1.1, 0.75, "openSpace"],
    ["Mesa 4", "Mesa", "Arquitetura", 5.8, 3.6, 3.2, 1.1, 0.75, "openSpace"],
    ["Mesa 5", "Mesa", "Arquitetura", 1.2, 5.5, 3.2, 1.1, 0.75, "openSpace"],
    ["Mesa 6", "Mesa", "Arquitetura", 5.8, 5.5, 3.2, 1.1, 0.75, "openSpace"],
    ["Mesa de reunião", "MesaReuniao", "Arquitetura", 13.4, 2.5, 4.6, 2.2, 0.75, "sala"],
    ["Cadeira 1", "Cadeira", "Arquitetura", 13.8, 5.1, 0.7, 0.7, 0.9, "sala"],
    ["Cadeira 2", "Cadeira", "Arquitetura", 15.3, 5.1, 0.7, 0.7, 0.9, "sala"],
    ["Cadeira 3", "Cadeira", "Arquitetura", 16.8, 5.1, 0.7, 0.7, 0.9, "sala"],
    ["Balcão", "Balcao", "Arquitetura", 1.2, 9.6, 4.9, 1.4, 1.1, "copa"],
    ["Armário", "Armario", "Arquitetura", 15.3, 9.8, 1.6, 3.5, 2.0, "copa"],

    // Eletricidade
    ["Tomada (open space 1)", "Tomada", "Eletricidade", 0.9, 0.9, 0.5, 0.5, 0.3, "openSpace"],
    ["Tomada (open space 2)", "Tomada", "Eletricidade", 10.3, 0.9, 0.5, 0.5, 0.3, "openSpace"],
    ["Tomada (sala 1)", "Tomada", "Eletricidade", 11.9, 0.9, 0.5, 0.5, 0.3, "sala"],
    ["Tomada (sala 2)", "Tomada", "Eletricidade", 18.9, 6.9, 0.5, 0.5, 0.3, "sala"],
    ["Tomada (copa)", "Tomada", "Eletricidade", 6.9, 9.0, 0.5, 0.5, 0.3, "copa"],

    // Canalização, AVAC e Telecomunicações
    ["Lavatório", "Lavatorio", "Canalizacao", 8.0, 11.4, 2.4, 1.4, 0.85, "copa"],
    ["Conduta (open space)", "Conduta", "AVAC", 6.9, 7.0, 3.0, 0.4, 2.7, "openSpace"],
    ["Conduta (sala)", "Conduta", "AVAC", 15.3, 7.0, 3.0, 0.4, 2.7, "sala"],
    ["Router", "Router", "Telecomunicacoes", 18.9, 2.0, 0.5, 0.5, 0.3, "sala"],
  ];

  await prisma.elemento.createMany({
    data: elementos.map(([nome, tipo, camada, x, y, largura, profundidade, altura, area]) => ({
      projetoId: "p1",
      nome,
      tipo,
      camada,
      x,
      y,
      largura,
      profundidade,
      altura,
      areaId: areas[area].id,
    })),
  });

  console.log(`Planta do p1 pronta (3 áreas, ${elementos.length} elementos)`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());