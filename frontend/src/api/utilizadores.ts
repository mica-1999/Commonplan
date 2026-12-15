import type { Membro } from "../types/projetos";

export type Cliente = { id: string; nome: string; empresa: string | null };
export async function getClientes(): Promise<Cliente[]> {
    const res = await fetch("/api/utilizadores/clientes");
    if (!res.ok) throw new Error("Erro ao carregar clientes");
    return res.json();
}

export type Gestor = { id: string; nome: string };
export async function getGestores(): Promise<Gestor[]> {
    const res = await fetch("/api/utilizadores/gestores");
    if (!res.ok) throw new Error("Erro ao carregar gestores");
    return res.json();
}

export async function getPessoasEquipa(): Promise<Membro[]> {
    const res = await fetch("/api/utilizadores/equipa");
    if (!res.ok) throw new Error("Erro ao carregar pessoas");
    return res.json();
}

export async function criarCliente(dados: { nome: string; email: string; empresa: string; password: string }): Promise<Cliente> {
    const res = await fetch("/api/utilizadores/clientes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dados),
    });
    if (!res.ok) throw new Error(res.status === 409 ? "existe" : "erro");
    return res.json();
}