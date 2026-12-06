export type EstadoNotaCliente = "EmAnalise" | "EmTratamento" | "Tratada";

export interface Snapshot {
    id: string;
    projetoId: string;
    versao: number;
    data: string;        
    partilhadaPor: string;
    notas: number;
}