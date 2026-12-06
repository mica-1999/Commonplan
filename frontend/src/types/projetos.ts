export type EstadoProjeto =
    | "EmPlaneamento"
    | "EmValidacao"
    | "AguardaAprovacao"
    | "EmInstalacao"
    | "Entregue";

export type OrdemProjetos = "recentes" | "nome";

export interface Projeto {
    id: string;
    nome: string;
    cliente: string;
    estado: EstadoProjeto;
    colisoes: number;
    camadas: number;
    atualizadoEm: string; 
    atualizado?: string;  
    largura?: number;     
    comprimento?: number; 
    
}

