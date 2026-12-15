import type { Papel } from "../types/auth";

// Usadas pelos botões "Entrar como…" no ecrã de login.
export const DEMO_PASSWORD = "demo1234";

export const demoAccounts: { papel: Papel; labelKey: string; email: string; icon: string }[] = [
    { papel: "Administrador", labelKey: "papeis.Administrador", email: "admin@commonplan.pt", icon: "ri-shield-user-line" },
    { papel: "GestorDeProjeto", labelKey: "papeis.gestor", email: "gestor@commonplan.pt", icon: "ri-briefcase-line" },
    { papel: "Projetista", labelKey: "papeis.projetista", email: "projetista@commonplan.pt", icon: "ri-pencil-ruler-2-line" },
    { papel: "TecnicoDeEspecialidade", labelKey: "editor.camadas.Eletricidade", email: "eletricidade@commonplan.pt", icon: "ri-flashlight-line" },
    { papel: "TecnicoDeEspecialidade", labelKey: "editor.camadas.Canalizacao", email: "canalizacao@commonplan.pt", icon: "ri-drop-line" },
    { papel: "ResponsavelPeloEspaco", labelKey: "papeis.cliente", email: "cliente@commonplan.pt", icon: "ri-user-star-line" },
];

// Cartões do painel direito do login
export const loginFeatures: { icon: string; key: string }[] = [
    { icon: "ri-stack-line", key: "login.rightSide.feature1" },
    { icon: "ri-error-warning-line", key: "login.rightSide.feature2" },
    { icon: "ri-sticky-note-line", key: "login.rightSide.feature3" },
    { icon: "ri-camera-lens-line", key: "login.rightSide.feature4" },
];