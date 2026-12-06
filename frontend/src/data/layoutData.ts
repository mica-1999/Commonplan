import type { Language, ThemeMode } from "../types/theme";
import type { EstadoProjeto, Projeto } from "../types/projetos";
import type { Area, Elemento, Especialidade, TipoElemento } from "../types/editor";
import type { EstadoNota, Nota } from "../types/notas";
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
    { tipo: "Extintor", camada: "Eletricidade", icon: "ri-fire-line", largura: 0.3, profundidade: 0.3, altura: 0.6 }
]

export const plantaMock = { largura: 20, comprimento: 15 }

export const areasMock: Area[] = [
    { id: "a1", nome: "Open space", x: 0, y: 0, largura: 11.4, comprimento: 8.1 },
    { id: "a2", nome: "Sala de reuniões", x: 11.4, y: 0, largura: 8.6, comprimento: 8.1 },
    { id: "a3", nome: "Copa e receção", x: 0, y: 8.1, largura: 20, comprimento: 6.9 }
]

const base = { altura: 0.75, rotacao: 0 }
export const elementosMock: Elemento[] = [
    { ...base, id: "e1", nome: "Mesa 1", tipo: "Mesa", camada: "Arquitetura", x: 1.2, y: 1.7, largura: 3.2, profundidade: 1.1, areaId: "a1" },
    { ...base, id: "e2", nome: "Mesa 2", tipo: "Mesa", camada: "Arquitetura", x: 5.8, y: 1.7, largura: 3.2, profundidade: 1.1, areaId: "a1" },
    { ...base, id: "e3", nome: "Mesa 3", tipo: "Mesa", camada: "Arquitetura", x: 1.2, y: 3.6, largura: 3.2, profundidade: 1.1, areaId: "a1" },
    { ...base, id: "e4", nome: "Mesa 4", tipo: "Mesa", camada: "Arquitetura", x: 5.8, y: 3.6, largura: 3.2, profundidade: 1.1, areaId: "a1" },
    { ...base, id: "e5", nome: "Mesa 5", tipo: "Mesa", camada: "Arquitetura", x: 1.2, y: 5.5, largura: 3.2, profundidade: 1.1, areaId: "a1" },
    { ...base, id: "e6", nome: "Mesa 6", tipo: "Mesa", camada: "Arquitetura", x: 5.8, y: 5.5, largura: 3.2, profundidade: 1.1, areaId: "a1" },
    { ...base, id: "e7", nome: "Mesa de reunião", tipo: "MesaReuniao", camada: "Arquitetura", x: 13.4, y: 2.5, largura: 4.6, profundidade: 2.2, areaId: "a2" },
    { ...base, id: "e8", nome: "Cadeira 1", tipo: "Cadeira", camada: "Arquitetura", x: 13.8, y: 5.1, largura: 0.7, profundidade: 0.7, altura: 0.9, areaId: "a2" },
    { ...base, id: "e9", nome: "Cadeira 2", tipo: "Cadeira", camada: "Arquitetura", x: 15.3, y: 5.1, largura: 0.7, profundidade: 0.7, altura: 0.9, areaId: "a2" },
    { ...base, id: "e10", nome: "Cadeira 3", tipo: "Cadeira", camada: "Arquitetura", x: 16.8, y: 5.1, largura: 0.7, profundidade: 0.7, altura: 0.9, areaId: "a2" },
    { ...base, id: "e11", nome: "Balcão", tipo: "Balcao", camada: "Arquitetura", x: 1.2, y: 9.6, largura: 4.9, profundidade: 1.4, altura: 1.1, areaId: "a3" },
    { ...base, id: "e12", nome: "Armário", tipo: "Armario", camada: "Arquitetura", x: 15.3, y: 9.8, largura: 1.6, profundidade: 3.5, altura: 2.0, areaId: "a3" },
    { ...base, id: "e13", nome: "Tomada (open space 1)", tipo: "Tomada", camada: "Eletricidade", x: 0.9, y: 0.9, largura: 0.5, profundidade: 0.5, altura: 0.3, areaId: "a1" },
    { ...base, id: "e14", nome: "Tomada (open space 2)", tipo: "Tomada", camada: "Eletricidade", x: 10.3, y: 0.9, largura: 0.5, profundidade: 0.5, altura: 0.3, areaId: "a1" },
    { ...base, id: "e15", nome: "Tomada (sala 1)", tipo: "Tomada", camada: "Eletricidade", x: 11.9, y: 0.9, largura: 0.5, profundidade: 0.5, altura: 0.3, areaId: "a2" },
    { ...base, id: "e16", nome: "Tomada (sala 2)", tipo: "Tomada", camada: "Eletricidade", x: 18.9, y: 6.9, largura: 0.5, profundidade: 0.5, altura: 0.3, areaId: "a2" },
    { ...base, id: "e17", nome: "Tomada (copa)", tipo: "Tomada", camada: "Eletricidade", x: 6.9, y: 9.0, largura: 0.5, profundidade: 0.5, altura: 0.3, areaId: "a3" },
    { ...base, id: "e18", nome: "Lavatório", tipo: "Lavatorio", camada: "Canalizacao", x: 8.0, y: 11.4, largura: 2.4, profundidade: 1.4, altura: 0.85, areaId: "a3" },
    { ...base, id: "e19", nome: "Conduta (open space)", tipo: "Conduta", camada: "AVAC", x: 6.9, y: 7.0, largura: 3.0, profundidade: 0.4, altura: 2.7, areaId: "a1" },
    { ...base, id: "e20", nome: "Conduta (sala)", tipo: "Conduta", camada: "AVAC", x: 15.3, y: 7.0, largura: 3.0, profundidade: 0.4, altura: 2.7, areaId: "a2" },
    { ...base, id: "e21", nome: "Router", tipo: "Router", camada: "Telecomunicacoes", x: 18.9, y: 2.0, largura: 0.5, profundidade: 0.5, altura: 0.3, areaId: "a2" }
]

// ---------- Notas ----------
export const estadoNotaStyles: Record<EstadoNota, { badge: string; dot: string }> = {
    PorAtribuir: { badge: "bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300", dot: "bg-blue-700 dark:bg-blue-300" },
    Atribuida: { badge: "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300", dot: "bg-amber-600 dark:bg-amber-300" },
    Recusada: { badge: "bg-red-50 text-red-600 dark:bg-red-500/15 dark:text-red-400", dot: "bg-red-500 dark:bg-red-400" },
    Tratada: { badge: "bg-green-50 text-green-700 dark:bg-green-500/15 dark:text-green-300", dot: "bg-green-600 dark:bg-green-300" }
}

const criada = (por: string, quando: string) => ({ texto: "Criada em Realidade Mista no Meta Quest", quando, por })
const encaminhada = (quando: string) => ({ texto: "Encaminhada automaticamente para o gestor", quando, por: "Sistema" })

export const notasMock: Nota[] = [
    { id: 1, titulo: "Tomada junto à secretária 3", mensagem: "Preciso de uma tomada dupla no chão, junto à secretária 3, para ligar o monitor e o portátil sem cabos a atravessar o corredor.", projetoId: "1", projeto: "Escritório Funchal Centro", especialidade: "Eletricidade", local: "Ponto", localDesc: "Open space", estado: "PorAtribuir", recebidaEm: "2026-12-06T15:12:00", recebida: "há 25 min", autor: "Ana Sousa", empresa: "Atlântico Seguros", snapshot: "Snapshot v4", historico: [encaminhada("hoje, 15:12"), criada("Ana Sousa", "hoje, 15:12")] },
    { id: 2, titulo: "Mover lavatório para a parede", mensagem: "O lavatório fica no meio da copa. Seria melhor encostado à parede do fundo.", projetoId: "1", projeto: "Escritório Funchal Centro", especialidade: "Canalizacao", local: "Elemento", localDesc: "Lavatório", estado: "PorAtribuir", recebidaEm: "2026-12-06T14:57:00", recebida: "há 40 min", autor: "Ana Sousa", empresa: "Atlântico Seguros", snapshot: "Snapshot v4", historico: [encaminhada("hoje, 14:57"), criada("Ana Sousa", "hoje, 14:57")] },
    { id: 3, titulo: "Saída de ar por cima da mesa", mensagem: "A saída de ar fica mesmo por cima da mesa de reunião. Dá para a afastar um pouco?", projetoId: "1", projeto: "Escritório Funchal Centro", especialidade: "AVAC", local: "Ponto", localDesc: "Sala de reuniões", estado: "PorAtribuir", recebidaEm: "2026-12-06T14:30:00", recebida: "há 1 h", autor: "Ana Sousa", empresa: "Atlântico Seguros", snapshot: "Snapshot v4", historico: [encaminhada("hoje, 14:30"), criada("Ana Sousa", "hoje, 14:30")] },
    { id: 4, titulo: "Balcão mais largo na receção", mensagem: "O balcão parece estreito para duas pessoas. Podemos aumentar uns 50 cm?", projetoId: "2", projeto: "Loja Rua Direita", especialidade: "Arquitetura", local: "Elemento", localDesc: "Balcão", estado: "PorAtribuir", recebidaEm: "2026-12-05T11:00:00", recebida: "ontem", autor: "Manuela Freitas", empresa: "Madeira Fashion", snapshot: "Snapshot v2", historico: [encaminhada("ontem, 11:00"), criada("Manuela Freitas", "ontem, 11:00")] },
    { id: 5, titulo: "Ponto de rede extra na copa", mensagem: "Gostava de ter um ponto de rede na copa para uma televisão.", projetoId: "1", projeto: "Escritório Funchal Centro", especialidade: "Telecomunicacoes", local: "Ponto", localDesc: "Copa e receção", estado: "Recusada", recebidaEm: "2026-12-05T09:00:00", recebida: "ontem", autor: "Ana Sousa", empresa: "Atlântico Seguros", snapshot: "Snapshot v3", tecnicoId: "t5", historico: [{ texto: "Recusada: o bastidor de rede fica do outro lado; não é viável sem obra.", quando: "ontem, 16:20", por: "Joana Faria" }, { texto: "Atribuída a Joana Faria", quando: "ontem, 10:02", por: "Gestor Demo" }, encaminhada("ontem, 09:00"), criada("Ana Sousa", "ontem, 09:00")] },
    { id: 6, titulo: "Iluminação mais forte no corredor", mensagem: "O corredor parece escuro na visualização. É possível reforçar a iluminação?", projetoId: "5", projeto: "Restaurante Lido", especialidade: "Eletricidade", local: "Ponto", localDesc: "Corredor", estado: "Atribuida", recebidaEm: "2026-12-04T10:00:00", recebida: "há 2 dias", autor: "Carla Nóbrega", empresa: "Grupo Sabores", snapshot: "Snapshot v1", tecnicoId: "t1", historico: [{ texto: "Atribuída a Rui Mendes", quando: "04/12, 11:30", por: "Gestor Demo" }, encaminhada("04/12, 10:00"), criada("Carla Nóbrega", "04/12, 10:00")] }
]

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
    { id: "s1-4", projetoId: "1", versao: 4, data: "27/11/2026, 15:12", partilhadaPor: "Gestor Demo", notas: 3 },
    { id: "s1-3", projetoId: "1", versao: 3, data: "24/11/2026, 10:40", partilhadaPor: "Gestor Demo", notas: 1 },
    { id: "s1-2", projetoId: "1", versao: 2, data: "18/11/2026, 17:05", partilhadaPor: "Gestor Demo", notas: 0 },
    { id: "s1-1", projetoId: "1", versao: 1, data: "09/11/2026, 09:30", partilhadaPor: "Gestor Demo", notas: 0 },
    { id: "s2-2", projetoId: "2", versao: 2, data: "02/12/2026, 11:00", partilhadaPor: "Gestor Demo", notas: 1 },
    { id: "s2-1", projetoId: "2", versao: 1, data: "20/11/2026, 14:20", partilhadaPor: "Gestor Demo", notas: 0 },
    { id: "s5-1", projetoId: "5", versao: 1, data: "01/12/2026, 09:15", partilhadaPor: "Gestor Demo", notas: 1 }
]