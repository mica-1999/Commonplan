import type { Projeto } from "../types/projetos";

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

export async function criarProjeto(dados: { nome: string; clienteId: string; largura: number; comprimento: number }): Promise<Projeto> {
    const res = await fetch("/api/projetos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dados),
    });
    if (!res.ok) throw new Error("Erro ao criar projeto");
    return res.json();
}