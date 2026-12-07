import type { Area, Elemento, Planta, TipoElemento } from "../types/editor";

type DadosArea = { nome: string; x: number; y: number; largura: number; comprimento: number };

export async function getPlanta(projetoId: string): Promise<Planta> {
    const res = await fetch(`/api/projetos/${projetoId}/planta`);
    if (!res.ok) throw new Error("Erro ao carregar a planta");
    return res.json();
}

export async function criarElemento(projetoId: string, tipo: TipoElemento, x: number, y: number): Promise<Elemento> {
    const res = await fetch(`/api/projetos/${projetoId}/elementos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tipo, x, y }),
    });
    if (!res.ok) throw new Error((await res.json()).error ?? "Erro ao criar elemento");
    return res.json();
}

export async function atualizarElemento(id: string, dados: Partial<Elemento>): Promise<Elemento> {
    const res = await fetch(`/api/elementos/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dados),
    });
    if (!res.ok) throw new Error((await res.json()).error ?? "Erro ao guardar");
    return res.json();
}

export async function eliminarElemento(id: string): Promise<void> {
    const res = await fetch(`/api/elementos/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("Erro ao eliminar");
}

export async function criarArea(projetoId: string, dados: DadosArea): Promise<Area> {
    const res = await fetch(`/api/projetos/${projetoId}/areas`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dados),
    });
    if (!res.ok) throw new Error((await res.json()).error ?? "Erro ao criar área");
    return res.json();
}

export async function atualizarArea(id: string, dados: Partial<DadosArea>): Promise<Area> {
    const res = await fetch(`/api/areas/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dados),
    });
    if (!res.ok) throw new Error((await res.json()).error ?? "Erro ao guardar área");
    return res.json();
}

export async function eliminarArea(id: string): Promise<void> {
    const res = await fetch(`/api/areas/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("Erro ao eliminar área");
}