import type { Especialidade } from "./editor";

export type EstadoNota = "PorAtribuir" | "Atribuida" | "Recusada" | "Tratada";
export type TabNotas = EstadoNota | "Todas";

// Formato devolvido pela API (GET /api/notas)
export interface Nota {
    id: number;
    titulo: string;
    mensagem: string;
    local: string; // ponto ou elemento escolhido no snapshot, em texto
    estado: EstadoNota;
    especialidade: Especialidade | null; // definida pelo gestor ao atribuir
    projetoId: string;
    projeto: string;
    autor: string;
    empresa: string | null;
    tecnico: string | null;
    tecnicoId: string | null;
    recebidaEm: string;
    historico: { texto: string; quando: string; por: string | null }[];
}