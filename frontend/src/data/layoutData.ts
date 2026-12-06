import type { Language, ThemeMode } from "../types/theme";
import type { EstadoProjeto, Projeto } from "../types/projetos";

export const modeStyles: { id: string; type: ThemeMode; icon: string; activeGradient: string }[] = [
    { id: "light", type: "Light", icon: "ri-sun-line", activeGradient: "from-[#FFB938] to-[#FFA238]" },
    { id: "dark", type: "Dark", icon: "ri-moon-line", activeGradient: "from-[#6C72CB] to-[#5A60B6]" },
    { id: "auto", type: "Auto", icon: "ri-computer-line", activeGradient: "from-[#4A90E2] to-[#357ABD]" }
]

export const languageOptions: { id: string; type: Language; code: string; icon: string; activeGradient: string }[] = [
    { id: "portuguese", type: "Portuguese", code: "pt", icon: "ri-translate-2", activeGradient: "from-[#006600] to-[#FF0000]" },
    { id: "english", type: "English", code: "en", icon: "ri-flag-line", activeGradient: "from-[#DC1C2C] to-[#00247D]" }
]

export const navbarLinks: { id: string; to: string; icon: string; label: string }[] = [
    { id: "projetos", to: "/projetos", icon: "ri-folder-line", label: "navbar.projetos" },
    { id: "notas", to: "/notas", icon: "ri-sticky-note-line", label: "navbar.notas" }
]

export const projetosMock: Projeto[] = [
    { id: "1", nome: "Escritório Funchal Centro", cliente: "Atlântico Seguros", estado: "EmPlaneamento", colisoes: 0, camadas: 4, atualizadoEm: "2026-12-06T16:00:00", atualizado: "Atualizado há 2h" },
    { id: "2", nome: "Loja Rua Direita", cliente: "Madeira Fashion", estado: "EmValidacao", colisoes: 2, camadas: 3, atualizadoEm: "2026-12-05T10:00:00", atualizado: "Atualizado ontem" },
    { id: "3", nome: "Clínica Santo António", cliente: "Saúde+Lda", estado: "AguardaAprovacao", colisoes: 0, camadas: 0, atualizadoEm: "2026-12-06T09:00:00", atualizado: "Criado hoje" },
    { id: "4", nome: "Cowork Marina", cliente: "Nómade Spaces", estado: "EmInstalacao", colisoes: 0, camadas: 5, atualizadoEm: "2026-12-03T12:00:00", atualizado: "Atualizado há 3 dias" },
    { id: "5", nome: "Restaurante Lido", cliente: "Grupo Sabores", estado: "EmPlaneamento", colisoes: 1, camadas: 4, atualizadoEm: "2026-12-06T13:00:00", atualizado: "Atualizado há 5h" },
    { id: "6", nome: "Biblioteca UMa - Piso 3", cliente: "Universidade da Madeira", estado: "Entregue", colisoes: 0, camadas: 5, atualizadoEm: "2026-11-26T12:00:00", atualizado: "Entregue a 26/11" },
];

export const estadoStyles: Record<EstadoProjeto, { badge: string; dot: string }> = {
    EmPlaneamento: { badge: "bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300", dot: "bg-blue-700 dark:bg-blue-300" },
    EmValidacao: { badge: "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300", dot: "bg-amber-700 dark:bg-amber-300" },
    AguardaAprovacao: { badge: "bg-slate-100 text-slate-400 dark:bg-gray-700 dark:text-gray-400", dot: "bg-slate-400" },
    EmInstalacao: { badge: "bg-purple-50 text-purple-700 dark:bg-purple-500/15 dark:text-purple-300", dot: "bg-purple-600 dark:bg-purple-300" },
    Entregue: { badge: "bg-green-50 text-green-700 dark:bg-green-500/15 dark:text-green-300", dot: "bg-green-600 dark:bg-green-300" }
}

export const clientesMock: { id: string; nome: string; empresa: string }[] = [
    { id: "c1", nome: "Ana Sousa", empresa: "Atlântico Seguros" },
    { id: "c2", nome: "Manuela Freitas", empresa: "Madeira Fashion" },
    { id: "c3", nome: "Rui Gouveia", empresa: "Saúde+Lda" },
    { id: "c4", nome: "Carla Nóbrega", empresa: "Universidade da Madeira" }
]