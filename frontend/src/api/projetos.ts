import type { Projeto, Membro } from "../types/projetos";

export async function getProjetos(): Promise<Projeto[]> {
    const res = await fetch("/api/projetos");
    if (!res.ok) throw new Error("Erro ao carregar projetos");
    return res.json();
}

export async function getProjeto(id: string): Promise<Projeto> {
    const res = await fetch(`/api/projetos/${id}`);
    if (!res.ok) throw new Error("Projeto não encontrado");
    return res.json();
}

export async function criarProjeto(dados: { nome: string; clienteId: string; gestorId?: string; largura: number; comprimento: number }): Promise<Projeto> {
    const res = await fetch("/api/projetos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dados),
    });
    if (!res.ok) throw new Error("Erro ao criar projeto");
    return res.json();
}

export async function getPendentes(): Promise<number> {
    const res = await fetch("/api/projetos/pendentes");
    if (!res.ok) throw new Error("Erro ao carregar pendentes");
    return (await res.json()).total;
}

export async function aprovarProjeto(id: string, gestorId?: string): Promise<Projeto> {
    const res = await fetch(`/api/projetos/${id}/aprovar`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gestorId }),
    });
    if (!res.ok) throw new Error("Erro ao aprovar");
    return res.json();
}

export async function recusarProjeto(id: string, motivo: string): Promise<Projeto> {
    const res = await fetch(`/api/projetos/${id}/recusar`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ motivo }),
    });
    if (!res.ok) throw new Error("Erro ao recusar");
    return res.json();
}

export async function getMembros(projetoId: string): Promise<Membro[]> {
    const res = await fetch(`/api/projetos/${projetoId}/membros`);
    if (!res.ok) throw new Error("Erro ao carregar equipa");
    return res.json();
}

export async function guardarMembros(projetoId: string, utilizadorIds: string[]): Promise<Membro[]> {
    const res = await fetch(`/api/projetos/${projetoId}/membros`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ utilizadorIds }),
    });
    if (!res.ok) throw new Error("Erro ao guardar equipa");
    return res.json();
}