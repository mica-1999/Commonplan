import type { Papel } from "./auth";
import type { Especialidade } from "./editor";

export type EstadoProjeto =
    | "AguardaAprovacao"
    | "EmPlaneamento"
    | "EmValidacao"
    | "EmInstalacao"
    | "Entregue"
    | "Recusado";

export type OrdemProjetos = "recentes" | "nome";

export interface Projeto {
    id: string;
    nome: string;
    cliente: string;
    estado: EstadoProjeto;
    colisoes: number;
    camadas: number;
    atualizadoEm: string;  
    largura?: number;     
    comprimento?: number; 
    gestor?: string | null;
    motivoRecusa?: string | null;
    criadoEm?: string;
    preview?: {
    areas: { x: number; y: number; largura: number; comprimento: number }[];
        elementos: { tipo: string; camada: Especialidade; x: number; y: number; largura: number; profundidade: number; rotacao: number }[];
    };
    snapshots?: number;
}

export interface Membro {
    id: string;
    nome: string;
    papel: Papel;
    especialidade: Especialidade | null;
}

