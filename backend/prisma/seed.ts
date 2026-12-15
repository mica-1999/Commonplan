import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client.js";
import type { Especialidade, EstadoNota, EstadoProjeto, Papel, TipoElemento } from "../src/generated/prisma/client.js";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

// Password de todos os utilizadores de demonstração
const DEMO_PASSWORD = "demo1234";

// =====================================================================
//  UTILIZADORES
// =====================================================================

type UtilizadorSeed = { nome: string; email: string; papel: Papel; especialidade?: Especialidade; empresa?: string };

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

// =====================================================================
//  PROJETOS E EQUIPAS
// =====================================================================

type ProjetoSeed = { id: string; nome: string; estado: EstadoProjeto; largura: number; comprimento: number; cliente: string; gestor: string };

// O estado de cada projeto bate certo com o que tem: só há snapshots e notas
// em projetos que já foram partilhados com o cliente
const projetos: ProjetoSeed[] = [
  // Gestor Demo
  { id: "p1", nome: "Escritório Funchal Centro", estado: "EmValidacao", largura: 20, comprimento: 15, cliente: "cliente@commonplan.pt", gestor: "gestor@commonplan.pt" },
  { id: "p2", nome: "Loja Rua Direita", estado: "EmPlaneamento", largura: 12, comprimento: 8, cliente: "manuela@madeirafashion.pt", gestor: "gestor@commonplan.pt" },
  { id: "p3", nome: "Clínica Santo António", estado: "AguardaAprovacao", largura: 18, comprimento: 12, cliente: "rui@saudelda.pt", gestor: "gestor@commonplan.pt" },
  // Marta Gestora
  { id: "p4", nome: "Cowork Marina", estado: "EmInstalacao", largura: 25, comprimento: 14, cliente: "pedro@nomade.pt", gestor: "gestor2@commonplan.pt" },
  { id: "p5", nome: "Restaurante Lido", estado: "EmValidacao", largura: 16, comprimento: 10, cliente: "carla@gruposabores.pt", gestor: "gestor2@commonplan.pt" },
  { id: "p6", nome: "Biblioteca UMa - Piso 3", estado: "Entregue", largura: 30, comprimento: 20, cliente: "luis@uma.pt", gestor: "gestor2@commonplan.pt" },
];

const equipas: Record<string, string[]> = {
  p1: ["projetista@commonplan.pt", "eletricidade@commonplan.pt", "canalizacao@commonplan.pt", "avac@commonplan.pt", "telecom@commonplan.pt"],
  p2: ["projetista@commonplan.pt", "eletricidade@commonplan.pt", "canalizacao@commonplan.pt"],
  p3: ["projetista@commonplan.pt"],
  p4: ["projetista@commonplan.pt", "eletricidade@commonplan.pt", "avac@commonplan.pt", "telecom@commonplan.pt"],
  p5: ["projetista@commonplan.pt", "eletricidade@commonplan.pt", "canalizacao@commonplan.pt"],
  p6: ["projetista@commonplan.pt", "eletricidade@commonplan.pt", "canalizacao@commonplan.pt", "avac@commonplan.pt", "telecom@commonplan.pt"],
};

// =====================================================================
//  PLANTAS (sem colisões; medidas em metros)
// =====================================================================

type AreaSeed = [nome: string, x: number, y: number, largura: number, comprimento: number];
type ElementoSeed = [nome: string, tipo: TipoElemento, camada: Especialidade, x: number, y: number, largura: number, profundidade: number, altura: number];

const plantas: Record<string, { areas: AreaSeed[]; elementos: ElementoSeed[] }> = {
  // Escritório Funchal Centro (20 x 15)
  p1: {
    areas: [
      ["Open space", 0, 0, 11.4, 8.1],
      ["Sala de reuniões", 11.4, 0, 8.6, 8.1],
      ["Copa e receção", 0, 8.1, 20, 6.9],
    ],
    elementos: [
      ["Mesa 1", "Mesa", "Arquitetura", 1.2, 1.7, 3.2, 1.1, 0.75],
      ["Mesa 2", "Mesa", "Arquitetura", 5.8, 1.7, 3.2, 1.1, 0.75],
      ["Mesa 3", "Mesa", "Arquitetura", 1.2, 3.6, 3.2, 1.1, 0.75],
      ["Mesa 4", "Mesa", "Arquitetura", 5.8, 3.6, 3.2, 1.1, 0.75],
      ["Mesa 5", "Mesa", "Arquitetura", 1.2, 5.5, 3.2, 1.1, 0.75],
      ["Mesa 6", "Mesa", "Arquitetura", 5.8, 5.5, 3.2, 1.1, 0.75],
      ["Mesa de reunião", "MesaReuniao", "Arquitetura", 13.4, 2.5, 4.6, 2.2, 0.75],
      ["Cadeira 1", "Cadeira", "Arquitetura", 13.8, 5.1, 0.7, 0.7, 0.9],
      ["Cadeira 2", "Cadeira", "Arquitetura", 15.3, 5.1, 0.7, 0.7, 0.9],
      ["Cadeira 3", "Cadeira", "Arquitetura", 16.8, 5.1, 0.7, 0.7, 0.9],
      ["Balcão", "Balcao", "Arquitetura", 1.2, 9.6, 4.9, 1.4, 1.1],
      ["Armário", "Armario", "Arquitetura", 15.3, 9.8, 1.6, 3.5, 2.0],
      ["Tomada 1", "Tomada", "Eletricidade", 0.3, 0.3, 0.5, 0.5, 0.3],
      ["Tomada 2", "Tomada", "Eletricidade", 10.3, 0.3, 0.5, 0.5, 0.3],
      ["Tomada 3", "Tomada", "Eletricidade", 11.9, 0.9, 0.5, 0.5, 0.3],
      ["Tomada 4", "Tomada", "Eletricidade", 18.9, 6.9, 0.5, 0.5, 0.3],
      ["Tomada 5", "Tomada", "Eletricidade", 6.9, 9.0, 0.5, 0.5, 0.3],
      ["Extintor 1", "Extintor", "Eletricidade", 19.4, 14.4, 0.3, 0.3, 0.6],
      ["Lavatório 1", "Lavatorio", "Canalizacao", 8.0, 11.4, 2.4, 1.4, 0.85],
      ["Conduta 1", "Conduta", "AVAC", 6.9, 7.0, 3.0, 0.4, 2.7],
      ["Conduta 2", "Conduta", "AVAC", 15.3, 7.0, 3.0, 0.4, 2.7],
      ["Router 1", "Router", "Telecomunicacoes", 18.9, 2.0, 0.5, 0.5, 0.3],
    ],
  },

  // Loja Rua Direita (12 x 8)
  p2: {
    areas: [
      ["Loja", 0, 0, 12, 5.4],
      ["Armazém", 0, 5.4, 7, 2.6],
      ["Provadores", 7, 5.4, 5, 2.6],
    ],
    elementos: [
      ["Balcão", "Balcao", "Arquitetura", 4.5, 0.6, 2.5, 0.8, 1.1],
      ["Armário 1", "Armario", "Arquitetura", 0.2, 0.6, 1.0, 0.5, 2.0],
      ["Armário 2", "Armario", "Arquitetura", 0.2, 1.8, 1.0, 0.5, 2.0],
      ["Armário 3", "Armario", "Arquitetura", 0.2, 3.0, 1.0, 0.5, 2.0],
      ["Mesa 1", "Mesa", "Arquitetura", 5.0, 3.0, 1.6, 0.8, 0.75],
      ["Armário 4", "Armario", "Arquitetura", 0.4, 6.0, 1.0, 0.5, 2.0],
      ["Armário 5", "Armario", "Arquitetura", 1.8, 6.0, 1.0, 0.5, 2.0],
      ["Cadeira 1", "Cadeira", "Arquitetura", 8.0, 6.4, 0.6, 0.6, 0.9],
      ["Cadeira 2", "Cadeira", "Arquitetura", 10.0, 6.4, 0.6, 0.6, 0.9],
      ["Tomada 1", "Tomada", "Eletricidade", 7.4, 0.2, 0.5, 0.5, 0.3],
      ["Tomada 2", "Tomada", "Eletricidade", 11.3, 2.5, 0.5, 0.5, 0.3],
      ["Extintor 1", "Extintor", "Eletricidade", 11.5, 0.2, 0.3, 0.3, 0.6],
      ["Lavatório 1", "Lavatorio", "Canalizacao", 5.0, 7.3, 0.6, 0.5, 0.85],
      ["Router 1", "Router", "Telecomunicacoes", 3.5, 7.3, 0.5, 0.5, 0.3],
    ],
  },

  // Cowork Marina (25 x 14)
  p4: {
    areas: [
      ["Open space", 0, 0, 16, 14],
      ["Sala de reuniões", 16, 0, 9, 7],
      ["Copa", 16, 7, 9, 7],
    ],
    elementos: [
      ["Mesa 1", "Mesa", "Arquitetura", 1.5, 1.5, 3.2, 1.1, 0.75],
      ["Mesa 2", "Mesa", "Arquitetura", 6.0, 1.5, 3.2, 1.1, 0.75],
      ["Mesa 3", "Mesa", "Arquitetura", 10.5, 1.5, 3.2, 1.1, 0.75],
      ["Mesa 4", "Mesa", "Arquitetura", 1.5, 5.0, 3.2, 1.1, 0.75],
      ["Mesa 5", "Mesa", "Arquitetura", 6.0, 5.0, 3.2, 1.1, 0.75],
      ["Mesa 6", "Mesa", "Arquitetura", 10.5, 5.0, 3.2, 1.1, 0.75],
      ["Mesa 7", "Mesa", "Arquitetura", 1.5, 8.5, 3.2, 1.1, 0.75],
      ["Mesa 8", "Mesa", "Arquitetura", 6.0, 8.5, 3.2, 1.1, 0.75],
      ["Mesa 9", "Mesa", "Arquitetura", 10.5, 8.5, 3.2, 1.1, 0.75],
      ["Armário 1", "Armario", "Arquitetura", 1.5, 12.8, 1.6, 0.5, 2.0],
      ["Armário 2", "Armario", "Arquitetura", 4.0, 12.8, 1.6, 0.5, 2.0],
      ["Mesa de reunião", "MesaReuniao", "Arquitetura", 18.2, 2.4, 4.6, 2.2, 0.75],
      ["Cadeira 1", "Cadeira", "Arquitetura", 18.6, 1.2, 0.7, 0.7, 0.9],
      ["Cadeira 2", "Cadeira", "Arquitetura", 20.2, 1.2, 0.7, 0.7, 0.9],
      ["Cadeira 3", "Cadeira", "Arquitetura", 21.8, 1.2, 0.7, 0.7, 0.9],
      ["Cadeira 4", "Cadeira", "Arquitetura", 18.6, 5.0, 0.7, 0.7, 0.9],
      ["Cadeira 5", "Cadeira", "Arquitetura", 20.2, 5.0, 0.7, 0.7, 0.9],
      ["Cadeira 6", "Cadeira", "Arquitetura", 21.8, 5.0, 0.7, 0.7, 0.9],
      ["Balcão", "Balcao", "Arquitetura", 17.0, 8.0, 4.0, 0.8, 1.1],
      ["Tomada 1", "Tomada", "Eletricidade", 0.3, 0.3, 0.5, 0.5, 0.3],
      ["Tomada 2", "Tomada", "Eletricidade", 5.0, 0.3, 0.5, 0.5, 0.3],
      ["Tomada 3", "Tomada", "Eletricidade", 9.5, 0.3, 0.5, 0.5, 0.3],
      ["Tomada 4", "Tomada", "Eletricidade", 14.5, 0.3, 0.5, 0.5, 0.3],
      ["Tomada 5", "Tomada", "Eletricidade", 24.3, 3.2, 0.5, 0.5, 0.3],
      ["Extintor 1", "Extintor", "Eletricidade", 15.5, 13.5, 0.3, 0.3, 0.6],
      ["Lavatório 1", "Lavatorio", "Canalizacao", 22.0, 12.6, 2.4, 1.2, 0.85],
      ["Conduta 1", "Conduta", "AVAC", 3.0, 11.2, 3.0, 0.4, 2.7],
      ["Conduta 2", "Conduta", "AVAC", 9.0, 11.2, 3.0, 0.4, 2.7],
      ["Conduta 3", "Conduta", "AVAC", 19.0, 6.0, 3.0, 0.4, 2.7],
      ["Router 1", "Router", "Telecomunicacoes", 15.3, 6.6, 0.5, 0.5, 0.3],
    ],
  },

  // Restaurante Lido (16 x 10)
  p5: {
    areas: [
      ["Sala", 0, 0, 11, 10],
      ["Cozinha", 11, 0, 5, 6],
      ["WC", 11, 6, 5, 4],
    ],
    elementos: [
      ["Mesa 1", "Mesa", "Arquitetura", 1.0, 1.0, 1.6, 0.8, 0.75],
      ["Mesa 2", "Mesa", "Arquitetura", 4.0, 1.0, 1.6, 0.8, 0.75],
      ["Mesa 3", "Mesa", "Arquitetura", 7.0, 1.0, 1.6, 0.8, 0.75],
      ["Mesa 4", "Mesa", "Arquitetura", 1.0, 4.0, 1.6, 0.8, 0.75],
      ["Mesa 5", "Mesa", "Arquitetura", 4.0, 4.0, 1.6, 0.8, 0.75],
      ["Mesa 6", "Mesa", "Arquitetura", 7.0, 4.0, 1.6, 0.8, 0.75],
      ["Cadeira 1", "Cadeira", "Arquitetura", 1.5, 2.0, 0.6, 0.6, 0.9],
      ["Cadeira 2", "Cadeira", "Arquitetura", 4.5, 2.0, 0.6, 0.6, 0.9],
      ["Cadeira 3", "Cadeira", "Arquitetura", 7.5, 2.0, 0.6, 0.6, 0.9],
      ["Cadeira 4", "Cadeira", "Arquitetura", 1.5, 5.0, 0.6, 0.6, 0.9],
      ["Cadeira 5", "Cadeira", "Arquitetura", 4.5, 5.0, 0.6, 0.6, 0.9],
      ["Cadeira 6", "Cadeira", "Arquitetura", 7.5, 5.0, 0.6, 0.6, 0.9],
      ["Balcão", "Balcao", "Arquitetura", 1.0, 8.4, 4.0, 0.8, 1.1],
      ["Armário 1", "Armario", "Arquitetura", 14.8, 0.5, 1.0, 0.5, 2.0],
      ["Tomada 1", "Tomada", "Eletricidade", 0.2, 6.5, 0.5, 0.5, 0.3],
      ["Tomada 2", "Tomada", "Eletricidade", 11.3, 0.3, 0.5, 0.5, 0.3],
      ["Tomada 3", "Tomada", "Eletricidade", 13.5, 0.3, 0.5, 0.5, 0.3],
      ["Extintor 1", "Extintor", "Eletricidade", 11.3, 5.4, 0.3, 0.3, 0.6],
      ["Lavatório 1", "Lavatorio", "Canalizacao", 12.0, 2.5, 2.4, 1.0, 0.85],
      ["Lavatório 2", "Lavatorio", "Canalizacao", 12.0, 7.0, 0.6, 0.5, 0.85],
      ["Lavatório 3", "Lavatorio", "Canalizacao", 14.0, 7.0, 0.6, 0.5, 0.85],
      ["Conduta 1", "Conduta", "AVAC", 12.0, 4.5, 3.0, 0.4, 2.7],
      ["Router 1", "Router", "Telecomunicacoes", 10.3, 9.3, 0.5, 0.5, 0.3],
    ],
  },

  // Biblioteca UMa - Piso 3 (30 x 20)
  p6: {
    areas: [
      ["Sala de leitura", 0, 0, 20, 20],
      ["Atendimento", 20, 0, 10, 8],
      ["Gabinetes de estudo", 20, 8, 10, 12],
    ],
    elementos: [
      ["Mesa 1", "Mesa", "Arquitetura", 2.0, 2.0, 3.2, 1.1, 0.75],
      ["Mesa 2", "Mesa", "Arquitetura", 7.0, 2.0, 3.2, 1.1, 0.75],
      ["Mesa 3", "Mesa", "Arquitetura", 12.0, 2.0, 3.2, 1.1, 0.75],
      ["Mesa 4", "Mesa", "Arquitetura", 2.0, 6.0, 3.2, 1.1, 0.75],
      ["Mesa 5", "Mesa", "Arquitetura", 7.0, 6.0, 3.2, 1.1, 0.75],
      ["Mesa 6", "Mesa", "Arquitetura", 12.0, 6.0, 3.2, 1.1, 0.75],
      ["Mesa 7", "Mesa", "Arquitetura", 2.0, 10.0, 3.2, 1.1, 0.75],
      ["Mesa 8", "Mesa", "Arquitetura", 7.0, 10.0, 3.2, 1.1, 0.75],
      ["Mesa 9", "Mesa", "Arquitetura", 12.0, 10.0, 3.2, 1.1, 0.75],
      ["Armário 1", "Armario", "Arquitetura", 2.0, 15.0, 3.0, 0.6, 2.0],
      ["Armário 2", "Armario", "Arquitetura", 6.0, 15.0, 3.0, 0.6, 2.0],
      ["Armário 3", "Armario", "Arquitetura", 10.0, 15.0, 3.0, 0.6, 2.0],
      ["Armário 4", "Armario", "Arquitetura", 14.0, 15.0, 3.0, 0.6, 2.0],
      ["Armário 5", "Armario", "Arquitetura", 2.0, 17.5, 3.0, 0.6, 2.0],
      ["Armário 6", "Armario", "Arquitetura", 6.0, 17.5, 3.0, 0.6, 2.0],
      ["Armário 7", "Armario", "Arquitetura", 10.0, 17.5, 3.0, 0.6, 2.0],
      ["Armário 8", "Armario", "Arquitetura", 14.0, 17.5, 3.0, 0.6, 2.0],
      ["Balcão", "Balcao", "Arquitetura", 22.5, 3.0, 5.0, 1.0, 1.1],
      ["Mesa 10", "Mesa", "Arquitetura", 21.0, 10.0, 1.6, 0.8, 0.75],
      ["Mesa 11", "Mesa", "Arquitetura", 25.5, 10.0, 1.6, 0.8, 0.75],
      ["Mesa 12", "Mesa", "Arquitetura", 21.0, 14.0, 1.6, 0.8, 0.75],
      ["Mesa 13", "Mesa", "Arquitetura", 25.5, 14.0, 1.6, 0.8, 0.75],
      ["Tomada 1", "Tomada", "Eletricidade", 0.3, 0.3, 0.5, 0.5, 0.3],
      ["Tomada 2", "Tomada", "Eletricidade", 9.5, 0.3, 0.5, 0.5, 0.3],
      ["Tomada 3", "Tomada", "Eletricidade", 19.2, 0.3, 0.5, 0.5, 0.3],
      ["Tomada 4", "Tomada", "Eletricidade", 21.0, 11.0, 0.5, 0.5, 0.3],
      ["Tomada 5", "Tomada", "Eletricidade", 25.5, 11.0, 0.5, 0.5, 0.3],
      ["Extintor 1", "Extintor", "Eletricidade", 19.5, 19.5, 0.3, 0.3, 0.6],
      ["Extintor 2", "Extintor", "Eletricidade", 29.5, 7.5, 0.3, 0.3, 0.6],
      ["Lavatório 1", "Lavatorio", "Canalizacao", 28.0, 18.5, 0.6, 0.5, 0.85],
      ["Conduta 1", "Conduta", "AVAC", 4.0, 13.0, 3.0, 0.4, 2.7],
      ["Conduta 2", "Conduta", "AVAC", 11.0, 13.0, 3.0, 0.4, 2.7],
      ["Conduta 3", "Conduta", "AVAC", 23.5, 6.0, 3.0, 0.4, 2.7],
      ["Router 1", "Router", "Telecomunicacoes", 22.0, 0.3, 0.5, 0.5, 0.3],
      ["Router 2", "Router", "Telecomunicacoes", 28.5, 16.0, 0.5, 0.5, 0.3],
    ],
  },
};

// Snapshots já partilhados: [projeto, gestor que criou, dias atrás de cada versão]
const snapshots: [string, string, number[]][] = [
  ["p1", "gestor@commonplan.pt", [3]],
  ["p4", "gestor2@commonplan.pt", [20, 12]],
  ["p5", "gestor2@commonplan.pt", [4]],
  ["p6", "gestor2@commonplan.pt", [60, 45]],
];

// =====================================================================
//  NOTAS (só em projetos com snapshot, como acontece na aplicação)
// =====================================================================

type NotaSeed = {
  projetoId: string;
  autor: string;
  titulo: string;
  mensagem: string;
  local: string; // mesmo formato do visualizador de snapshots
  diasAtras: number;
  estado?: EstadoNota;
  tecnico?: string;
  gestor?: string;
  motivoRecusa?: string;
};

const notas: NotaSeed[] = [
  // p1 (Ana): três por atribuir e uma recusada pelo técnico
  {
    projetoId: "p1", autor: "cliente@commonplan.pt", diasAtras: 1,
    titulo: "Tomada junto à mesa 3",
    mensagem: "Preciso de uma tomada dupla no chão, junto à mesa 3, para ligar o monitor e o portátil sem cabos a atravessar o corredor.",
    local: "Elemento: Mesa 3 · Open space · v1",
  },
  {
    projetoId: "p1", autor: "cliente@commonplan.pt", diasAtras: 1,
    titulo: "Mover lavatório para a parede",
    mensagem: "O lavatório fica no meio da copa. Seria melhor encostado à parede do fundo.",
    local: "Elemento: Lavatório 1 · Copa e receção · v1",
  },
  {
    projetoId: "p1", autor: "cliente@commonplan.pt", diasAtras: 2,
    titulo: "Saída de ar perto da sala de reuniões",
    mensagem: "A conduta fica mesmo à porta da sala de reuniões. Dá para a afastar um pouco?",
    local: "Elemento: Conduta 2 · Sala de reuniões · v1",
  },
  {
    projetoId: "p1", autor: "cliente@commonplan.pt", diasAtras: 2,
    titulo: "Ponto de rede extra na copa",
    mensagem: "Gostava de ter um ponto de rede na copa para uma televisão.",
    local: "Ponto: Copa e receção (x 12.0 m · y 11.5 m) · v1",
    estado: "Recusada", tecnico: "telecom@commonplan.pt", gestor: "gestor@commonplan.pt",
    motivoRecusa: "o bastidor de rede fica do outro lado; não é viável sem obra.",
  },

  // p5 (Carla): atribuída ao eletricista
  {
    projetoId: "p5", autor: "carla@gruposabores.pt", diasAtras: 3,
    titulo: "Mais tomadas na cozinha",
    mensagem: "Na cozinha vamos ter várias máquinas ao mesmo tempo. Seriam precisas mais duas tomadas.",
    local: "Ponto: Cozinha (x 13.0 m · y 1.5 m) · v1",
    estado: "Atribuida", tecnico: "eletricidade@commonplan.pt", gestor: "gestor2@commonplan.pt",
  },

  // p4 (Pedro): tratada
  {
    projetoId: "p4", autor: "pedro@nomade.pt", diasAtras: 10,
    titulo: "Conduta por cima das mesas",
    mensagem: "Na sala de reuniões a conduta parece ficar muito perto das cadeiras. Dá para confirmar?",
    local: "Elemento: Conduta 3 · Sala de reuniões · v2",
    estado: "Tratada", tecnico: "avac@commonplan.pt", gestor: "gestor2@commonplan.pt",
  },

  // p6 (Luís): tratada
  {
    projetoId: "p6", autor: "luis@uma.pt", diasAtras: 40,
    titulo: "Tomadas nos gabinetes",
    mensagem: "Os gabinetes de estudo precisam de tomadas para os portáteis dos alunos.",
    local: "Ponto: Gabinetes de estudo (x 24.0 m · y 12.0 m) · v2",
    estado: "Tratada", tecnico: "eletricidade@commonplan.pt", gestor: "gestor2@commonplan.pt",
  },
];

// =====================================================================
//  SEED
// =====================================================================

const ha = (dias: number, horas = 0) => new Date(Date.now() - (dias * 24 + horas) * 3_600_000);

// A área mais pequena que contém o centro do elemento (igual ao servidor)
function areaDe(areas: { id: string; x: number; y: number; largura: number; comprimento: number }[], cx: number, cy: number) {
  return (
    areas
      .filter((a) => cx >= a.x && cx <= a.x + a.largura && cy >= a.y && cy <= a.y + a.comprimento)
      .sort((a, b) => a.largura * a.comprimento - b.largura * b.comprimento)[0]?.id ?? null
  );
}

async function main() {
  // LIMPAR=1 apaga todos os projetos (e por cascata equipas, plantas, snapshots e notas).
  // Os utilizadores ficam.
  if (process.env.LIMPAR === "1") {
    const { count } = await prisma.projeto.deleteMany();
    console.log(`${count} projetos apagados`);
  }

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  // ---------- Utilizadores ----------
  const ids: Record<string, string> = {}; // email -> id
  for (const u of utilizadores) {
    const criado = await prisma.utilizador.upsert({
      where: { email: u.email },
      update: { nome: u.nome, papel: u.papel, especialidade: u.especialidade ?? null, empresa: u.empresa ?? null, passwordHash, ativo: true },
      create: { ...u, passwordHash },
    });
    ids[u.email] = criado.id;
  }
  console.log(`${utilizadores.length} utilizadores prontos (password: ${DEMO_PASSWORD})`);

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
  console.log(`${projetos.length} projetos prontos`);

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
  console.log("Equipas prontas");

  await criarPlantas();
  await criarSnapshots(ids);
  await criarNotas(ids);
}

// ---------- Plantas ----------
// Só cria a planta de um projeto que ainda não tenha áreas
async function criarPlantas() {
  for (const [projetoId, planta] of Object.entries(plantas)) {
    if ((await prisma.area.count({ where: { projetoId } })) > 0) continue;

    const areas: { id: string; x: number; y: number; largura: number; comprimento: number }[] = [];
    for (const [nome, x, y, largura, comprimento] of planta.areas) {
      areas.push(await prisma.area.create({ data: { projetoId, nome, x, y, largura, comprimento } }));
    }

    await prisma.elemento.createMany({
      data: planta.elementos.map(([nome, tipo, camada, x, y, largura, profundidade, altura]) => ({
        projetoId,
        nome,
        tipo,
        camada,
        x,
        y,
        largura,
        profundidade,
        altura,
        areaId: areaDe(areas, x + largura / 2, y + profundidade / 2),
      })),
    });

    console.log(`Planta do ${projetoId}: ${areas.length} áreas, ${planta.elementos.length} elementos`);
  }
}

// ---------- Snapshots ----------
// Cópia congelada da planta, no mesmo formato que o servidor guarda
async function criarSnapshots(ids: Record<string, string>) {
  for (const [projetoId, gestor, dias] of snapshots) {
    if ((await prisma.snapshot.count({ where: { projetoId } })) > 0) continue;

    const p = await prisma.projeto.findUniqueOrThrow({ where: { id: projetoId } });
    const [areas, elementos] = await Promise.all([
      prisma.area.findMany({ where: { projetoId }, orderBy: { criadoEm: "asc" } }),
      prisma.elemento.findMany({ where: { projetoId }, orderBy: { criadoEm: "asc" } }),
    ]);
    const dados = JSON.parse(JSON.stringify({ largura: p.largura, comprimento: p.comprimento, areas, elementos }));

    for (const [i, diasAtras] of dias.entries()) {
      await prisma.snapshot.create({
        data: { projetoId, versao: i + 1, dados, criadoPorId: ids[gestor], criadoEm: ha(diasAtras) },
      });
    }
    console.log(`Snapshots do ${projetoId}: ${dias.length}`);
  }
}

// ---------- Notas ----------
// Só cria se ainda não houver notas
async function criarNotas(ids: Record<string, string>) {
  if ((await prisma.nota.count()) > 0) return;

  for (const n of notas) {
    const autorId = ids[n.autor];
    const criada = ha(n.diasAtras, 6);
    const estado = n.estado ?? "PorAtribuir";
    const tecnico = n.tecnico ? await prisma.utilizador.findUniqueOrThrow({ where: { email: n.tecnico } }) : null;

    // Histórico pela ordem em que as coisas aconteceram
    const historico: { texto: string; porId: string | null; criadoEm: Date }[] = [
      { texto: "Criada pelo cliente", porId: autorId, criadoEm: criada },
      { texto: "Encaminhada automaticamente para o gestor", porId: null, criadoEm: criada },
    ];
    if (tecnico && n.gestor) {
      historico.push({ texto: `Atribuída a ${tecnico.nome}`, porId: ids[n.gestor], criadoEm: ha(n.diasAtras, 4) });
    }
    if (estado === "Recusada" && tecnico) {
      historico.push({ texto: `Recusada: ${n.motivoRecusa}`, porId: tecnico.id, criadoEm: ha(n.diasAtras, 2) });
    }
    if (estado === "Tratada" && tecnico) {
      historico.push({ texto: "Marcada como tratada", porId: tecnico.id, criadoEm: ha(n.diasAtras, 1) });
    }

    await prisma.nota.create({
      data: {
        projetoId: n.projetoId,
        autorId,
        titulo: n.titulo,
        mensagem: n.mensagem,
        local: n.local,
        estado,
        especialidade: tecnico?.especialidade ?? null,
        tecnicoId: tecnico?.id ?? null,
        criadaEm: criada,
        historico: { create: historico },
      },
    });
  }
  console.log(`${notas.length} notas prontas`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());