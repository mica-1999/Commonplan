import type { Elemento } from "../types/editor";

// Elementos de camadas DIFERENTES que se sobrepõem (igual ao backend)
function limites(e: Elemento) {
    const r = (e.rotacao * Math.PI) / 180;
    const w = Math.abs(e.largura * Math.cos(r)) + Math.abs(e.profundidade * Math.sin(r));
    const h = Math.abs(e.largura * Math.sin(r)) + Math.abs(e.profundidade * Math.cos(r));
    const cx = e.x + e.largura / 2;
    const cy = e.y + e.profundidade / 2;
    return { x1: cx - w / 2, x2: cx + w / 2, y1: cy - h / 2, y2: cy + h / 2 };
}

const MARGEM = 0.01;

export function detetarColisoes(elementos: Elemento[]): [Elemento, Elemento][] {
    const caixas = elementos.map((e) => ({ e, ...limites(e) }));
    const pares: [Elemento, Elemento][] = [];
    for (let i = 0; i < caixas.length; i++) {
        for (let j = i + 1; j < caixas.length; j++) {
            const a = caixas[i], b = caixas[j];
            if (a.e.camada === b.e.camada) continue;
            if (Math.min(a.x2, b.x2) - Math.max(a.x1, b.x1) > MARGEM && Math.min(a.y2, b.y2) - Math.max(a.y1, b.y1) > MARGEM) {
                pares.push([a.e, b.e]);
            }
        }
    }
    return pares;
}