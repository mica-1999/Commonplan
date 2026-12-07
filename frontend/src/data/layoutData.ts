import type { Language, ThemeMode } from "../types/theme";
import type { EstadoProjeto } from "../types/projetos";
import type { Especialidade, TipoElemento } from "../types/editor";
import type { EstadoNota } from "../types/notas";
import type { EstadoNotaCliente, Snapshot } from "../types/cliente";
import type { Papel } from "../types/auth";

export const modeStyles: { id: string; type: ThemeMode; icon: string; activeGradient: string }[] = [
    { id: "light", type: "Light", icon: "ri-sun-line", activeGradient: "from-[#FFB938] to-[#FFA238]" },
    { id: "dark", type: "Dark", icon: "ri-moon-line", activeGradient: "from-[#6C72CB] to-[#5A60B6]" },
    { id: "auto", type: "Auto", icon: "ri-computer-line", activeGradient: "from-[#4A90E2] to-[#357ABD]" }
]

export const languageOptions: { id: string; type: Language; code: string; icon: string; activeGradient: string }[] = [
    { id: "portuguese", type: "Portuguese", code: "pt", icon: "ri-translate-2", activeGradient: "from-[#006600] to-[#FF0000]" },
    { id: "english", type: "English", code: "en", icon: "ri-flag-line", activeGradient: "from-[#DC1C2C] to-[#00247D]" }
]

export const navbarLinks: { id: string; to: string; icon: string; label: string; papeis?: Papel[] }[] = [
    { id: "projetos", to: "/projetos", icon: "ri-folder-line", label: "navbar.projetos" },
    { id: "notas", to: "/notas", icon: "ri-sticky-note-line", label: "navbar.notas", papeis: ["Administrador", "GestorDeProjeto", "Projetista", "TecnicoDeEspecialidade"] }
]

export const estadoStyles: Record<EstadoProjeto, { badge: string; dot: string }> = {
    EmPlaneamento: { badge: "bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300", dot: "bg-blue-700 dark:bg-blue-300" },
    EmValidacao: { badge: "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300", dot: "bg-amber-700 dark:bg-amber-300" },
    AguardaAprovacao: { badge: "bg-slate-100 text-slate-400 dark:bg-gray-700 dark:text-gray-400", dot: "bg-slate-400" },
    EmInstalacao: { badge: "bg-purple-50 text-purple-700 dark:bg-purple-500/15 dark:text-purple-300", dot: "bg-purple-600 dark:bg-purple-300" },
    Entregue: { badge: "bg-green-50 text-green-700 dark:bg-green-500/15 dark:text-green-300", dot: "bg-green-600 dark:bg-green-300" },
    Recusado: { badge: "bg-red-50 text-red-600 dark:bg-red-500/15 dark:text-red-400", dot: "bg-red-500 dark:bg-red-400" }
}

// ---------- Editor ----------
export const camadasEditor: { id: Especialidade; cor: string }[] = [
    { id: "Arquitetura", cor: "bg-slate-500" },
    { id: "Eletricidade", cor: "bg-amber-500" },
    { id: "Canalizacao", cor: "bg-sky-500" },
    { id: "AVAC", cor: "bg-emerald-500" },
    { id: "Telecomunicacoes", cor: "bg-violet-500" }
]

// Elementos que se podem arrastar para a planta (painel Elementos)
export const tiposElemento: { tipo: TipoElemento; camada: Especialidade; icon: string; largura: number; profundidade: number; altura: number }[] = [
    { tipo: "Mesa", camada: "Arquitetura", icon: "ri-table-line", largura: 1.6, profundidade: 0.8, altura: 0.75 },
    { tipo: "Cadeira", camada: "Arquitetura", icon: "ri-armchair-line", largura: 0.6, profundidade: 0.6, altura: 0.9 },
    { tipo: "Armario", camada: "Arquitetura", icon: "ri-archive-drawer-line", largura: 1.0, profundidade: 0.5, altura: 2.0 },
    { tipo: "Tomada", camada: "Eletricidade", icon: "ri-flashlight-line", largura: 0.5, profundidade: 0.5, altura: 0.3 },
    { tipo: "Lavatorio", camada: "Canalizacao", icon: "ri-drop-line", largura: 0.6, profundidade: 0.5, altura: 0.85 },
    { tipo: "Extintor", camada: "Eletricidade", icon: "ri-fire-line", largura: 0.3, profundidade: 0.3, altura: 0.6 },
    { tipo: "Conduta", camada: "AVAC", icon: "ri-windy-line", largura: 3.0, profundidade: 0.4, altura: 2.7 },
    { tipo: "Router", camada: "Telecomunicacoes", icon: "ri-router-line", largura: 0.5, profundidade: 0.5, altura: 0.3 }
]

export const iconeTipo: Record<TipoElemento, string> = {
    Mesa: "ri-table-line", MesaReuniao: "ri-table-line", Cadeira: "ri-armchair-line", Armario: "ri-archive-drawer-line",
    Balcao: "ri-store-line", Tomada: "ri-flashlight-line", Extintor: "ri-fire-line", Lavatorio: "ri-drop-line",
    Conduta: "ri-windy-line", Router: "ri-router-line"
}

// ---------- Notas ----------
export const estadoNotaStyles: Record<EstadoNota, { badge: string; dot: string }> = {
    PorAtribuir: { badge: "bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300", dot: "bg-blue-700 dark:bg-blue-300" },
    Atribuida: { badge: "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300", dot: "bg-amber-600 dark:bg-amber-300" },
    Recusada: { badge: "bg-red-50 text-red-600 dark:bg-red-500/15 dark:text-red-400", dot: "bg-red-500 dark:bg-red-400" },
    Tratada: { badge: "bg-green-50 text-green-700 dark:bg-green-500/15 dark:text-green-300", dot: "bg-green-600 dark:bg-green-300" }
}

// ---------- Cliente ----------
// Até haver backend: a empresa do cliente com sessão iniciada
export const clienteAtualMock = { empresa: "Atlântico Seguros" }

// O cliente não vê os estados internos (ex.: recusa do técnico)
export const estadoParaCliente: Record<EstadoNota, EstadoNotaCliente> = {
    PorAtribuir: "EmAnalise",
    Recusada: "EmAnalise",
    Atribuida: "EmTratamento",
    Tratada: "Tratada"
}

export const estadoClienteStyles: Record<EstadoNotaCliente, { badge: string; dot: string; numero: string }> = {
    EmAnalise: { badge: "bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300", dot: "bg-blue-700 dark:bg-blue-300", numero: "bg-blue-500" },
    EmTratamento: { badge: "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300", dot: "bg-amber-600 dark:bg-amber-300", numero: "bg-amber-500" },
    Tratada: { badge: "bg-green-50 text-green-700 dark:bg-green-500/15 dark:text-green-300", dot: "bg-green-600 dark:bg-green-300", numero: "bg-green-500" }
}

export const snapshotsMock: Snapshot[] = [
    { id: "s1-4", projetoId: "p1", versao: 4, data: "27/11/2026, 15:12", partilhadaPor: "Gestor Demo", notas: 3 },
    { id: "s1-3", projetoId: "p1", versao: 3, data: "24/11/2026, 10:40", partilhadaPor: "Gestor Demo", notas: 1 },
    { id: "s1-2", projetoId: "p1", versao: 2, data: "18/11/2026, 17:05", partilhadaPor: "Gestor Demo", notas: 0 },
    { id: "s1-1", projetoId: "p1", versao: 1, data: "09/11/2026, 09:30", partilhadaPor: "Gestor Demo", notas: 0 },
    { id: "s2-2", projetoId: "p2", versao: 2, data: "02/12/2026, 11:00", partilhadaPor: "Gestor Demo", notas: 1 },
    { id: "s2-1", projetoId: "p2", versao: 1, data: "20/11/2026, 14:20", partilhadaPor: "Gestor Demo", notas: 0 },
    { id: "s5-1", projetoId: "p5", versao: 1, data: "01/12/2026, 09:15", partilhadaPor: "Gestor Demo", notas: 1 }
]

export const corCamadaHex: Record<Especialidade, string> = {
    Arquitetura: "#64748B",
    Eletricidade: "#F59E0B",
    Canalizacao: "#0EA5E9",
    AVAC: "#10B981",
    Telecomunicacoes: "#8B5CF6"
}