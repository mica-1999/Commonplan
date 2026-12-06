export type Cliente = { id: string; nome: string; empresa: string | null };

export async function getClientes(): Promise<Cliente[]> {
    const res = await fetch("/api/utilizadores/clientes");
    if (!res.ok) throw new Error("Erro ao carregar clientes");
    return res.json();
}