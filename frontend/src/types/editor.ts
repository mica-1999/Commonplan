// Igual ao enum Especialidade do schema.prisma
export type Especialidade = "Arquitetura" | "Eletricidade" | "Canalizacao" | "AVAC" | "Telecomunicacoes";

export type TipoElemento =
    | "Mesa" | "MesaReuniao" | "Cadeira" | "Armario" | "Balcao"
    | "Tomada" | "Lavatorio" | "Extintor" | "Conduta" | "Router";

export type Vista = "2D" | "3D";

// Medidas em metros, posição a partir do canto superior esquerdo da planta
export interface Elemento {
    id: string;
    nome: string;
    tipo: TipoElemento;
    camada: Especialidade;
    x: number;
    y: number;
    largura: number;
    profundidade: number;
    altura: number;
    rotacao: number;
    areaId: string | null;
}

export interface Area {
    id: string;
    nome: string;
    x: number;
    y: number;
    largura: number;
    comprimento: number;
}

export interface Planta {
    largura: number;
    comprimento: number;
    camadaEditavel: Especialidade | null;
    editaTudo: boolean; // administrador: todas as camadas
    areas: Area[];
    elementos: Elemento[];
}

export interface SnapshotResumo {
    id: string;
    versao: number;
    criadoEm: string;
    criadoPor: string;
    elementos: number;
}

export interface SnapshotCompleto extends SnapshotResumo {
    projetoId: string;
    projeto: string;
    dados: { largura: number; comprimento: number; areas: Area[]; elementos: Elemento[] };
}