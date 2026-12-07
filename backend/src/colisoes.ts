// Deteção de colisões: elementos de camadas DIFERENTES que se sobrepõem na planta.
// Com rotação, usa o retângulo que envolve o elemento rodado.

type Peca = { id: string; camada: string; x: number; y: number; largura: number; profundidade: number; rotacao: number };

function limites(e: Peca) {
  const r = (e.rotacao * Math.PI) / 180;
  const w = Math.abs(e.largura * Math.cos(r)) + Math.abs(e.profundidade * Math.sin(r));
  const h = Math.abs(e.largura * Math.sin(r)) + Math.abs(e.profundidade * Math.cos(r));
  const cx = e.x + e.largura / 2;
  const cy = e.y + e.profundidade / 2;
  return { x1: cx - w / 2, x2: cx + w / 2, y1: cy - h / 2, y2: cy + h / 2 };
}

const MARGEM = 0.01; // encostar não conta como colisão (1 cm)

export function detetarColisoes<T extends Peca>(elementos: T[]): [T, T][] {
  const caixas = elementos.map((e) => ({ e, ...limites(e) }));
  const pares: [T, T][] = [];
  for (let i = 0; i < caixas.length; i++) {
    for (let j = i + 1; j < caixas.length; j++) {
      const a = caixas[i], b = caixas[j];
      if (a.e.camada === b.e.camada) continue;
      const sobrepoeX = Math.min(a.x2, b.x2) - Math.max(a.x1, b.x1) > MARGEM;
      const sobrepoeY = Math.min(a.y2, b.y2) - Math.max(a.y1, b.y1) > MARGEM;
      if (sobrepoeX && sobrepoeY) pares.push([a.e, b.e]);
    }
  }
  return pares;
}