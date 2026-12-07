import type { SnapshotResumo, SnapshotCompleto } from "../types/editor";

export async function getSnapshots(projetoId: string): Promise<SnapshotResumo[]> {
    const res = await fetch(`/api/projetos/${projetoId}/snapshots`);
    if (!res.ok) throw new Error("Erro ao carregar snapshots");
    return res.json();
}

export async function criarSnapshot(projetoId: string): Promise<SnapshotResumo> {
    const res = await fetch(`/api/projetos/${projetoId}/snapshots`, { method: "POST" });
    if (!res.ok) throw new Error((await res.json()).error ?? "Erro ao criar snapshot");
    return res.json();
}

export async function getSnapshot(id: string): Promise<SnapshotCompleto> {
    const res = await fetch(`/api/snapshots/${id}`);
    if (!res.ok) throw new Error("Snapshot não encontrado");
    return res.json();
}