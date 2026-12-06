import type { Especialidade } from "./editor";

export type EstadoNota = "PorAtribuir" | "Atribuida" | "Recusada" | "Tratada";
export type TabNotas = EstadoNota | "Todas";

export interface Nota {
    id: number;
    titulo: string;
    mensagem: string;
    projetoId: string;
    projeto: string;
    especialidade: Especialidade;
    local: "Ponto" | "Elemento";
    localDesc: string;      // área ou elemento ("Open space", "Lavatório")
    estado: EstadoNota;
    recebidaEm: string;     // ISO, para ordenar
    recebida: string;       // texto mostrado (provisório)
    autor: string;
    empresa: string;
    snapshot: string;
    tecnicoId?: string;
    historico: { texto: string; quando: string; por: string }[];
}