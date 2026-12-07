import type { Papel } from "./auth";
import type { Especialidade, TipoElemento } from "./editor";

export type EstadoProjeto =
    | "AguardaAprovacao"
    | "EmPlaneamento"
    | "EmValidacao"
    | "EmInstalacao"
    | "Entregue"
    | "Recusado";

export type OrdemProjetos = "recentes" | "nome";

// Formato devolvido pela API (GET /api/projetos)
export interface Projeto {
    id: string;
    nome: string;
    cliente: string; // empresa do cliente (ou o nome, se não tiver)
    gestor: string | null;
    estado: EstadoProjeto;
    motivoRecusa: string | null;
    largura: number; // metros
    comprimento: number; // metros
    colisoes: number;
    camadas: number;
    snapshots: number;
    criadoEm: string;
    atualizadoEm: string;
    // Desenho da mini-planta nos cartões
    preview: {
        areas: { x: number; y: number; largura: number; comprimento: number }[];
        elementos: { tipo: TipoElemento; camada: Especialidade; x: number; y: number; largura: number; profundidade: number; rotacao: number }[];
    };
}

// Pessoa da equipa de um projeto
export interface Membro {
    id: string;
    nome: string;
    papel: Papel;
    especialidade: Especialidade | null;
}