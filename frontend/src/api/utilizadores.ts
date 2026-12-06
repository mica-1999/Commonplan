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