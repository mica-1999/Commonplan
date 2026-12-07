import type { Nota } from "../types/notas";

export async function getNotas(): Promise<Nota[]> {
    const res = await fetch("/api/notas");
    if (!res.ok) throw new Error("Erro ao carregar notas");
    return res.json();
}

export async function criarNota(dados: { projetoId: string; titulo: string; mensagem: string; local: string }): Promise<Nota> {
    const res = await fetch("/api/notas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dados),
    });
    if (!res.ok) throw new Error("Erro ao criar nota");
    return res.json();
}

export async function atribuirNota(id: number, tecnicoId: string): Promise<Nota> {
    const res = await fetch(`/api/notas/${id}/atribuir`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tecnicoId }),
    });
    if (!res.ok) throw new Error("Erro ao atribuir nota");
    return res.json();
}

export async function tratarNota(id: number): Promise<Nota> {
    const res = await fetch(`/api/notas/${id}/tratar`, { method: "PATCH" });
    if (!res.ok) throw new Error("Erro ao marcar como tratada");
    return res.json();
}

export async function recusarNota(id: number, motivo: string): Promise<Nota> {
    const res = await fetch(`/api/notas/${id}/recusar`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ motivo }),
    });
    if (!res.ok) throw new Error("Erro ao recusar nota");
    return res.json();
}