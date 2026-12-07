import type { Especialidade } from "./editor";

// Papéis (iguais ao enum Papel do schema.prisma)
export type Papel =
    | "Administrador"
    | "GestorDeProjeto"
    | "Projetista"
    | "TecnicoDeEspecialidade"
    | "ResponsavelPeloEspaco";

// Utilizador com sessão iniciada
export interface Utilizador {
    id: string;
    nome: string;
    email: string;
    papel: Papel;
    especialidade: Especialidade | null;
}

export type AuthContextType = {
    utilizador: Utilizador | null;
    aCarregar: boolean;
    login: (email: string, password: string, rememberMe: boolean) => Promise<{ ok: boolean; error?: string }>;
    logout: () => Promise<void>;
};